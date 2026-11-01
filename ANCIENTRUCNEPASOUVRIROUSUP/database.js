const Database = require('better-sqlite3');
const fs = require('fs');
const path = require('path');

const DB_PATH = './chest_game.sqlite';
const db = new Database(DB_PATH);

// ============================================================
//  CRÉATION DES TABLES
// ============================================================
db.exec(`
    CREATE TABLE IF NOT EXISTS licenses (
        key TEXT PRIMARY KEY,
        max_servers INTEGER,
        expires_at INTEGER,
        created_at INTEGER
    );
    CREATE TABLE IF NOT EXISTS activated_servers (
        guild_id TEXT PRIMARY KEY,
        license_key TEXT,
        activated_at INTEGER,
        FOREIGN KEY(license_key) REFERENCES licenses(key)
    );
    CREATE TABLE IF NOT EXISTS games (
        id TEXT PRIMARY KEY,
        guild_id TEXT,
        channel_id TEXT,
        secret TEXT,
        clue TEXT,
        reward TEXT,
        image_url TEXT,
        start TEXT,
        end TEXT,
        max_attempts INTEGER,
        active INTEGER,
        completed INTEGER,
        created_by TEXT,
        created_at TEXT
    );
    CREATE TABLE IF NOT EXISTS guesses (
        id TEXT PRIMARY KEY,
        game_id TEXT,
        player_name TEXT,
        word TEXT,
        correct INTEGER,
        date TEXT,
        source TEXT
    );
    CREATE TABLE IF NOT EXISTS winners (
        id TEXT PRIMARY KEY,
        game_id TEXT,
        player_name TEXT,
        word TEXT,
        reward TEXT,
        date TEXT,
        source TEXT
    );
    CREATE TABLE IF NOT EXISTS languages (
        guild_id TEXT PRIMARY KEY,
        lang TEXT
    );
    CREATE TABLE IF NOT EXISTS migration_log (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        migrated_at TEXT,
        source_file TEXT,
        games_count INTEGER,
        winners_count INTEGER,
        guesses_count INTEGER
    );
`);

