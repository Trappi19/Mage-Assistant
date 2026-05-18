require('dotenv').config();
const { app, BrowserWindow, Tray, Menu, ipcMain, nativeImage, screen } = require('electron');
const path = require('path');
const db = require('./db');

let spriteWindow = null;
let panelWindow  = null;
let tray         = null;

// ── Fenêtre sprite (petit mage, transparente) ──────────────────────────────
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
}

// ── Fenêtre panel notes ────────────────────────────────────────────────────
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
}

// ── Tray ───────────────────────────────────────────────────────────────────
function createTray() {
  const iconPath = path.join(__dirname, '../../assets/tray-icon.png');
  const icon = nativeImage.createFromPath(iconPath);
  tray = new Tray(icon.isEmpty() ? nativeImage.createEmpty() : icon);
  tray.setToolTip('Mage Assistant');

  const menu = Menu.buildFromTemplate([
    {
      label: 'Afficher / Cacher le mage',
      click: () => toggleWindow(spriteWindow),
    },
    { type: 'separator' },
    {
      label: 'Quitter',
      click: () => app.exit(0),
    },
  ]);
  tray.setContextMenu(menu);
  tray.on('click', () => toggleWindow(spriteWindow));
}

function toggleWindow(win) {
  if (!win) return;
  if (win.isVisible()) win.hide();
  else { win.show(); win.focus(); }
}

// ── IPC ────────────────────────────────────────────────────────────────────

// Sprite demande d'ouvrir/fermer le panel
ipcMain.on('panel:toggle', () => {
  if (!panelWindow) return;
  if (panelWindow.isVisible()) {
    panelWindow.hide();
  } else {
    // Positionne le panel à gauche du sprite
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

// Fermeture panel depuis le renderer
ipcMain.on('panel:close', () => panelWindow?.hide());

// ── App lifecycle ──────────────────────────────────────────────────────────
app.whenReady().then(() => {
  createSpriteWindow();
  createPanelWindow();
  createTray();
});

app.on('window-all-closed', (e) => e.preventDefault());
