// VerciFree Electron Main Process
// Studio Window + Transparent Click-Through Desktop Overlay + Full-Screen Lock Screen + Tray + Hotkeys
const {
  app,
  BrowserWindow,
  Tray,
  Menu,
  ipcMain,
  globalShortcut,
  screen,
  powerSaveBlocker,
  shell,
  nativeImage
} = require('electron');
const path = require('path');
const fs = require('fs');
const { spawn } = require('child_process');
const readline = require('readline');
const { LyricsService, getDemoTrack } = require('./lyrics');

const STYLE_LABELS = [
  { id: 'native', label: 'Native Design' },
  { id: 'native-map', label: 'Native Design Map' },
  { id: 'native-money', label: 'Native Design Money' },
  { id: 'native-notif', label: 'Native Design Notifications' },
  { id: 'ship', label: 'Ship' },
  { id: 'fisheye', label: 'Fisheye' },
  { id: 'visual', label: 'Visual' },
  { id: 'fisheye-visual', label: 'Fisheye Visual' },
  { id: 'codestyle', label: 'Codestyle' },
  { id: 'codestyle-visual', label: 'Codestyle Visual' },
  { id: 'branches', label: 'Branches' },
  { id: 'web', label: 'Web' },
  { id: 'constellation', label: 'Constellation' }
];

const DEFAULT_SETTINGS = {
  style: 'native',
  styleVersion: 2,
  pinned: ['native', 'ship', 'visual'],
  scale: 100,
  font: 'segoe',
  matchAlbum: true,
  albumBg: true,
  showBgTitle: true,
  zoomEffect: true,
  editFx: true,
  romanizeHindi: true,
  lyricColor: '#F3D7DE',
  highlightColor: '#FF4D79',
  secondaryColor: '#9898A6',
  overlayEnabled: false,
  keepAwake: true,
  allMedia: false,
  sourcePref: 'mochy', // mochy | spotify | apple | auto
  sourceVersion: 2,
  offset: 0.0,
  autoDemoWhenIdle: true,
  showClockOnLock: true,
  enabledDisplays: [] // empty means primary display
};

// Single instance lock so launching VerciFree.exe twice focuses existing window
const gotLock = app.requestSingleInstanceLock();
if (!gotLock) {
  app.quit();
  process.exit(0);
}

let studioWin = null;
let overlayWins = new Map();
let lockWins = new Map();
let tray = null;
let smtcProc = null;
let powerBlockId = null;
let settings = { ...DEFAULT_SETTINGS };
let settingsFile = '';
let lyricsService = null;
let isQuitting = false;
let lockActive = false;

const demoTrack = getDemoTrack();
let demoPos = 0;
let demoPlaying = true;
let lastDemoTs = Date.now();

let lastMedia = {
  hasMedia: false,
  playing: false,
  title: '',
  artist: '',
  album: '',
  source: '',
  spotifyOpen: false,
  appleOpen: false,
  mochyOpen: false,
  sources: [],
  position: 0,
  duration: 0,
  thumbnail: '',
  thumbKey: '',
  ts: Date.now()
};

let currentTrackKey = '';
let currentLyrics = demoTrack.lyrics;
let lyricsStatus = 'ready'; // ready | loading | notfound
let lastFetchKey = '';

function getIconPath(file) {
  return path.join(__dirname, '..', 'build', file);
}

function getBridgeScriptPath() {
  if (app.isPackaged) {
    const resPath = path.join(process.resourcesPath, 'smtc-bridge.ps1');
    if (fs.existsSync(resPath)) return resPath;
    const unpacked = path.join(process.resourcesPath, 'app.asar.unpacked', 'src', 'smtc-bridge.ps1');
    if (fs.existsSync(unpacked)) return unpacked;
  }
  return path.join(__dirname, 'smtc-bridge.ps1');
}

