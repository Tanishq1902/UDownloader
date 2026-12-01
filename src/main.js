const { app, BrowserWindow, ipcMain, dialog, shell, clipboard, nativeTheme } = require('electron');
const fs = require('fs');
const path = require('path');
const os = require('os');
const engine = require('./engine');

const BIN_DIR = app.isPackaged
  ? path.join(process.resourcesPath, 'bin')
  : path.join(__dirname, '..', 'bin');
engine.init(BIN_DIR);

// ---------- settings ----------
const SETTINGS_FILE = () => path.join(app.getPath('userData'), 'settings.json');
const DEFAULTS = () => ({
  downloadDir: path.join(app.getPath('downloads'), 'UDownloader'),
  mode: 'audio',
  audioQuality: '320',
  videoQuality: 1080,
});

function loadSettings() {
  try {
    const raw = fs.readFileSync(SETTINGS_FILE(), 'utf8').replace(/^﻿/, ''); // tolerate BOM from hand edits
    return { ...DEFAULTS(), ...JSON.parse(raw) };
  } catch {
    return DEFAULTS();
  }
}
function saveSettings(patch) {
  const next = { ...loadSettings(), ...patch };
  fs.mkdirSync(path.dirname(SETTINGS_FILE()), { recursive: true });
  fs.writeFileSync(SETTINGS_FILE(), JSON.stringify(next, null, 2));
  return next;
}

// ---------- window ----------
let win;

// Windows 11 22H2+ can draw acrylic behind the page, but where Windows falls back to flat grey
// it also stops Chromium blurring the glass toolbar. So it is opt-in: set UDL_ACRYLIC=1 to try it.
// The default is an opaque window whose toolbar and status bar are real glass over the content.
const HAS_ACRYLIC = process.platform === 'win32' && Number(os.release().split('.')[2]) >= 22621
  && process.env.UDL_ACRYLIC === '1';

// UDownloader is dark only: deep graphite whatever the Windows theme is.
const WINDOW_BG = '#0d0d0f';
const OVERLAY = { color: '#00000000', symbolColor: '#ededf0', height: 48 };

function createWindow() {
  nativeTheme.themeSource = 'dark';
  win = new BrowserWindow({
    width: 1040,
    height: 760,
    minWidth: 800,
    minHeight: 600,
    backgroundColor: HAS_ACRYLIC ? '#00000000' : WINDOW_BG,
    ...(HAS_ACRYLIC ? { backgroundMaterial: 'acrylic' } : {}),
    title: 'UDownloader',
    icon: path.join(__dirname, '..', 'build', 'icon.png'),
    titleBarStyle: 'hidden',
    titleBarOverlay: OVERLAY,
    show: false,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
    },
  });
  win.removeMenu();
  win.once('ready-to-show', () => win.show());
  win.loadFile(path.join(__dirname, 'renderer', 'index.html'), { query: { material: HAS_ACRYLIC ? '1' : '0' } });

  // Never let the page navigate or open windows.
  win.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
  win.webContents.on('will-navigate', (e) => e.preventDefault());
}

// ---------- IPC ----------
const jobs = new Map();

ipcMain.handle('settings:get', () => loadSettings());
ipcMain.handle('settings:set', (_e, patch) => saveSettings(patch));
ipcMain.handle('engine:status', () => engine.status());
ipcMain.handle('engine:update', () => engine.updateEngine());
ipcMain.handle('clipboard:read', () => clipboard.readText());

ipcMain.handle('info', async (_e, url) => {
  try {
    return { ok: true, info: await engine.getInfo(url) };
  } catch (err) {
    return { ok: false, error: err.message };
  }
});

ipcMain.handle('download:start', async (_e, job) => {
  const { downloadDir } = loadSettings();
  const handle = await engine.download({ ...job, outDir: downloadDir }, (ev) => {
    if (['done', 'error', 'cancelled'].includes(ev.type)) jobs.delete(job.id);
    if (win && !win.isDestroyed()) win.webContents.send('download:event', { id: job.id, ...ev });
  });
  jobs.set(job.id, handle);
  return true;
});

ipcMain.handle('download:cancel', (_e, id) => {
  const h = jobs.get(id);
  if (h) h.cancel();
  return Boolean(h);
});

ipcMain.handle('folder:choose', async () => {
  const cur = loadSettings().downloadDir;
  const r = await dialog.showOpenDialog(win, {
    title: 'Choose where downloads are saved',
    defaultPath: cur,
    properties: ['openDirectory', 'createDirectory'],
  });
  if (r.canceled || !r.filePaths[0]) return null;
  return saveSettings({ downloadDir: r.filePaths[0] });
});

ipcMain.handle('file:open', (_e, file) => shell.openPath(file));
ipcMain.handle('file:reveal', (_e, file) => shell.showItemInFolder(file));
ipcMain.handle('folder:open', () => {
  const dir = loadSettings().downloadDir;
  fs.mkdirSync(dir, { recursive: true });
  return shell.openPath(dir);
});

// ---------- lifecycle ----------
// Same id as the installer's shortcuts, so Windows groups the window under the right taskbar icon.
app.setAppUserModelId('com.udownloader.app');

if (!app.requestSingleInstanceLock()) {
  app.quit();
} else {
  app.on('second-instance', () => {
    if (win) { if (win.isMinimized()) win.restore(); win.focus(); }
  });
  app.whenReady().then(createWindow);
  app.on('window-all-closed', () => {
    for (const h of jobs.values()) h.cancel();
    app.quit();
  });
}
