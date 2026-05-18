# Contexte — Mage Assistant (reprise de projet)

## C'est quoi
Application Windows **Electron + React** appelée **Mage Assistant**.  
Un petit mage pixel art flotte sur le bureau, transparent, sans bordure, toujours au-dessus.  
Il gère des notes stockées dans une base **MariaDB distante**.

---

## Stack
- Electron 30
- React 18 + Webpack 5 (babel-loader, css-loader)
- mysql2 (connexion MariaDB via pool)
- dotenv

---

## Architecture actuelle

```
Mage Assistant/
├── assets/
│   └── tray-icon.png              # icône tray 16x16 (chapeau mage violet)
├── src/
│   ├── main/
│   │   ├── main.js                # processus principal Electron
│   │   ├── preload.js             # contextBridge (api.notes, api.panel, api.window)
│   │   └── db.js                  # pool mysql2, CRUD notes
│   └── renderer/
│       ├── sprite.html / sprite-entry.js / SpriteApp.jsx   # fenêtre sprite
│       ├── panel.html  / panel-entry.js  / PanelApp.jsx    # fenêtre notes
│       ├── components/
│       │   ├── MageSprite.jsx     # sprite dessiné sur <canvas> 16x20 px, SCALE=4
│       │   └── NotesPanel.jsx     # CRUD notes (liste + formulaire)
│       └── styles.css
├── webpack.config.js              # 2 entry points : sprite + panel
├── package.json
├── .env                           # DB_HOST=dalt.freeboxos.fr DB_PORT=13306 ...
├── .npmrc                         # package-lock=false
├── .gitignore
└── database.sql                   # CREATE DATABASE mage_assistant + TABLE notes
```

---

## Deux fenêtres Electron séparées

| Fenêtre | Taille | Rôle |
|---|---|---|
| `sprite.html` | 96×112px, transparente, alwaysOnTop | affiche le mage |
| `panel.html`  | 340×600px, #140c28, alwaysOnTop | panel CRUD notes |

Le panel s'ouvre/ferme via IPC `panel:toggle` déclenché par le clic sur le sprite.

---

## IPC exposés (preload → renderer)
```js
window.api.notes.getAll()
window.api.notes.create({ titre, contenu })
window.api.notes.update({ id, titre, contenu })
window.api.notes.delete(id)
window.api.panel.toggle()
window.api.panel.close()
window.api.window.move({ dx, dy })   // déplace la fenêtre sprite (delta)
```

---

## Sprite MageSprite.jsx
- Dessiné pixel par pixel sur `<canvas>` 64×80px (16×20 tiles × SCALE 4)
- 3 états : `idle` (flotte, animation CSS), `spark` (étincelles au clic, 600ms), `sleep` (zzz après 5min d'inactivité)
- Palette : chapeau `#3b1f8c`, robe `#4a1fa8`, peau `#ffd9a8`, orbe `#a78bfa`

---

## BDD MariaDB
```
host : dalt.freeboxos.fr
port : 13306
user : sevan
db   : mage_assistant

TABLE notes (id, titre, contenu TEXT, created_at, updated_at)
```

---

## Ce qu'il faut implémenter dans cette session

### 1. Déplacement manuel du sprite
- Drag & drop de la fenêtre sprite à la souris
- Utiliser `mousedown` + `mousemove` + `mouseup` dans SpriteApp.jsx
- Envoyer les deltas via `window.api.window.move({ dx, dy })` (IPC déjà branché côté main)

### 2. Déplacement automatique + animation de flottement
- Le mage se déplace lentement et aléatoirement sur le bureau (dérive douce)
- Animation de flottement : oscillation verticale sinusoïdale continue
- Paramétrable : vitesse de dérive, amplitude du flottement

### 3. Options d'animation dans le tray (clic droit)
Menu tray à étendre avec des checkboxes :
- ✅ Flottement (idle bob) — activé par défaut
- ✅ Déplacement automatique — activé par défaut
- ✅ Étincelles au clic — activé par défaut
- ✅ Animation dodo (5min inactif) — activé par défaut  
Stocker les préférences dans un fichier JSON (`userData/prefs.json`) via `app.getPath('userData')`.  
Envoyer les changements au renderer via `webContents.send('prefs:update', prefs)`.

### 4. Bulle de discussion pixel art (remplace le panel direct)
Au lieu d'ouvrir directement le panel notes, **cliquer sur le sprite ouvre une bulle de dialogue** :
- Bulle jaune pixel art (style RPG/dialogue box) qui apparaît au-dessus du sprite
- Texte qui s'affiche progressivement, lettre par lettre, style machine à écrire pixel art
- Le mage "parle" : *"Que souhaites-tu faire ?"*
- Deux choix apparaissent en boutons pixel art : **📝 Nouvelle note** / **📋 Mes notes**
- Toutes les actions de création de note se font dans des bulles successives (titre → contenu → confirmation)
- Animations : apparition de la bulle (scale + fade in), texte progressif, disparition fluide

La bulle doit être une **3e fenêtre Electron** (ou une div positionnée au-dessus du sprite dans la même fenêtre si possible), transparente, sans bordure, alwaysOnTop.

### 5. Système de sprites interchangeables
- Dossier `assets/sprites/` contenant un sous-dossier par sprite (ex: `mage/`, `sorciere/`, `robot/`)
- Chaque dossier contient un `sprite.js` exportant les frames pixel art (même format que MageSprite.jsx actuel)
- Le tray liste automatiquement les sprites disponibles en scannant `assets/sprites/`
- L'utilisateur choisit son sprite dans le tray → `prefs.json` mis à jour → renderer rechargé
- Le sprite actif est chargé dynamiquement (`require()` ou `import()` dynamique)
- Prévoir l'interface : chaque sprite doit exporter `{ frames: { idle1, sleep, ... }, palette, width, height }`

---

## Contraintes techniques importantes
- `contextIsolation: true` → tout passe par le preload / IPC, pas de `require` dans le renderer
- Fenêtre sprite : `transparent: true`, `frame: false`, `hasShadow: false`
- `image-rendering: pixelated` sur tous les canvas/images pixel art
- Pas de localStorage (Electron → utiliser IPC + fichier JSON côté main)
- Le `.env` est à la racine du projet (chargé via `dotenv` dans main.js et db.js)