function loadSettings() {
  settingsFile = path.join(app.getPath('userData'), 'settings.json');
  try {
    if (fs.existsSync(settingsFile)) {
      const saved = JSON.parse(fs.readFileSync(settingsFile, 'utf8'));
      settings = { ...DEFAULT_SETTINGS, ...saved };
      // Ensure valid display list
      if (!Array.isArray(settings.enabledDisplays)) settings.enabledDisplays = [];
      if (!Array.isArray(settings.pinned)) settings.pinned = [...DEFAULT_SETTINGS.pinned];
      // One-time migration: switch older stuck "native-map" default to the combined iOS Native Design mix!
      if ((saved.styleVersion || 0) < 2) {
        if (settings.style === 'native-map') settings.style = 'native';
        settings.styleVersion = 2;
        try { fs.writeFileSync(settingsFile, JSON.stringify(settings, null, 2), 'utf8'); } catch {}
      }
      // One-time migration: lock directly to Mochy as requested by default (can switch anytime in Player Status!)
      if ((saved.sourceVersion || 0) < 2) {
        settings.sourcePref = 'mochy';
        settings.allMedia = false;
        settings.sourceVersion = 2;
        try { fs.writeFileSync(settingsFile, JSON.stringify(settings, null, 2), 'utf8'); } catch {}
      }
    }
  } catch {}
}

function saveSettings(patch = {}) {
  settings = { ...settings, ...patch };
  try {
    fs.writeFileSync(settingsFile, JSON.stringify(settings, null, 2), 'utf8');
  } catch {}

  if (patch.sourcePref !== undefined || patch.allMedia !== undefined) {
    sendSmtcCommand({
      type: 'pref',
      value: settings.allMedia ? 'auto' : (settings.sourcePref || 'mochy')
    });
  }
  if (patch.overlayEnabled !== undefined) {
    syncOverlayWindows();
  }
  if (patch.enabledDisplays !== undefined) {
    syncOverlayWindows();
    if (lockActive) syncLockWindows();
  }
  if (patch.keepAwake !== undefined) {
    updatePowerBlocker();
  }

  broadcast('settings:update', settings);
  updateTrayMenu();
}

function getTargetDisplays() {
  const all = screen.getAllDisplays();
  if (!settings.enabledDisplays || settings.enabledDisplays.length === 0) {
    return [screen.getPrimaryDisplay()];
  }
  const picked = all.filter((d) => settings.enabledDisplays.includes(d.id));
  return picked.length ? picked : [screen.getPrimaryDisplay()];
}

function getDisplaysPayload() {
  const primaryId = screen.getPrimaryDisplay().id;
  return screen.getAllDisplays().map((d, i) => ({
    id: d.id,
    label: d.label || `Display ${i + 1}`,
    primary: d.id === primaryId,
    bounds: d.bounds,
    enabled: settings.enabledDisplays.length === 0
      ? d.id === primaryId
      : settings.enabledDisplays.includes(d.id)
  }));
}

function broadcast(channel, payload) {
  const targets = [];
  if (studioWin && !studioWin.isDestroyed()) targets.push(studioWin);
  for (const w of overlayWins.values()) if (w && !w.isDestroyed()) targets.push(w);
  for (const w of lockWins.values()) if (w && !w.isDestroyed()) targets.push(w);
  for (const w of targets) {
    try { w.webContents.send(channel, payload); } catch {}
  }
}

function buildLiveSnapshot(includeThumbnail = true) {
  const now = Date.now();
  const useDemo = !lastMedia.hasMedia && settings.autoDemoWhenIdle;
  if (useDemo) {
    return {
      mode: 'demo',
      hasMedia: false,
      playing: demoPlaying,
      title: demoTrack.title,
      artist: demoTrack.artist,
      album: demoTrack.album,
      source: 'Demo',
      mochyOpen: lastMedia.mochyOpen,
      spotifyOpen: lastMedia.spotifyOpen,
      appleOpen: lastMedia.appleOpen,
      sources: lastMedia.sources,
      position: demoPos,
      duration: demoTrack.duration,
      thumbnail: includeThumbnail ? '' : undefined,
      lyricsStatus: 'ready',
      lyricsSource: 'Built-in Preview',
      lyricsTiming: 'word-by-word',
      wordSynced: true,
      ts: now
    };
  }
  const snap = {
    mode: lastMedia.hasMedia ? 'live' : 'idle',
    hasMedia: lastMedia.hasMedia,
    playing: lastMedia.playing,
    title: lastMedia.title,
    artist: lastMedia.artist,
    album: lastMedia.album,
    source: lastMedia.source,
    mochyOpen: lastMedia.mochyOpen,
    spotifyOpen: lastMedia.spotifyOpen,
    appleOpen: lastMedia.appleOpen,
    sources: lastMedia.sources,
    position: lastMedia.position,
    duration: lastMedia.duration,
    lyricsStatus,
    lyricsSource: currentLyrics.source || 'none',
    lyricsTiming: currentLyrics.timing || 'none',
    wordSynced: !!currentLyrics.wordSynced,
    ts: lastMedia.ts || now
  };
  if (includeThumbnail) snap.thumbnail = lastMedia.thumbnail;
  return snap;
}

