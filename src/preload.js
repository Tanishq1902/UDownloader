const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('udl', {
  getSettings: () => ipcRenderer.invoke('settings:get'),
  setSettings: (patch) => ipcRenderer.invoke('settings:set', patch),
  engineStatus: () => ipcRenderer.invoke('engine:status'),
  updateEngine: () => ipcRenderer.invoke('engine:update'),
  readClipboard: () => ipcRenderer.invoke('clipboard:read'),
  info: (url) => ipcRenderer.invoke('info', url),
  start: (job) => ipcRenderer.invoke('download:start', job),
  cancel: (id) => ipcRenderer.invoke('download:cancel', id),
  chooseFolder: () => ipcRenderer.invoke('folder:choose'),
  openFolder: () => ipcRenderer.invoke('folder:open'),
  openFile: (f) => ipcRenderer.invoke('file:open', f),
  revealFile: (f) => ipcRenderer.invoke('file:reveal', f),
  onEvent: (cb) => ipcRenderer.on('download:event', (_e, ev) => cb(ev)),
});
