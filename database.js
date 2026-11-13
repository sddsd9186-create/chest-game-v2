/**
 * ============================================================
 *  CHEST GAME - MODULE BASE DE DONNÉES SQLite (better-sqlite3)
 *  Gère la persistance, les licences, les serveurs activés,
 *  les jeux, les gagnants, les tentatives, les langues et
 *  la migration automatique depuis data.json et lang.json.
 * ============================================================
 */

const Database = require('better-sqlite3');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

// Chemin de la base de données (configurable pour le disque persistant Render : /var/data/chest_game.sqlite)
const DB_PATH = process.env.DB_PATH || path.join(__dirname, 'chest_game.sqlite');

// Création récursive du répertoire parent si nécessaire
const dbDir = path.dirname(DB_PATH);
if (!fs.existsSync(dbDir)) {
    fs.mkdirSync(dbDir, { recursive: true });
}

// Initialisation de la base SQLite avec mode WAL (Write-Ahead Logging) pour performance et concurrence
const db = new Database(DB_PATH);
db.pragma('journal_mode = WAL');

// ============================================================
//  CRÉATION DES TABLES
// ============================================================
db.exec(`
    CREATE TABLE IF NOT EXISTS licenses (
        key TEXT PRIMARY KEY,
        max_servers INTEGER NOT NULL,
        expires_at INTEGER,
        created_at INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS activated_servers (
        guild_id TEXT PRIMARY KEY,
        license_key TEXT NOT NULL,
        activated_at INTEGER NOT NULL,
        FOREIGN KEY(license_key) REFERENCES licenses(key)
    );

    CREATE TABLE IF NOT EXISTS games (
        id TEXT PRIMARY KEY,
        guild_id TEXT,
        channel_id TEXT,
        secret TEXT NOT NULL,
        clue TEXT,
        reward TEXT,
        image_url TEXT,
        start TEXT NOT NULL,
        end TEXT NOT NULL,
        max_attempts INTEGER,
        active INTEGER DEFAULT 1,
        completed INTEGER DEFAULT 0,
        created_by TEXT,
        created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS guesses (
        id TEXT PRIMARY KEY,
        game_id TEXT NOT NULL,
        player_name TEXT NOT NULL,
        word TEXT NOT NULL,
        correct INTEGER DEFAULT 0,
        date TEXT NOT NULL,
        source TEXT DEFAULT 'discord'
    );

    CREATE TABLE IF NOT EXISTS winners (
        id TEXT PRIMARY KEY,
        game_id TEXT NOT NULL,
        player_name TEXT NOT NULL,
        word TEXT NOT NULL,
        reward TEXT,
        date TEXT NOT NULL,
        source TEXT DEFAULT 'discord'
    );

    CREATE TABLE IF NOT EXISTS languages (
        guild_id TEXT PRIMARY KEY,
        lang TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS migration_log (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        migrated_at TEXT NOT NULL,
        source_file TEXT NOT NULL,
        games_count INTEGER DEFAULT 0,
        winners_count INTEGER DEFAULT 0,
        guesses_count INTEGER DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS settings (
        key TEXT PRIMARY KEY,
        value TEXT
    );
`);