function updatePowerBlocker() {
  const activePlaying = lastMedia.hasMedia && lastMedia.playing;
  const needBlock = settings.keepAwake && (activePlaying || lockActive);
  if (needBlock && powerBlockId === null) {
    try { powerBlockId = powerSaveBlocker.start('prevent-display-sleep'); } catch {}
  } else if (!needBlock && powerBlockId !== null) {
    try { powerSaveBlocker.stop(powerBlockId); } catch {}
    powerBlockId = null;
  }
}

async function fetchFallbackArtwork(artist, title) {
  if (!title) return '';
  try {
    const q = encodeURIComponent(`${artist || ''} ${title}`.trim());
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 4500);
    const res = await fetch(`https://itunes.apple.com/search?term=${q}&entity=song&limit=1`, { signal: ctrl.signal });
    clearTimeout(timer);
    if (!res.ok) return '';
    const json = await res.json();
    const art = json && json.results && json.results[0] && json.results[0].artworkUrl100;
    if (!art) return '';
    const hiRes = String(art).replace('100x100bb', '600x600bb');
    const imgRes = await fetch(hiRes);
    if (!imgRes.ok) return '';
    const buf = Buffer.from(await imgRes.arrayBuffer());
    const ctype = imgRes.headers.get('content-type') || 'image/jpeg';
    return `data:${ctype};base64,${buf.toString('base64')}`;
  } catch {
    return '';
  }
}

async function fetchLyricsForCurrent(forceRefresh = false) {
  if (!lastMedia.hasMedia || !lastMedia.title) {
    currentLyrics = demoTrack.lyrics;
    lyricsStatus = 'ready';
    broadcast('lyrics:update', currentLyrics);
    return;
  }

  const key = `${lastMedia.artist}||${lastMedia.title}||${lastMedia.album}`;
  if (!forceRefresh && key === lastFetchKey && lyricsStatus !== 'notfound') return;
  lastFetchKey = key;
  lyricsStatus = 'loading';
  broadcast('state:update', buildLiveSnapshot(true));

  const [res, fallbackArt] = await Promise.all([
    lyricsService.lookup({
      artist: lastMedia.artist,
      title: lastMedia.title,
      album: lastMedia.album,
      duration: lastMedia.duration,
      forceRefresh
    }),
    (!lastMedia.thumbnail ? fetchFallbackArtwork(lastMedia.artist, lastMedia.title) : Promise.resolve(''))
  ]);

  if (key !== lastFetchKey) return; // Track changed while fetching
  if (fallbackArt && !lastMedia.thumbnail) {
    lastMedia.thumbnail = fallbackArt;
  }
  currentLyrics = res;
  lyricsStatus = res.ok ? 'ready' : 'notfound';
  broadcast('lyrics:update', currentLyrics);
  broadcast('state:update', buildLiveSnapshot(true));
}

function sendSmtcCommand(obj) {
  if (!smtcProc || !smtcProc.stdin || smtcProc.stdin.destroyed) return;
  try {
    smtcProc.stdin.write(JSON.stringify(obj) + '\n');
  } catch {}
}

