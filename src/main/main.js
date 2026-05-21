require('dotenv').config();
const {
  app, BrowserWindow, Tray, Menu, ipcMain,
  nativeImage, screen, shell,
} = require('electron');
const path = require('path');
const fs   = require('fs');
const db   = require('./db');

let spriteWindow = null;
let panelWindow  = null;
let bubbleWindow = null;
let tray         = null;

// ── Préférences ────────────────────────────────────────────────────────────
const PREFS_DEFAULT = {
  floatBob:      true,
  autoDrift:     true,
  sparks:        true,
  sleepAnim:     true,
  currentSprite: 'mage',
};

function prefsPath() {
  return path.join(app.getPath('userData'), 'prefs.json');
}

function loadPrefs() {
  try {
    const raw = fs.readFileSync(prefsPath(), 'utf8');
    return { ...PREFS_DEFAULT, ...JSON.parse(raw) };
  } catch {
    return { ...PREFS_DEFAULT };
  }
}

function savePrefs(prefs) {
  fs.writeFileSync(prefsPath(), JSON.stringify(prefs, null, 2), 'utf8');
}

let prefs = loadPrefs();

function broadcastPrefs() {
  const wins = [spriteWindow, panelWindow, bubbleWindow];
  wins.forEach(w => {
    if (w && !w.isDestroyed()) w.webContents.send('prefs:update', prefs);
  });
}

// ── Scan des sprites disponibles ────────────────────────────────────────────
function getAvailableSprites() {
  const spritesDir = path.join(__dirname, '../../assets/sprites');
  try {
    return fs.readdirSync(spritesDir).filter(name => {
      const spriteJs = path.join(spritesDir, name, 'sprite.js');
      return fs.existsSync(spriteJs);
    });
  } catch {
    return ['mage'];
  }
}

// ── Fenêtre sprite ──────────────────────────────────────────────────────────
function createSpriteWindow() {
  const { width, height } = screen.getPrimaryDisplay().workAreaSize;

  spriteWindow = new BrowserWindow({
    width:       96,
    height:      112,
    x:           width - 110,
    y:           height - 120,
    transparent: true,
    frame:       false,
    alwaysOnTop: true,
    resizable:   false,
    skipTaskbar: true,
    hasShadow:   false,
    webPreferences: {
      nodeIntegration:  false,
      contextIsolation: true,
      preload: path.join(__dirname, 'preload.js'),
    },
  });

  spriteWindow.loadFile(path.join(__dirname, '../../dist/sprite.html'));

  spriteWindow.on('close', (e) => {
    e.preventDefault();
    spriteWindow.hide();
  });

  spriteWindow.webContents.once('did-finish-load', () => {
    broadcastPrefs();
  });
}

// ── Fenêtre panel notes ─────────────────────────────────────────────────────
function createPanelWindow() {
  const { width, height } = screen.getPrimaryDisplay().workAreaSize;

  panelWindow = new BrowserWindow({
    width:       340,
    height:      600,
    x:           width - 360,
    y:           height - 630,
    transparent: false,
    frame:       false,
    alwaysOnTop: true,
    resizable:   true,
    skipTaskbar: true,
    show:        false,
    backgroundColor: '#140c28',
    webPreferences: {
      nodeIntegration:  false,
      contextIsolation: true,
      preload: path.join(__dirname, 'preload.js'),
    },
  });

  panelWindow.loadFile(path.join(__dirname, '../../dist/panel.html'));

  panelWindow.on('close', (e) => {
    e.preventDefault();
    panelWindow.hide();
  });

  panelWindow.webContents.once('did-finish-load', () => {
    broadcastPrefs();
  });
}

// ── Fenêtre bulle de dialogue ───────────────────────────────────────────────
function createBubbleWindow() {
  bubbleWindow = new BrowserWindow({
    width:       320,
    height:      240,
    transparent: true,
    frame:       false,
    alwaysOnTop: true,
    resizable:   false,
    skipTaskbar: true,
    hasShadow:   false,
    show:        false,
    webPreferences: {
      nodeIntegration:  false,
      contextIsolation: true,
      preload: path.join(__dirname, 'preload.js'),
    },
  });

  bubbleWindow.loadFile(path.join(__dirname, '../../dist/bubble.html'));

  bubbleWindow.on('close', (e) => {
    e.preventDefault();
    bubbleWindow.hide();
  });

  bubbleWindow.webContents.once('did-finish-load', () => {
    broadcastPrefs();
  });
}

