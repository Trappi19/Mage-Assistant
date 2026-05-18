# Mage Assistant — Installation

## Prérequis à télécharger / installer

| Outil | Lien | Notes |
|---|---|---|
| **Node.js** ≥ 20 | https://nodejs.org | Inclut npm |
| **MariaDB** ≥ 10.6 | https://mariadb.org/download/ | Ou utiliser une bdd distante |

## 1. Base de données

```sql
-- Depuis un terminal MariaDB :
mysql -u [User] -p < database.sql
```

Le fichier `database.sql` crée la base `mage_assistant` et la table `notes`.

## 2. Configuration .env

Edite `.env` à la racine :

```
DB_HOST=domain_name_or_ip_address
DB_PORT=666
DB_USER=username
DB_PASSWORD=mdp
DB_NAME=nom_de_la_base_de_donnees
```

## 3. Installation des dépendances

```bash
npm install
```

> La première fois, Electron télécharge son binaire (~100 Mo).

## 4. Lancement en développement

```bash
npm run start
```

Cette commande lance Webpack en watch **et** Electron simultanément.

## 5. Build de production

```bash
npm run build
npx electron .
```

## Structure du projet

```
Mage Assistant/
├── assets/
│   └── tray-icon.png        # icône system tray
├── src/
│   ├── main/
│   │   ├── main.js          # processus principal Electron
│   │   ├── preload.js       # pont sécurisé main ↔ renderer
│   │   └── db.js            # module MariaDB (mysql2)
│   └── renderer/
│       ├── index.html
│       ├── index.js
│       ├── App.jsx
│       ├── styles.css
│       └── components/
│           ├── MageSprite.jsx   # sprite pixel art animé
│           └── NotesPanel.jsx   # panel CRUD notes
├── database.sql
├── webpack.config.js
├── package.json
└── .env
```

## Fonctionnement

- **Idle** : le mage flotte doucement
- **Clic** : étincelles + ouverture/fermeture du panel notes
- **5 min sans activité** : le mage s'endort (zzz)
- **Clic droit icône tray** : Afficher/Cacher ou Quitter