function startSmtcBridge() {
  const scriptPath = getBridgeScriptPath();
  if (!fs.existsSync(scriptPath)) return;

  const psExe = path.join(process.env.SystemRoot || 'C:\\Windows', 'System32', 'WindowsPowerShell', 'v1.0', 'powershell.exe');
  const exe = fs.existsSync(psExe) ? psExe : 'powershell.exe';

  try {
    smtcProc = spawn(exe, ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', scriptPath], {
      windowsHide: true,
      stdio: ['pipe', 'pipe', 'ignore']
    });
    // Push user's selected player lock immediately after startup
    sendSmtcCommand({ type: 'pref', value: settings.allMedia ? 'auto' : (settings.sourcePref || 'mochy') });

    const rl = readline.createInterface({ input: smtcProc.stdout });
    rl.on('line', (line) => {
      if (!line || !line.trim()) return;
      try {
        const data = JSON.parse(line);
        const prevHasMedia = lastMedia.hasMedia;
        const prevKey = currentTrackKey;

        if (data.thumbnail !== null && data.thumbnail !== undefined) {
          lastMedia.thumbnail = data.thumbnail;
        }
        lastMedia = {
          ...lastMedia,
          hasMedia: !!data.hasMedia,
          playing: !!data.playing,
          title: data.title || '',
          artist: data.artist || '',
          album: data.album || '',
          source: data.source || '',
          mochyOpen: !!data.mochyOpen,
          spotifyOpen: !!data.spotifyOpen,
          appleOpen: !!data.appleOpen,
          sources: Array.isArray(data.sources) ? data.sources : [],
          position: typeof data.position === 'number' ? data.position : 0,
          duration: typeof data.duration === 'number' ? data.duration : 0,
          thumbKey: data.thumbKey || '',
          ts: data.ts || Date.now()
        };

        // When sourcePref is auto and All Media Apps is off, keep only dedicated players (Mochy/Spotify/Apple Music)
        if (!settings.allMedia && settings.sourcePref === 'auto' && lastMedia.hasMedia) {
          const sLow = lastMedia.source.toLowerCase();
          if (sLow !== 'mochy' && sLow !== 'spotify' && sLow !== 'apple music') {
            lastMedia.hasMedia = false;
            lastMedia.playing = false;
          }
        }

        const newKey = lastMedia.hasMedia ? `${lastMedia.source}|${lastMedia.artist}|${lastMedia.title}` : '';
        if (newKey !== prevKey) {
          currentTrackKey = newKey;
          // Auto-reset timing nudge on track change (matches Verci!)
          if (settings.offset !== 0 && prevHasMedia && lastMedia.hasMedia) {
            settings.offset = 0;
            broadcast('settings:update', settings);
          }
          if (!lastMedia.hasMedia) {
            currentLyrics = demoTrack.lyrics;
            lyricsStatus = 'ready';
            lastFetchKey = '';
            broadcast('lyrics:update', currentLyrics);
          } else {
            fetchLyricsForCurrent(false);
          }
          broadcast('state:update', buildLiveSnapshot(true));
          updateTrayMenu();
        } else {
          // NEVER resend base64 album cover on 5x/sec playback ticks!
          broadcast('playback:tick', buildLiveSnapshot(false));
        }
        updatePowerBlocker();
      } catch {}
    });

    smtcProc.on('exit', () => {
      smtcProc = null;
      if (!isQuitting) {
        setTimeout(startSmtcBridge, 2500);
      }
    });
  } catch {}
}

function createStudioWindow() {
  if (studioWin && !studioWin.isDestroyed()) {
    studioWin.show();
    studioWin.focus();
    return;
  }

  studioWin = new BrowserWindow({
    width: 1120,
    height: 740,
    minWidth: 820,
    minHeight: 560,
    frame: false,
    backgroundColor: '#07090F',
    title: 'VerciFree',
    icon: getIconPath('icon.ico'),
    show: false,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      backgroundThrottling: false
    }
  });

  studioWin.loadFile(path.join(__dirname, 'index.html'));
  studioWin.once('ready-to-show', () => studioWin.show());
  studioWin.on('maximize', () => studioWin?.webContents.send('window:state', { maximized: true }));
  studioWin.on('unmaximize', () => studioWin?.webContents.send('window:state', { maximized: false }));
  studioWin.on('close', (e) => {
    if (!isQuitting && settings.overlayEnabled && tray) {
      e.preventDefault();
      studioWin.hide();
    } else if (!isQuitting) {
      isQuitting = true;
      app.quit();
    }
  });
}

function getOverlayBounds(disp) {
  // Spacious floating strip above taskbar — big enough for combined iOS bubbles + stars/branches/web!
  const wa = disp.workArea || disp.bounds;
  const w = Math.min(920, Math.round(wa.width * 0.72));
  const h = Math.min(440, Math.round(wa.height * 0.56));
  const x = wa.x + Math.round((wa.width - w) / 2);
  const y = wa.y + wa.height - h - 14;
  return { x, y, width: w, height: h };
}