// ── Tray ────────────────────────────────────────────────────────────────────
function buildTrayMenu() {
  const sprites = getAvailableSprites();
  const spriteItems = sprites.map(name => ({
    label:   name.charAt(0).toUpperCase() + name.slice(1),
    type:    'radio',
    checked: prefs.currentSprite === name,
    click:   () => {
      prefs.currentSprite = name;
      savePrefs(prefs);
      broadcastPrefs();
    },
  }));

  return Menu.buildFromTemplate([
    { label: 'Afficher / Cacher le mage', click: () => toggleWindow(spriteWindow) },
    { type: 'separator' },
    { label: '— Animations —', enabled: false },
    {
      label:   '✨ Flottement (idle bob)',
      type:    'checkbox',
      checked: prefs.floatBob,
      click:   (item) => { prefs.floatBob = item.checked; savePrefs(prefs); broadcastPrefs(); },
    },
    {
      label:   '🚶 Déplacement automatique',
      type:    'checkbox',
      checked: prefs.autoDrift,
      click:   (item) => { prefs.autoDrift = item.checked; savePrefs(prefs); broadcastPrefs(); },
    },
    {
      label:   '💥 Étincelles au clic',
      type:    'checkbox',
      checked: prefs.sparks,
      click:   (item) => { prefs.sparks = item.checked; savePrefs(prefs); broadcastPrefs(); },
    },
    {
      label:   '💤 Animation dodo',
      type:    'checkbox',
      checked: prefs.sleepAnim,
      click:   (item) => { prefs.sleepAnim = item.checked; savePrefs(prefs); broadcastPrefs(); },
    },
    { type: 'separator' },
    { label: '— Sprite —', enabled: false },
    ...spriteItems,
    { type: 'separator' },
    { label: 'Quitter', click: () => app.exit(0) },
  ]);
}

function createTray() {
  const iconPath = path.join(__dirname, '../../assets/tray-icon.png');
  const icon = nativeImage.createFromPath(iconPath);
  tray = new Tray(icon.isEmpty() ? nativeImage.createEmpty() : icon);
  tray.setToolTip('Mage Assistant');
  tray.setContextMenu(buildTrayMenu());
  tray.on('click', () => toggleWindow(spriteWindow));
}

function refreshTray() {
  if (tray) tray.setContextMenu(buildTrayMenu());
}

function toggleWindow(win) {
  if (!win) return;
  if (win.isVisible()) win.hide();
  else { win.show(); win.focus(); }
}

// ── IPC ─────────────────────────────────────────────────────────────────────

// Ouvre/ferme la bulle de dialogue
ipcMain.on('bubble:toggle', () => {
  if (!bubbleWindow) return;
  if (bubbleWindow.isVisible()) {
    bubbleWindow.hide();
    spriteWindow?.webContents.send('bubble:stateChange', false);
  } else {
    const [sx, sy] = spriteWindow.getPosition();
    const bw = bubbleWindow.getBounds();
    const { width: sw, height: sh } = screen.getPrimaryDisplay().workAreaSize;

    // Position verticale : sprite dans moitié basse → bulle au-dessus, sinon en dessous
    const spriteHalfH = 56; // ~moitié du sprite
    let by, position;
    if (sy + spriteHalfH > sh / 2) {
      // sprite dans moitié basse → bulle AU-DESSUS
      by = Math.max(0, sy - bw.height - 8);
      position = 'above';
    } else {
      // sprite dans moitié haute → bulle EN DESSOUS
      by = sy + 112 + 8;
      position = 'below';
    }

    // Alignement horizontal
    const spriteCenter = sx + 48;
    let bx, align;
    if (spriteCenter < bw.width / 2 + 10) {
      bx = Math.max(0, sx);
      align = 'right'; // queue à gauche, bulle à droite du sprite
    } else if (spriteCenter > sw - bw.width / 2 - 10) {
      bx = Math.max(0, sw - bw.width);
      align = 'left';  // queue à droite, bulle à gauche du sprite
    } else {
      bx = Math.max(0, Math.min(sx - bw.width / 2 + 48, sw - bw.width));
      align = 'center';
    }

    bubbleWindow.setPosition(Math.round(bx), Math.round(by));
    bubbleWindow.show();
    bubbleWindow.webContents.send('bubble:open', { position, align });
    spriteWindow?.webContents.send('bubble:stateChange', true);
  }
});

