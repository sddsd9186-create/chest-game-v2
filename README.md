# 🎁 CHEST GAME - Bot Discord & Panel d'Administration v2.0

CHEST GAME est un bot Discord interactif de devinettes de coffres secrets avec récompenses, système d'indices intelligents multilingues (20 langues intégrales), système de monétisation par licences, base de données SQLite persistante (WAL mode) et panel web d'administration complet avec authentification OAuth2 Discord.

Ce projet est **100% prêt pour le déploiement sur Render** (avec disque persistant) et **prêt pour la Certification Discord** (pages CGU, Politique de Confidentialité, support Team & 2FA).

---

## 📋 Table des matières
1. [Fonctionnalités Clés](#-fonctionnalités-clés)
2. [Structure du Projet](#-structure-du-projet)
3. [Installation & Démarrage Local](#-installation--démarrage-local)
4. [Migration Automatique des Données](#-migration-automatique-des-données)
5. [Configuration du Dépôt GitHub PRIVÉ](#-configuration-du-dépôt-github-privé)
6. [Déploiement sur Render (Production)](#-déploiement-sur-render-production)
7. [Configuration Discord Developer Portal & Certification](#-configuration-discord-developer-portal--certification)

---

## 🚀 Fonctionnalités Clés

- **Jeu de Devinettes Interactif** : Les joueurs envoient des réponses dans le salon dédié ; le bot détecte automatiquement les bonnes réponses, compte les tentatives maximales et attribue la victoire instantanément avec un embed complet et image personnalisée.
- **Indices Dynamiques & Aléatoires** : Indices générés automatiquement (longueur, première/dernière lettre, nombre de voyelles/consonnes, lettres uniques, rimes, etc.) ou personnalisés par les administrateurs via `/hint`.
- **20 Langues Complètes** : Support intégral et détection par serveur (`/language`) pour : Anglais (`en`), Mandarin (`zh`), Hindi (`hi`), Espagnol (`es`), Français (`fr`), Arabe (`ar`), Bengali (`bn`), Portugais (`pt`), Russe (`ru`), Urdu (`ur`), Indonésien (`id`), Allemand (`de`), Japonais (`ja`), Pidgin nigérian (`pcm`), Marathi (`mr`), Telugu (`te`), Turc (`tr`), Tamoul (`ta`), Cantonais (`yue`), Vietnamien (`vi`).
- **Monétisation & Système de Licences** : Clés de licence uniques au format `CHEST-XXXX-XXXX` avec quota de serveurs et date d'expiration.
- **Message si Serveur Non Activé (dans la langue du serveur)** : Lorsqu'un utilisateur lance une commande sur un serveur non activé (hors `/ping` et `/help`), un embed éphémère traduit dans la langue configurée du serveur l'invite à activer le bot via le panel web.
- **Base de Données SQLite (better-sqlite3)** : Remplacement des fichiers JSON par une base SQLite ultra-rapide et robuste en mode WAL.
- **Panel Web Intégré (Express & EJS)** :
  - **Connexion Discord OAuth2** (scopes `identify` + `guilds`).
  - **Dashboard Client** : Liste des serveurs où l'utilisateur est administrateur, statut du bot (présent/absent), bouton d'invitation directe, champ d'activation par clé.
  - **Panel Administrateur (`/admin`)** : Protégé par `OWNER_ID`, statistiques globales, formulaire de génération de clés, tableau des licences et **activation manuelle directe d'un serveur par son ID Discord**.
- **Pages Légales Dédiées** : `/terms` (CGU) et `/privacy` (Politique de Confidentialité) conformes aux exigences de Discord pour la certification.

---

## 📁 Structure du Projet

```
chest-game-v2/
├── .env.example            # Modèle des variables d'environnement
├── .gitignore              # Exclusion des secrets, logs, bases sqlite et backups
├── database.js             # Initialisation SQLite, tables, helpers et migration auto
├── index.js                # Bot Discord + Panel Web Express fusionnés (processus unique)
├── package.json            # Dépendances et scripts de démarrage
├── README.md               # Guide complet de déploiement et d'utilisation
└── views/                  # Templates EJS modernes et responsives
    ├── admin.ejs           # Panel d'administration et gestion des licences
    ├── dashboard.ejs       # Dashboard utilisateur (serveurs administrables)
    ├── index.ejs           # Page d'accueil publique
    ├── privacy.ejs         # Politique de Confidentialité (Certification Discord)
    └── terms.ejs           # Conditions Générales d'Utilisation (Certification Discord)
```

---

## 💻 Installation & Démarrage Local

### Prérequis
- Node.js >= 18.0.0
- npm ou yarn

### 1. Installation des dépendances
```bash
npm install
```

### 2. Configuration du fichier `.env`
Créez un fichier `.env` à la racine du projet (en copiant `.env.example`) :
```env
DISCORD_TOKEN=votre_token_bot_discord
CLIENT_ID=votre_client_id
CLIENT_SECRET=votre_client_secret
REDIRECT_URI=http://localhost:3000/auth/callback
SESSION_SECRET=chaine_secrete_aleatoire_pour_les_sessions_12345
OWNER_ID=votre_id_utilisateur_discord
PORT=3000
BASE_URL=http://localhost:3000
DB_PATH=./chest_game.sqlite
```

### 3. Démarrage
```bash
# Lancement normal
npm start

# Mode développement avec rechargement automatique
npm run dev
```

---

## 🔄 Migration Automatique des Données

Au premier lancement :
1. Si un fichier `data.json` est détecté, le bot importe automatiquement tous les jeux, gagnants et tentatives dans la table SQLite correspondante.
2. Si un fichier `lang.json` est détecté, les configurations de langue de chaque serveur sont importées dans la table `languages`.
3. Une entrée est ajoutée dans `migration_log` pour éviter tout doublon futur.
4. Les anciens fichiers sont automatiquement renommés en sauvegarde de sécurité (`data.backup.<TIMESTAMP>.json` et `lang.backup.<TIMESTAMP>.json`).
5. Si aucune donnée antérieure n'est trouvée, la base s'initialise à neuf sans erreur.

---

## 🔒 Configuration du Dépôt GitHub PRIVÉ

⚠️ **IMPORTANT** : Le dépôt GitHub doit être configuré en **PRIVÉ** afin qu'aucun token ou secret ne soit exposé.

### 1. Initialiser Git et commiter les fichiers
Exécutez dans le terminal à la racine du projet :
```bash
git init
git add .
git commit -m "feat: CHEST GAME v2 production ready with SQLite, Web Panel and Monetization"
git branch -M main
```

### 2. Créer le dépôt sur GitHub
1. Rendez-vous sur [GitHub.com](https://github.com/new).
2. Nommez le dépôt (ex: `chest-game-v2`).
3. Sélectionnez impérativement **Private**.
4. Ne cochez **pas** "Initialize this repository with a README" (nous l'avons déjà).
5. Cliquez sur **Create repository**.

### 3. Lier et pousser le code
```bash
git remote add origin https://github.com/VOTRE_NOM_UTILISATEUR/chest-game-v2.git
git push -u origin main
```

---

## ☁️ Déploiement sur Render (Production)

### Étape 1 : Créer le Web Service sur Render
1. Connectez-vous sur [Render.com](https://dashboard.render.com).
2. Cliquez sur **New +** > **Web Service**.
3. Liez votre compte GitHub et sélectionnez votre dépôt privé `chest-game-v2`.
4. Paramètres de configuration :
   - **Name** : `chest-game`
   - **Region** : Frankfurt (EU) ou Oregon (US)
   - **Branch** : `main`
   - **Runtime** : `Node`
   - **Build Command** : `npm install`
   - **Start Command** : `npm start`
   - **Plan** : `Starter` ou supérieur (nécessaire pour attacher un Persistent Disk)

### Étape 2 : Ajouter un Disque Persistant (Persistent Disk)
Pour que la base de données SQLite ne soit pas réinitialisée lors des redémarrages ou déploiements de Render :
1. Dans les paramètres de votre service Render, allez dans l'onglet **Disks**.
2. Cliquez sur **Add Disk**.
3. Paramètres du disque :
   - **Name** : `chest-data`
   - **Mount Path** : `/var/data`
   - **Size** : `1 GB` (largement suffisant)
4. Enregistrez.

### Étape 3 : Configurer les Variables d'Environnement sur Render
Dans l'onglet **Environment** de votre Web Service sur Render, ajoutez les variables suivantes :
| Variable | Valeur exemple |
|---|---|
| `DISCORD_TOKEN` | Token secret de votre bot Discord |
| `CLIENT_ID` | Application ID de votre bot |
| `CLIENT_SECRET` | Client Secret OAuth2 de votre application |
| `REDIRECT_URI` | `https://votre-app.onrender.com/auth/callback` |
| `SESSION_SECRET` | Chaîne aléatoire sécurisée et complexe |
| `OWNER_ID` | Votre ID Discord (accès `/admin`) |
| `BASE_URL` | `https://votre-app.onrender.com` |
| `DB_PATH` | `/var/data/chest_game.sqlite` |

---

## 🛡️ Configuration Discord Developer Portal & Certification

Pour assurer le bon fonctionnement d'OAuth2 et préparer le bot à la **Certification Discord** :

### 1. Configurer la redirection OAuth2
1. Rendez-vous sur le [Discord Developer Portal](https://discord.com/developers/applications).
2. Sélectionnez votre application > **OAuth2** > **General**.
3. Dans **Redirects**, cliquez sur **Add Redirect** et ajoutez :
   - `https://votre-app.onrender.com/auth/callback`
   - (Et `http://localhost:3000/auth/callback` pour vos tests en local).
4. Cliquez sur **Save Changes**.

### 2. Renseigner les pages légales (Obligatoire pour la Certification)
Dans l'onglet **General Information** :
- **Terms of Service URL** : `https://votre-app.onrender.com/terms`
- **Privacy Policy URL** : `https://votre-app.onrender.com/privacy`

### 3. Activer les Privileged Gateway Intents
Dans l'onglet **Bot** :
- Activez **Presence Intent** (pour le statut Streaming).
- Activez **Server Members Intent**.
- Activez **Message Content Intent** (nécessaire pour lire les devinettes dans le salon de jeu).

### 4. Checklist pour la Certification Discord (75+ serveurs)
- [x] Conditions d'Utilisation (`/terms`) complètes et accessibles en ligne.
- [x] Politique de Confidentialité (`/privacy`) conforme au RGPD et aux règles Discord.
- [x] Aucun secret ou token en clair dans le code source.
- [x] Authentification à double facteur (2FA) activée sur votre compte Discord et obligatoire pour tous les membres de votre Team Discord si le bot est transféré à une Team.
- [x] Lien d'invitation fonctionnel avec les permissions appropriées.