// ============================================================
//  MIGRATION AUTOMATIQUE (data.json et lang.json)
// ============================================================
function migrateFromLegacyJson() {
    const LEGACY_DATA = path.join(__dirname, 'data.json');
    const LEGACY_LANG = path.join(__dirname, 'lang.json');

    // 1. Migration de data.json
    if (fs.existsSync(LEGACY_DATA)) {
        try {
            const alreadyMigrated = db.prepare('SELECT * FROM migration_log WHERE source_file = ?').get('data.json');
            if (alreadyMigrated) {
                console.log(`ℹ️ Migration data.json déjà effectuée le ${alreadyMigrated.migrated_at}. Étape ignorée.`);
            } else {
                console.log('🔄 Ancien fichier data.json détecté. Démarrage de la migration vers SQLite...');
                const rawContent = fs.readFileSync(LEGACY_DATA, 'utf8');
                const legacyData = JSON.parse(rawContent);

                const games = Array.isArray(legacyData.games) ? legacyData.games : [];
                const winners = Array.isArray(legacyData.winners) ? legacyData.winners : [];
                const guesses = Array.isArray(legacyData.guesses) ? legacyData.guesses : [];

                const insertGame = db.prepare(`
                    INSERT OR IGNORE INTO games 
                    (id, guild_id, channel_id, secret, clue, reward, image_url, start, end, max_attempts, active, completed, created_by, created_at)
                    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                `);
                const insertWinner = db.prepare(`
                    INSERT OR IGNORE INTO winners (id, game_id, player_name, word, reward, date, source)
                    VALUES (?, ?, ?, ?, ?, ?, ?)
                `);
                const insertGuess = db.prepare(`
                    INSERT OR IGNORE INTO guesses (id, game_id, player_name, word, correct, date, source)
                    VALUES (?, ?, ?, ?, ?, ?, ?)
                `);

                let gamesCount = 0;
                let winnersCount = 0;
                let guessesCount = 0;

                const runMigration = db.transaction(() => {
                    for (const g of games) {
                        try {
                            const start = g.start || new Date().toISOString();
                            const end = g.end || new Date(Date.now() + 60 * 60000).toISOString();
                            const active = g.active === undefined ? 1 : (g.active ? 1 : 0);
                            const completed = g.completed ? 1 : 0;
                            const res = insertGame.run(
                                g.id || (Date.now().toString(36) + Math.random().toString(36).substr(2, 5)),
                                g.guildId || g.guild_id || null,
                                g.channelId || g.channel_id || null,
                                g.secret || '',
                                g.clue || g.hint || null,
                                g.reward || null,
                                g.imageUrl || g.image_url || null,
                                start,
                                end,
                                g.maxAttempts || g.max_attempts || null,
                                active,
                                completed,
                                g.createdBy || g.created_by || 'legacy',
                                g.createdAt || g.created_at || new Date().toISOString()
                            );
                            if (res.changes > 0) gamesCount++;
                        } catch (err) {
                            console.error(`⚠️ Erreur lors de la migration du jeu ${g.id}:`, err.message);
                        }
                    }

                    for (const w of winners) {
                        try {
                            const res = insertWinner.run(
                                w.id || (Date.now().toString(36) + Math.random().toString(36).substr(2, 5)),
                                w.gameId || w.game_id || null,
                                w.playerName || w.player_name || 'Inconnu',
                                w.word || '',
                                w.reward || null,
                                w.date || new Date().toISOString(),
                                w.source || 'legacy'
                            );
                            if (res.changes > 0) winnersCount++;
                        } catch (err) {
                            console.error('⚠️ Erreur lors de la migration d\'un gagnant:', err.message);
                        }
                    }

                    for (const gu of guesses) {
                        try {
                            const res = insertGuess.run(
                                gu.id || (Date.now().toString(36) + Math.random().toString(36).substr(2, 5)),
                                gu.gameId || gu.game_id || null,
                                gu.playerName || gu.player_name || 'Inconnu',
                                gu.word || '',
                                gu.correct ? 1 : 0,
                                gu.date || new Date().toISOString(),
                                gu.source || 'legacy'
                            );
                            if (res.changes > 0) guessesCount++;
                        } catch (err) {
                            console.error('⚠️ Erreur lors de la migration d\'une tentative:', err.message);
                        }
                    }

                    db.prepare(`
                        INSERT INTO migration_log (migrated_at, source_file, games_count, winners_count, guesses_count)
                        VALUES (?, ?, ?, ?, ?)
                    `).run(new Date().toISOString(), 'data.json', gamesCount, winnersCount, guessesCount);
                });

                runMigration();

                console.log('✅ Migration data.json terminée avec succès !');
                console.log(`   🎮 Jeux importés    : ${gamesCount} / ${games.length}`);
                console.log(`   🏆 Gagnants importés: ${winnersCount} / ${winners.length}`);
                console.log(`   📝 Tentatives       : ${guessesCount} / ${guesses.length}`);

                // Sauvegarde de sécurité par renommage
                const backupName = path.join(__dirname, `data.backup.${Date.now()}.json`);
                fs.renameSync(LEGACY_DATA, backupName);
                console.log(`📁 Ancien fichier sauvegardé sous: ${path.basename(backupName)}`);
            }
        } catch (error) {
            console.error('❌ Erreur lors de la migration de data.json (le bot continue quand même):', error.message);
        }
    }

    // 2. Migration de lang.json
    if (fs.existsSync(LEGACY_LANG)) {
        try {
            const alreadyMigrated = db.prepare('SELECT * FROM migration_log WHERE source_file = ?').get('lang.json');
            if (alreadyMigrated) {
                console.log(`ℹ️ Migration lang.json déjà effectuée le ${alreadyMigrated.migrated_at}. Étape ignorée.`);
            } else {
                console.log('🔄 Ancien fichier lang.json détecté. Démarrage de la migration...');
                const rawLang = JSON.parse(fs.readFileSync(LEGACY_LANG, 'utf8'));
                const insertLang = db.prepare('INSERT OR IGNORE INTO languages (guild_id, lang) VALUES (?, ?)');

                let langCount = 0;
                const runLangMigration = db.transaction(() => {
                    for (const [guildId, lang] of Object.entries(rawLang)) {
                        const res = insertLang.run(guildId, lang);
                        if (res.changes > 0) langCount++;
                    }
                    db.prepare(`
                        INSERT INTO migration_log (migrated_at, source_file, games_count, winners_count, guesses_count)
                        VALUES (?, ?, ?, ?, ?)
                    `).run(new Date().toISOString(), 'lang.json', 0, 0, 0);
                });

                runLangMigration();
                console.log(`✅ Migration lang.json terminée avec succès ! ${langCount} langue(s) de serveur importée(s).`);

                const backupLangName = path.join(__dirname, `lang.backup.${Date.now()}.json`);
                fs.renameSync(LEGACY_LANG, backupLangName);
                console.log(`📁 Ancien fichier sauvegardé sous: ${path.basename(backupLangName)}`);
            }
        } catch (error) {
            console.error('❌ Erreur lors de la migration de lang.json (le bot continue quand même):', error.message);
        }
    }
}

