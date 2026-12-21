const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('verci', {
  getInit: () => ipcRenderer.invoke('app:init'),
  saveSettings: (patch) => ipcRenderer.invoke('settings:save', patch),
  mediaControl: (action) => ipcRenderer.invoke('media:control', action),
  refreshLyrics: () => ipcRenderer.invoke('lyrics:refresh'),
  openLyricsFolder: () => ipcRenderer.invoke('lyrics:openFolder'),
  toggleOverlay: (force) => ipcRenderer.invoke('overlay:toggle', force),
  setOverlayInteractive: (interactive) => ipcRenderer.send('overlay:interactive', !!interactive),
  openStudio: () => ipcRenderer.send('studio:open'),
  nextStyle: () => ipcRenderer.send('style:next'),
  toggleLockScreen: (force) => ipcRenderer.invoke('lock:toggle', force),
  closeLockScreen: () => ipcRenderer.send('lock:close'),
  windowAction: (action) => ipcRenderer.send('window:action', action),
  seekDemo: (pos) => ipcRenderer.send('demo:seek', pos),
  toggleDemoPlay: () => ipcRenderer.send('demo:togglePlay'),
  setDisplayEnabled: (id, enabled) => ipcRenderer.invoke('displays:toggle', { id, enabled }),
  onState: (cb) => {
    const fn = (_, data) => cb(data);
    ipcRenderer.on('state:update', fn);
    return () => ipcRenderer.removeListener('state:update', fn);
  },
  onTick: (cb) => {
    const fn = (_, data) => cb(data);
    ipcRenderer.on('playback:tick', fn);
    return () => ipcRenderer.removeListener('playback:tick', fn);
  },
  onSettings: (cb) => {
    const fn = (_, data) => cb(data);
    ipcRenderer.on('settings:update', fn);
    return () => ipcRenderer.removeListener('settings:update', fn);
  },
  onLyrics: (cb) => {
    const fn = (_, data) => cb(data);
    ipcRenderer.on('lyrics:update', fn);
    return () => ipcRenderer.removeListener('lyrics:update', fn);
  },
  onWindowState: (cb) => {
    const fn = (_, data) => cb(data);
    ipcRenderer.on('window:state', fn);
    return () => ipcRenderer.removeListener('window:state', fn);
  },
  onLockState: (cb) => {
    const fn = (_, data) => cb(data);
    ipcRenderer.on('lock:state', fn);
    return () => ipcRenderer.removeListener('lock:state', fn);
  }
});