function syncOverlayWindows() {
  if (!settings.overlayEnabled || lockActive) {
    for (const w of overlayWins.values()) {
      if (w && !w.isDestroyed()) w.close();
    }
    overlayWins.clear();
    return;
  }

  const targets = getTargetDisplays();
  const targetIds = new Set(targets.map((d) => d.id));

  for (const [id, w] of overlayWins.entries()) {
    if (!targetIds.has(id)) {
      if (w && !w.isDestroyed()) w.close();
      overlayWins.delete(id);
    }
  }

  for (const disp of targets) {
    const bounds = getOverlayBounds(disp);
    if (overlayWins.has(disp.id) && !overlayWins.get(disp.id).isDestroyed()) {
      overlayWins.get(disp.id).setBounds(bounds);
      continue;
    }
    const win = new BrowserWindow({
      x: bounds.x,
      y: bounds.y,
      width: bounds.width,
      height: bounds.height,
      transparent: true,
      frame: false,
      alwaysOnTop: true,
      skipTaskbar: true,
      focusable: false,
      hasShadow: false,
      resizable: false,
      fullscreenable: false,
      backgroundColor: '#00000000',
      webPreferences: {
        preload: path.join(__dirname, 'preload.js'),
        contextIsolation: true,
        nodeIntegration: false,
        backgroundThrottling: false
      }
    });
    // Click-through safely at 'floating' level so Task Manager / Start / Alt+Tab ALWAYS work!
    win.setIgnoreMouseEvents(true, { forward: true });
    win.setAlwaysOnTop(true, 'floating');
    win.loadFile(path.join(__dirname, 'display.html'), { query: { mode: 'overlay' } });
    overlayWins.set(disp.id, win);
  }
}

function syncLockWindows() {
  if (!lockActive) {
    try { globalShortcut.unregister('Escape'); } catch {}
    for (const w of lockWins.values()) {
      if (w && !w.isDestroyed()) w.close();
    }
    lockWins.clear();
    syncOverlayWindows();
    updatePowerBlocker();
    return;
  }

  // Register Escape GLOBALLY while lock screen is active so user can ALWAYS exit even without focus!
  try {
    globalShortcut.register('Escape', () => toggleLockScreen(false));
  } catch {}

  // Hide overlay while full-screen lock lyrics are open
  for (const w of overlayWins.values()) {
    if (w && !w.isDestroyed()) w.close();
  }
  overlayWins.clear();

  const targets = getTargetDisplays();
  for (const disp of targets) {
    if (lockWins.has(disp.id) && !lockWins.get(disp.id).isDestroyed()) continue;
    const isPrimary = disp.id === screen.getPrimaryDisplay().id;
    const win = new BrowserWindow({
      x: disp.bounds.x,
      y: disp.bounds.y,
      width: disp.bounds.width,
      height: disp.bounds.height,
      frame: false,
      fullscreen: true,
      alwaysOnTop: false, // NEVER trap above Task Manager / Alt+Tab / Start Menu!
      backgroundColor: '#000000',
      icon: getIconPath('icon.ico'),
      webPreferences: {
        preload: path.join(__dirname, 'preload.js'),
        contextIsolation: true,
        nodeIntegration: false,
        backgroundThrottling: false
      }
    });
    win.loadFile(path.join(__dirname, 'display.html'), {
      query: { mode: 'lock', primary: isPrimary ? '1' : '0' }
    });
    win.on('closed', () => {
      lockWins.delete(disp.id);
      if (lockWins.size === 0 && lockActive) {
        lockActive = false;
        try { globalShortcut.unregister('Escape'); } catch {}
        syncOverlayWindows();
        updatePowerBlocker();
        updateTrayMenu();
      }
    });
    lockWins.set(disp.id, win);
  }
  updatePowerBlocker();
}

function toggleLockScreen(force) {
  lockActive = typeof force === 'boolean' ? force : !lockActive;
  syncLockWindows();
  if (studioWin && !studioWin.isDestroyed()) {
    try { studioWin.webContents.send('lock:state', { active: lockActive }); } catch {}
  }
  updateTrayMenu();
  return lockActive;
}