// Exécution de la migration au démarrage
migrateFromLegacyJson();

// ============================================================
//  MÉTHODES DE GESTION DES LICENCES ET ACTIVATIONS
// ============================================================

/**
 * Vérifie si un serveur Discord est activé avec une licence valide et non expirée
 * @param {string} guildId - ID du serveur Discord
 * @returns {boolean}
 */
function isGuildActivated(guildId) {
    if (!guildId) return false;
    const row = db.prepare(`
        SELECT a.guild_id, a.license_key, l.expires_at 
        FROM activated_servers a
        JOIN licenses l ON a.license_key = l.key
        WHERE a.guild_id = ?
    `).get(guildId);

    if (!row) return false;

    // Vérifier l'expiration (null ou 0 = licence permanente)
    if (row.expires_at && row.expires_at < Date.now()) {
        db.prepare('DELETE FROM activated_servers WHERE guild_id = ?').run(guildId);
        return false;
    }

    return true;
}

/**
 * Active un serveur Discord avec une clé de licence
 * @param {string} guildId - ID du serveur Discord
 * @param {string} licenseKey - Clé de licence au format CHEST-XXXX-XXXX
 * @returns {{success: boolean, message: string}}
 */
function activateGuild(guildId, licenseKey) {
    if (!guildId || !licenseKey) {
        return { success: false, message: 'ID du serveur ou clé de licence manquant.' };
    }

    const cleanKey = licenseKey.trim().toUpperCase();
    const license = db.prepare('SELECT * FROM licenses WHERE key = ?').get(cleanKey);

    if (!license) {
        return { success: false, message: 'Clé de licence invalide ou introuvable.' };
    }

    if (license.expires_at && license.expires_at < Date.now()) {
        return { success: false, message: 'Cette clé de licence a expiré.' };
    }

    // Vérifier si le serveur est déjà activé avec cette clé
    const current = db.prepare('SELECT * FROM activated_servers WHERE guild_id = ?').get(guildId);
    if (current && current.license_key === cleanKey) {
        return { success: true, message: 'Ce serveur est déjà activé avec cette clé !' };
    }

    // Vérifier le nombre max de serveurs pour cette clé
    const countRow = db.prepare('SELECT COUNT(*) as count FROM activated_servers WHERE license_key = ?').get(cleanKey);
    const activeServersForKey = countRow ? countRow.count : 0;

    if (activeServersForKey >= license.max_servers) {
        return { success: false, message: `La limite de serveurs (${license.max_servers}) a été atteinte pour cette clé.` };
    }

    db.prepare(`
        INSERT INTO activated_servers (guild_id, license_key, activated_at)
        VALUES (?, ?, ?)
        ON CONFLICT(guild_id) DO UPDATE SET license_key = excluded.license_key, activated_at = excluded.activated_at
    `).run(guildId, cleanKey, Date.now());

    return { success: true, message: 'Serveur activé avec succès !' };
}