// ============================================================
//  MIGRATION AUTOMATIQUE DEPUIS data.json ET lang.json
// ============================================================
function migrateFromLegacyJson() {
    const LEGACY_DATA = './data.json';
    const LEGACY_LANG = './lang.json';

    // --- MIGRATION data.json ---
    if (fs.existsSync(LEGACY_DATA)) {
        const existingMigration = db.prepare('SELECT * FROM migration_log WHERE source_file = ?').get(LEGACY_DATA);
        if (existingMigration) {
            console.log(`ℹ️ Migration data.json déjà effectuée le ${existingMigration.migrated_at}. Ignorée.`);
        } else {
            console.log('🔄 Ancien fichier data.json détecté. Migration en cours...');
            try {
                const legacyData = JSON.parse(fs.readFileSync(LEGACY_DATA, 'utf8'));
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

                let gamesImported = 0, winnersImported = 0, guessesImported = 0;

                const migrate = db.transaction(() => {
                    // --- JEUX ---
                    for (const g of games) {
                        try {
                            const start = g.start || new Date().toISOString();
                            const end = g.end || new Date(Date.now() + 60 * 60000).toISOString();
                            const active = g.active === undefined ? 1 : (g.active ? 1 : 0);
                            const completed = g.completed ? 1 : 0;
                            const result = insertGame.run(
                                g.id || (Date.now().toString(36) + Math.random().toString(36).substr(2, 5)),
                                g.guildId || null, g.channelId || null,
                                g.secret || '', g.clue || g.hint || null,
                                g.reward || null, g.imageUrl || g.image_url || null,
                                start, end, g.maxAttempts || g.max_attempts || null,
                                active, completed, g.createdBy || g.created_by || 'legacy',
                                g.createdAt || new Date().toISOString()
                            );
                            if (result.changes > 0) gamesImported++;
                        } catch (e) { console.error(`⚠️ Jeu non importé (${g.id}):`, e.message); }
                    }

                    // --- GAGNANTS ---
                    for (const w of winners) {
                        try {
                            const result = insertWinner.run(
                                w.id || (Date.now().toString(36) + Math.random().toString(36).substr(2, 5)),
                                w.gameId || w.game_id || null,
                                w.playerName || w.player_name || 'Inconnu',
                                w.word || '', w.reward || null,
                                w.date || new Date().toISOString(),
                                w.source || 'legacy'
                            );
                            if (result.changes > 0) winnersImported++;
                        } catch (e) { console.error(`⚠️ Gagnant non importé:`, e.message); }
                    }

                    // --- TENTATIVES ---
                    for (const g of guesses) {
                        try {
                            const result = insertGuess.run(
                                g.id || (Date.now().toString(36) + Math.random().toString(36).substr(2, 5)),
                                g.gameId || g.game_id || null,
                                g.playerName || g.player_name || 'Inconnu',
                                g.word || '', g.correct ? 1 : 0,
                                g.date || new Date().toISOString(),
                                g.source || 'legacy'
                            );
                            if (result.changes > 0) guessesImported++;
                        } catch (e) { console.error(`⚠️ Tentative non importée:`, e.message); }
                    }

                    // --- LOG DE MIGRATION ---
                    db.prepare(`
                        INSERT INTO migration_log (migrated_at, source_file, games_count, winners_count, guesses_count)
                        VALUES (?, ?, ?, ?, ?)
                    `).run(new Date().toISOString(), LEGACY_DATA, gamesImported, winnersImported, guessesImported);
                });

                migrate();
                console.log('✅ Migration data.json terminée !');
                console.log(`   📦 Jeux importés    : ${gamesImported} / ${games.length}`);
                console.log(`   🏆 Gagnants importés: ${winnersImported} / ${winners.length}`);
                console.log(`   📝 Tentatives      : ${guessesImported} / ${guesses.length}`);

                const backupName = `data.backup.${Date.now()}.json`;
                fs.renameSync(LEGACY_DATA, backupName);
                console.log(`🗄️ Ancien fichier renommé en ${backupName}`);
            } catch (e) {
                console.error('❌ Erreur pendant la migration data.json :', e.message);
            }
        }
    } else {
        console.log('ℹ️ Aucun data.json trouvé, rien à migrer pour les jeux.');
    }

    // --- MIGRATION lang.json ---
    if (fs.existsSync(LEGACY_LANG)) {
        const existingLangMigration = db.prepare('SELECT * FROM migration_log WHERE source_file = ?').get(LEGACY_LANG);
        if (existingLangMigration) {
            console.log(`ℹ️ Migration lang.json déjà effectuée le ${existingLangMigration.migrated_at}. Ignorée.`);
        } else {
            console.log('🔄 Ancien fichier lang.json détecté. Migration en cours...');
            try {
                const legacyLang = JSON.parse(fs.readFileSync(LEGACY_LANG, 'utf8'));
                const insertLang = db.prepare('INSERT OR IGNORE INTO languages (guild_id, lang) VALUES (?, ?)');
                let langImported = 0;
                const migrateLang = db.transaction(() => {
                    for (const [guildId, lang] of Object.entries(legacyLang)) {
                        const result = insertLang.run(guildId, lang);
                        if (result.changes > 0) langImported++;
                    }
                    db.prepare(`
                        INSERT INTO migration_log (migrated_at, source_file, games_count, winners_count, guesses_count)
                        VALUES (?, ?, ?, ?, ?)
                    `).run(new Date().toISOString(), LEGACY_LANG, 0, 0, 0);
                });
                migrateLang();
                console.log(`✅ Migration lang.json terminée ! ${langImported} langue(s) importée(s).`);
                const backupName = `lang.backup.${Date.now()}.json`;
                fs.renameSync(LEGACY_LANG, backupName);
                console.log(`🗄️ Ancien fichier renommé en ${backupName}`);
            } catch (e) {
                console.error('❌ Erreur pendant la migration lang.json :', e.message);
            }
        }
    } else {
        console.log('ℹ️ Aucun lang.json trouvé, rien à migrer pour les langues.');
    }
}

migrateFromLegacyJson();

module.exports = db;