function toggleOverlay(force) {
  const next = typeof force === 'boolean' ? force : !settings.overlayEnabled;
  saveSettings({ overlayEnabled: next });
  return next;
}

function updateTrayMenu() {
  if (!tray) return;
  const styleItems = STYLE_LABELS.map((s) => ({
    label: s.label,
    type: 'radio',
    checked: settings.style === s.id,
    click: () => saveSettings({ style: s.id })
  }));

  const nowLabel = lastMedia.hasMedia
    ? `♪ ${lastMedia.title}${lastMedia.artist ? ' — ' + lastMedia.artist : ''}`
    : 'No music playing (Demo ready)';

  const menu = Menu.buildFromTemplate([
    { label: nowLabel, enabled: false },
    { type: 'separator' },
    { label: 'Open VerciFree', click: () => createStudioWindow() },
    {
      label: 'Desktop Overlay (Ctrl+Alt+O)',
      type: 'checkbox',
      checked: !!settings.overlayEnabled,
      click: () => toggleOverlay()
    },
    {
      label: lockActive ? 'Close Lock Screen (Esc)' : 'Lock Screen Lyrics (Ctrl+Alt+L)',
      click: () => toggleLockScreen()
    },
    {
      label: 'Romanize Hindi → English',
      type: 'checkbox',
      checked: settings.romanizeHindi !== false,
      click: () => saveSettings({ romanizeHindi: settings.romanizeHindi === false })
    },
    { type: 'separator' },
    { label: 'Style', submenu: styleItems },
    {
      label: 'Timing Offset',
      submenu: [
        { label: '-1.0 s (Earlier)', click: () => saveSettings({ offset: +(settings.offset - 1).toFixed(2) }) },
        { label: '-0.25 s', click: () => saveSettings({ offset: +(settings.offset - 0.25).toFixed(2) }) },
        { label: `Reset (${settings.offset >= 0 ? '+' : ''}${settings.offset} s)`, click: () => saveSettings({ offset: 0 }) },
        { label: '+0.25 s (Bluetooth)', click: () => saveSettings({ offset: +(settings.offset + 0.25).toFixed(2) }) },
        { label: '+1.0 s (Later)', click: () => saveSettings({ offset: +(settings.offset + 1).toFixed(2) }) }
      ]
    },
    {
      label: 'Open Custom Lyrics Folder',
      click: () => shell.openPath(lyricsService.localDir)
    },
    { type: 'separator' },
    {
      label: 'Quit VerciFree',
      click: () => {
        isQuitting = true;
        app.quit();
      }
    }
  ]);
  tray.setContextMenu(menu);
}

function createTray() {
  const iconFile = fs.existsSync(getIconPath('tray.png')) ? getIconPath('tray.png') : getIconPath('icon.png');
  let icon = nativeImage.createFromPath(iconFile);
  if (!icon.isEmpty()) icon = icon.resize({ width: 16, height: 16 });
  tray = new Tray(icon);
  tray.setToolTip('VerciFree — Synced Lyrics');
  tray.on('double-click', () => createStudioWindow());
  updateTrayMenu();
}

// IPC handlers
ipcMain.handle('app:init', () => ({
  settings,
  state: buildLiveSnapshot(),
  lyrics: lastMedia.hasMedia ? currentLyrics : demoTrack.lyrics,
  displays: getDisplaysPayload(),
  lockActive,
  localLyricsDir: lyricsService.localDir
}));

ipcMain.handle('settings:save', (_, patch) => {
  saveSettings(patch || {});
  return { settings, displays: getDisplaysPayload() };
});

ipcMain.handle('media:control', (_, action) => {
  if (!lastMedia.hasMedia) {
    if (action === 'toggle') demoPlaying = !demoPlaying;
    return { ok: true };
  }
  sendSmtcCommand({ type: 'control', action });
  return { ok: true };
});

ipcMain.handle('lyrics:refresh', async () => {
  await fetchLyricsForCurrent(true);
  return { ok: true, status: lyricsStatus };
});

ipcMain.handle('lyrics:openFolder', () => {
  shell.openPath(lyricsService.localDir);
  return { ok: true };
});