/**
 * Génère une nouvelle clé de licence
 * @param {number} maxServers - Nombre max de serveurs
 * @param {number} durationDays - Durée en jours (0 = à vie / permanent)
 * @returns {object} Informations sur la licence créée
 */
function generateLicense(maxServers = 1, durationDays = 30) {
    const part1 = crypto.randomBytes(2).toString('hex').toUpperCase();
    const part2 = crypto.randomBytes(2).toString('hex').toUpperCase();
    const key = `CHEST-${part1}-${part2}`;

    const now = Date.now();
    const expiresAt = durationDays > 0 ? now + (durationDays * 24 * 60 * 60 * 1000) : null;
    const servers = parseInt(maxServers, 10) || 1;

    db.prepare(`
        INSERT INTO licenses (key, max_servers, expires_at, created_at)
        VALUES (?, ?, ?, ?)
    `).run(key, servers, expiresAt, now);

    return {
        key,
        maxServers: servers,
        expiresAt,
        createdAt: now
    };
}

/**
 * Retourne toutes les licences avec leurs statistiques d'utilisation
 */
function getAllLicenses() {
    return db.prepare(`
        SELECT 
            l.*,
            (SELECT COUNT(*) FROM activated_servers WHERE license_key = l.key) as used_servers,
            (SELECT GROUP_CONCAT(guild_id, ', ') FROM activated_servers WHERE license_key = l.key) as activated_guilds
        FROM licenses l
        ORDER BY l.created_at DESC
    `).all();
}

/**
 * Supprime une clé de licence et révoque les serveurs qui étaient activés avec cette clé
 */
function deleteLicense(key) {
    if (!key) return false;
    const cleanKey = key.trim().toUpperCase();
    db.prepare('DELETE FROM activated_servers WHERE license_key = ?').run(cleanKey);
    const res = db.prepare('DELETE FROM licenses WHERE key = ?').run(cleanKey);
    return res.changes > 0;
}

/**
 * Retourne l'activation pour un serveur spécifique
 */
function getGuildActivation(guildId) {
    if (!guildId) return null;
    return db.prepare(`
        SELECT a.guild_id, a.license_key, a.activated_at, l.expires_at, l.max_servers
        FROM activated_servers a
        JOIN licenses l ON a.license_key = l.key
        WHERE a.guild_id = ?
    `).get(guildId);
}

// ============================================================
//  MÉTHODES DE GESTION DES LANGUES
// ============================================================
function getGuildLanguage(guildId) {
    if (!guildId) return 'en';
    const row = db.prepare('SELECT lang FROM languages WHERE guild_id = ?').get(guildId);
    return row ? row.lang : 'en';
}