ipcMain.on('bubble:close', () => {
  bubbleWindow?.hide();
  spriteWindow?.webContents.send('bubble:stateChange', false);
});

// Bulle demande d'ouvrir le panel notes
ipcMain.on('panel:open', () => {
  bubbleWindow?.hide();
  if (!panelWindow) return;
  const [sx, sy] = spriteWindow.getPosition();
  panelWindow.setPosition(Math.max(0, sx - 350), Math.max(0, sy - 500));
  panelWindow.show();
  panelWindow.focus();
});

// Toggle direct (depuis sprite si on veut bypass la bulle)
ipcMain.on('panel:toggle', () => {
  if (!panelWindow) return;
  if (panelWindow.isVisible()) {
    panelWindow.hide();
  } else {
    const [sx, sy] = spriteWindow.getPosition();
    panelWindow.setPosition(Math.max(0, sx - 350), Math.max(0, sy - 500));
    panelWindow.show();
    panelWindow.focus();
  }
});

// CRUD notes
ipcMain.handle('notes:getAll', async () => {
  try { return await db.getAllNotes(); }
  catch (e) { return { error: e.message }; }
});
ipcMain.handle('notes:create', async (_, data) => {
  try { return await db.createNote(data); }
  catch (e) { return { error: e.message }; }
});
ipcMain.handle('notes:update', async (_, data) => {
  try { return await db.updateNote(data); }
  catch (e) { return { error: e.message }; }
});
ipcMain.handle('notes:delete', async (_, id) => {
  try { return await db.deleteNote(id); }
  catch (e) { return { error: e.message }; }
});

// Déplacement drag du sprite
ipcMain.on('window:move', (_, { dx, dy }) => {
  if (!spriteWindow) return;
  const [x, y] = spriteWindow.getPosition();
  spriteWindow.setPosition(x + Math.round(dx), y + Math.round(dy));
});

// Déplacement automatique (drift) — renderer envoie la position absolue cible
ipcMain.on('window:setPosition', (_, { x, y }) => {
  if (!spriteWindow) return;
  const { width, height } = screen.getPrimaryDisplay().workAreaSize;
  const clampedX = Math.max(0, Math.min(Math.round(x), width  - 96));
  const clampedY = Math.max(0, Math.min(Math.round(y), height - 112));
  spriteWindow.setPosition(clampedX, clampedY);
});

// Le renderer demande la position et taille du bureau
ipcMain.handle('screen:getInfo', () => {
  const { width, height } = screen.getPrimaryDisplay().workAreaSize;
  const [x, y] = spriteWindow ? spriteWindow.getPosition() : [0, 0];
  return { screenW: width, screenH: height, winX: x, winY: y, winW: 96, winH: 112 };
});

// Prefs depuis renderer
ipcMain.handle('prefs:get', () => prefs);
ipcMain.on('prefs:set', (_, updates) => {
  prefs = { ...prefs, ...updates };
  savePrefs(prefs);
  broadcastPrefs();
  refreshTray();
});

// Fermeture panel
ipcMain.on('panel:close', () => panelWindow?.hide());

// ── App lifecycle ────────────────────────────────────────────────────────────
app.whenReady().then(() => {
  createSpriteWindow();
  createPanelWindow();
  createBubbleWindow();
  createTray();
});

app.on('window-all-closed', (e) => e.preventDefault());