ipcMain.handle('overlay:toggle', (_, force) => ({ enabled: toggleOverlay(force) }));
ipcMain.on('overlay:interactive', (evt, interactive) => {
  const win = BrowserWindow.fromWebContents(evt.sender);
  if (!win || win.isDestroyed()) return;
  try {
    win.setIgnoreMouseEvents(!interactive, { forward: true });
  } catch {}
});
ipcMain.on('studio:open', () => createStudioWindow());
ipcMain.on('style:next', () => {
  const idx = STYLE_LABELS.findIndex((s) => s.id === settings.style);
  const next = STYLE_LABELS[(idx + 1) % STYLE_LABELS.length];
  saveSettings({ style: next.id });
});
ipcMain.handle('lock:toggle', (_, force) => ({ active: toggleLockScreen(force) }));
ipcMain.on('lock:close', () => toggleLockScreen(false));

ipcMain.handle('displays:toggle', (_, { id, enabled }) => {
  const allIds = screen.getAllDisplays().map((d) => d.id);
  let next = settings.enabledDisplays.length ? [...settings.enabledDisplays] : [screen.getPrimaryDisplay().id];
  if (enabled && !next.includes(id)) next.push(id);
  if (!enabled) next = next.filter((x) => x !== id);
  next = next.filter((x) => allIds.includes(x));
  if (next.length === 0) next = [screen.getPrimaryDisplay().id];
  saveSettings({ enabledDisplays: next });
  return getDisplaysPayload();
});

ipcMain.on('window:action', (_, action) => {
  if (!studioWin || studioWin.isDestroyed()) return;
  if (action === 'minimize') studioWin.minimize();
  else if (action === 'maximize') {
    if (studioWin.isMaximized()) studioWin.unmaximize();
    else studioWin.maximize();
  } else if (action === 'close') {
    studioWin.hide();
  } else if (action === 'quit') {
    isQuitting = true;
    app.quit();
  }
});

ipcMain.on('demo:seek', (_, pos) => {
  demoPos = Math.max(0, Math.min(demoTrack.duration, Number(pos) || 0));
  lastDemoTs = Date.now();
  broadcast('playback:tick', buildLiveSnapshot(false));
});

ipcMain.on('demo:togglePlay', () => {
  demoPlaying = !demoPlaying;
  lastDemoTs = Date.now();
  broadcast('playback:tick', buildLiveSnapshot(false));
});

// Demo track clock loop
setInterval(() => {
  const now = Date.now();
  const dt = Math.min(0.25, (now - lastDemoTs) / 1000);
  lastDemoTs = now;
  if (demoPlaying && !lastMedia.hasMedia && settings.autoDemoWhenIdle) {
    demoPos += dt;
    if (demoPos >= demoTrack.duration) demoPos = 0;
    broadcast('playback:tick', buildLiveSnapshot(false));
  }
}, 250);

app.on('second-instance', () => {
  createStudioWindow();
});

app.whenReady().then(() => {
  loadSettings();
  lyricsService = new LyricsService(app.getPath('userData'));
  createTray();
  createStudioWindow();
  startSmtcBridge();
  if (settings.overlayEnabled) syncOverlayWindows();

  try {
    globalShortcut.register('CommandOrControl+Alt+L', () => toggleLockScreen());
    globalShortcut.register('CommandOrControl+Alt+O', () => toggleOverlay());
    globalShortcut.register('CommandOrControl+Alt+Q', () => {
      isQuitting = true;
      app.quit();
    });
  } catch {}

  screen.on('display-added', () => {
    broadcast('settings:update', settings);
    syncOverlayWindows();
  });
  screen.on('display-removed', () => {
    broadcast('settings:update', settings);
    syncOverlayWindows();
  });
});

app.on('before-quit', () => {
  isQuitting = true;
  globalShortcut.unregisterAll();
  if (smtcProc) {
    sendSmtcCommand({ type: 'quit' });
    try { smtcProc.kill(); } catch {}
    smtcProc = null;
  }
  if (powerBlockId !== null) {
    try { powerSaveBlocker.stop(powerBlockId); } catch {}
  }
});

app.on('window-all-closed', (e) => {
  if (!isQuitting) e.preventDefault();
});