function setGuildLanguage(guildId, lang) {
    if (!guildId || !lang) return;
    db.prepare(`
        INSERT INTO languages (guild_id, lang)
        VALUES (?, ?)
        ON CONFLICT(guild_id) DO UPDATE SET lang = excluded.lang
    `).run(guildId, lang);
}

// ============================================================
//  MÉTHODES DE GESTION DES JEUX, TENTATIVES ET GAGNANTS
// ============================================================
function createGame(game) {
    db.prepare(`
        INSERT INTO games 
        (id, guild_id, channel_id, secret, clue, reward, image_url, start, end, max_attempts, active, completed, created_by, created_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
        game.id,
        game.guildId || null,
        game.channelId,
        game.secret,
        game.clue || null,
        game.reward || null,
        game.imageUrl || null,
        game.start,
        game.end,
        game.maxAttempts || null,
        game.active !== false ? 1 : 0,
        game.completed ? 1 : 0,
        game.createdBy || 'Unknown',
        game.createdAt || new Date().toISOString()
    );
}

function getActiveGamesInChannel(channelId) {
    const now = new Date().toISOString();
    return db.prepare(`
        SELECT 
            id, guild_id as guildId, channel_id as channelId, secret, clue, reward, 
            image_url as imageUrl, start, end, max_attempts as maxAttempts, 
            active, completed, created_by as createdBy, created_at as createdAt
        FROM games
        WHERE channel_id = ? AND active = 1 AND completed = 0 AND start <= ? AND end >= ?
        ORDER BY created_at DESC
    `).all(channelId, now, now);
}

function getAllActiveGames() {
    const now = new Date().toISOString();
    return db.prepare(`
        SELECT 
            id, guild_id as guildId, channel_id as channelId, secret, clue, reward, 
            image_url as imageUrl, start, end, max_attempts as maxAttempts, 
            active, completed, created_by as createdBy, created_at as createdAt
        FROM games
        WHERE active = 1 AND completed = 0 AND start <= ? AND end >= ?
    `).all(now, now);
}

function getAdminGames() {
    const now = new Date().toISOString();
    return db.prepare(`
        SELECT 
            g.id, g.guild_id as guildId, g.channel_id as channelId, g.secret, g.clue, g.reward, 
            g.image_url as imageUrl, g.start, g.end, g.max_attempts as maxAttempts, 
            g.active, g.completed, g.created_by as createdBy, g.created_at as createdAt,
            (SELECT COUNT(*) FROM guesses WHERE game_id = g.id) as totalGuesses,
            (SELECT COUNT(DISTINCT player_name) FROM guesses WHERE game_id = g.id) as uniquePlayers
        FROM games g
        WHERE g.active = 1 AND g.completed = 0 AND g.start <= ? AND g.end >= ?
        ORDER BY g.created_at DESC
    `).all(now, now);
}

function getGamesInChannel(channelId) {
    return db.prepare(`
        SELECT 
            id, guild_id as guildId, channel_id as channelId, secret, clue, reward, 
            image_url as imageUrl, start, end, max_attempts as maxAttempts, 
            active, completed, created_by as createdBy, created_at as createdAt
        FROM games
        WHERE channel_id = ?
        ORDER BY created_at DESC
    `).all(channelId);
}

function getGameById(id) {
    return db.prepare(`
        SELECT 
            id, guild_id as guildId, channel_id as channelId, secret, clue, reward, 
            image_url as imageUrl, start, end, max_attempts as maxAttempts, 
            active, completed, created_by as createdBy, created_at as createdAt
        FROM games
        WHERE id = ?
    `).get(id);
}

function deleteGame(id) {
    db.prepare('DELETE FROM games WHERE id = ?').run(id);
}

function completeGame(id) {
    db.prepare('UPDATE games SET completed = 1, active = 0 WHERE id = ?').run(id);
}

function cleanupCompletedGames() {
    const res = db.prepare('DELETE FROM games WHERE completed = 1').run();
    return res.changes;
}

function addGuess(guess) {
    db.prepare(`
        INSERT INTO guesses (id, game_id, player_name, word, correct, date, source)
        VALUES (?, ?, ?, ?, ?, ?, ?)
    `).run(
        guess.id,
        guess.gameId,
        guess.playerName,
        guess.word,
        guess.correct ? 1 : 0,
        guess.date || new Date().toISOString(),
        guess.source || 'discord'
    );
}

function getPlayerAttempts(gameId, playerName) {
    const row = db.prepare('SELECT COUNT(*) as count FROM guesses WHERE game_id = ? AND player_name = ?').get(gameId, playerName);
    return row ? row.count : 0;
}

function addWinner(winner) {
    db.prepare(`
        INSERT INTO winners (id, game_id, player_name, word, reward, date, source)
        VALUES (?, ?, ?, ?, ?, ?, ?)
    `).run(
        winner.id,
        winner.gameId,
        winner.playerName,
        winner.word,
        winner.reward || null,
        winner.date || new Date().toISOString(),
        winner.source || 'discord'
    );
}

function getWinners(gameId = null, limit = 10) {
    if (gameId) {
        return db.prepare(`
            SELECT id, game_id as gameId, player_name as playerName, word, reward, date, source
            FROM winners 
            WHERE game_id = ? 
            ORDER BY date DESC 
            LIMIT ?
        `).all(gameId, limit);
    }
    return db.prepare(`
        SELECT id, game_id as gameId, player_name as playerName, word, reward, date, source
        FROM winners 
        ORDER BY date DESC 
        LIMIT ?
    `).all(limit);
}

function getPlayerWinsCount(playerName) {
    const row = db.prepare('SELECT COUNT(*) as count FROM winners WHERE player_name = ?').get(playerName);
    return row ? row.count : 0;
}

function getStats() {
    const now = new Date().toISOString();
    const activeGames = db.prepare('SELECT COUNT(*) as count FROM games WHERE active = 1 AND completed = 0 AND start <= ? AND end >= ?').get(now, now).count;
    const completedGames = db.prepare('SELECT COUNT(*) as count FROM games WHERE completed = 1').get().count;
    const totalWinners = db.prepare('SELECT COUNT(*) as count FROM winners').get().count;
    const totalGuesses = db.prepare('SELECT COUNT(*) as count FROM guesses').get().count;
    const totalLicenses = db.prepare('SELECT COUNT(*) as count FROM licenses').get().count;
    const activatedServers = db.prepare('SELECT COUNT(*) as count FROM activated_servers').get().count;

    return {
        activeGames,
        completedGames,
        totalWinners,
        totalGuesses,
        totalLicenses,
        activatedServers
    };
}


// ============================================================
//  GESTION DES PARAMÈTRES GLOBAUX & MODE "RELEASE SOON"
// ============================================================
function getSetting(key, defaultValue = null) {
    try {
        const row = db.prepare('SELECT value FROM settings WHERE key = ?').get(key);
        return row ? row.value : defaultValue;
    } catch (e) {
        return defaultValue;
    }
}

function setSetting(key, value) {
    db.prepare(`
        INSERT INTO settings (key, value)
        VALUES (?, ?)
        ON CONFLICT(key) DO UPDATE SET value = excluded.value
    `).run(key, String(value));
}

function isReleaseSoonMode() {
    return getSetting('release_soon_mode', 'false') === 'true';
}

function setReleaseSoonMode(enabled) {
    setSetting('release_soon_mode', enabled ? 'true' : 'false');
}

module.exports = {
    db,
    isGuildActivated,
    activateGuild,
    generateLicense,
    deleteLicense,
    getAllLicenses,
    getGuildActivation,
    getGuildLanguage,
    setGuildLanguage,
    createGame,
    getActiveGamesInChannel,
    getAllActiveGames,
    getAdminGames,
    getGamesInChannel,
    getGameById,
    deleteGame,
    completeGame,
    cleanupCompletedGames,
    addGuess,
    getPlayerAttempts,
    addWinner,
    getWinners,
    getPlayerWinsCount,
    getStats,
    getSetting,
    setSetting,
    isReleaseSoonMode,
    setReleaseSoonMode
};
