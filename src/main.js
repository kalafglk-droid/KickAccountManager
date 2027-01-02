'use strict';

const {
  app, BrowserWindow, WebContentsView, session, ipcMain, Tray, Menu, nativeImage,
  Notification, powerSaveBlocker
} = require('electron');
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');
const points = require('./points');
const { createTunnel } = require('./tunnel');
const { autoUpdater } = require('electron-updater');

const APP_VERSION = app.getVersion();
const HOME_URL = 'https://kick.com/';
// Every page always sees this viewport. Resizing a card only scales the picture, so Kick never
// re-lays out (and never restarts its player) when an account is enlarged.
const PAGE = { width: 1280, height: 720 };
const QUALITIES = ['', '160', '360', '480', '720', '1080'];

// Move Electron app/session/cache/temp data off the system drive before Chromium starts.
// This matters because Electron's sessionData defaults to userData (normally under C:\\Users\\...\\AppData).
function configureStoragePaths() {
  if (process.platform !== 'win32') return { root: app.getPath('userData'), legacy: '', migrated: false };

  const legacyUserData = app.getPath('userData');
  const preferredRoot = process.env.KICK_MANAGER_DATA_ROOT || 'D:\\KickAccountManagerData';
  const root = path.resolve(preferredRoot);
  const driveRoot = path.parse(root).root;
  if (!fs.existsSync(driveRoot)) {
    throw new Error(`قرص التخزين ${driveRoot} غير متاح. تأكد من وجوده أو عيّن KICK_MANAGER_DATA_ROOT.`);
  }

  const userDataDir = path.join(root, 'UserData');
  const sessionDataDir = path.join(root, 'SessionData');
  const tempDir = path.join(root, 'Temp');
  const logsDir = path.join(root, 'Logs');
  for (const directory of [root, userDataDir, sessionDataDir, tempDir, logsDir]) {
    fs.mkdirSync(directory, { recursive: true });
  }

  // Copy settings and old Electron partitions once; never delete the old C: copy.
  const oldSettings = path.join(legacyUserData, 'settings.json');
  const newSettings = path.join(userDataDir, 'settings.json');
  if (fs.existsSync(oldSettings) && !fs.existsSync(newSettings)) {
    try { fs.copyFileSync(oldSettings, newSettings); }
    catch (error) { console.warn('Could not migrate old settings:', error.message); }
  }

  const oldPartitions = path.join(legacyUserData, 'Partitions');
  const newPartitions = path.join(sessionDataDir, 'Partitions');
  if (fs.existsSync(oldPartitions) && !fs.existsSync(newPartitions)) {
    try { fs.cpSync(oldPartitions, newPartitions, { recursive: true, errorOnExist: false }); }
    catch (error) { console.warn('Could not migrate old embedded sessions:', error.message); }
  }

  // These overrides must happen before app.whenReady() so Chromium uses D: from startup.
  app.setPath('userData', userDataDir);
  app.setPath('sessionData', sessionDataDir);
  app.setPath('temp', tempDir);
  try { app.setAppLogsPath(logsDir); }
  catch (error) { console.warn('Could not set app log path:', error.message); }

  console.log(`Kick Account Manager storage root: ${root}`);
  return { root, legacy: legacyUserData, migrated: fs.existsSync(newSettings) };
}

const STORAGE_INFO = configureStoragePaths();

// Keep streams running while hidden, minimised or in the tray.
app.commandLine.appendSwitch('disable-renderer-backgrounding');
app.commandLine.appendSwitch('disable-background-timer-throttling');
app.commandLine.appendSwitch('disable-backgrounding-occluded-windows');
app.commandLine.appendSwitch('disable-features', 'CalculateNativeWinOcclusion');
app.commandLine.appendSwitch('autoplay-policy', 'no-user-gesture-required');

let win = null;
let tray = null;
let quitting = false;
let settings = null;
let saveTimer = null;
let schedulerBusy = false;
let update = { state: 'idle' };

const views = new Map();    // key -> { view, accountId, tabId }
const statuses = new Map(); // key -> status string
const health = new Map();   // key -> { time, stalls, reloads: [] }
const since = new Map();    // key -> when the page was last loaded

/* ---------- settings ---------- */
const settingsFile = () => path.join(app.getPath('userData'), 'settings.json');
const viewKey = (a, t) => `${encodeURIComponent(a)}::${encodeURIComponent(t)}`;
const newId = prefix => `${prefix}-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`;
// Unchanged from 0.5.x so that existing logins survive the upgrade.
const partitionFor = id => `persist:kick-account-${crypto.createHash('sha256').update(String(id)).digest('hex').slice(0, 20)}`;

function channelOf(url) {
  try {
    const u = new URL(url);
    if (!/^(www\.)?kick\.com$/i.test(u.hostname)) return '';
    const first = (u.pathname.split('/').filter(Boolean)[0] || '').toLowerCase();
    const reserved = ['browse', 'following', 'categories', 'category', 'search', 'settings', 'dashboard', 'login', 'signup'];
    return reserved.includes(first) ? '' : first;
  } catch { return ''; }
}
// User input: a channel name or a kick.com link.
function kickUrl(input) {
  const raw = String(input || '').trim().replace(/^@/, '');
  if (!raw) return HOME_URL;
  if (/^[A-Za-z0-9_-]{2,40}$/.test(raw)) return HOME_URL + raw.toLowerCase();
  let u;
  try { u = new URL(/^https?:\/\//i.test(raw) ? raw : `https://${raw}`); } catch { u = null; }
  if (!u || !/^(www\.)?kick\.com$/i.test(u.hostname)) throw new Error('bad-url');
  u.protocol = 'https:';
  return u.toString();
}

function normalizeSchedule(s = {}) {
  const n = Number(s.intervalMinutes);
  return {
    enabled: Boolean(s.enabled),
    message: String(s.message || '!claim').trim().slice(0, 400),
    intervalMinutes: Number.isFinite(n) && n > 0 ? Math.max(5, Math.min(1440, Math.round(n))) : 60,
    channel: String(s.channel || ''),
    nextRunAt: Number(s.nextRunAt) || null,
    lastRunAt: Number(s.lastRunAt) || null,
    lastResult: String(s.lastResult || '')
  };
}
function normalizeSettings(input = {}) {
  const accounts = (Array.isArray(input.accounts) ? input.accounts : []).map((a, i) => ({
    id: String(a.id || a.profileDirectory || `account-${i + 1}`),
    label: String(a.label || `الحساب ${i + 1}`),
    profileDirectory: String(a.profileDirectory || ''),
    enabled: a.enabled !== false,
    muted: Boolean(a.muted),
    hidden: Boolean(a.hidden),
    loggedOut: Boolean(a.loggedOut),
    vpnUntil: Number(a.vpnUntil) || 0,
    vpnKeep: Boolean(a.vpnKeep),       // stays on until the user switches it off
    vpnRefused: Boolean(a.vpnRefused), // switched off by hand: points do not turn it back on
    tabs: (Array.isArray(a.tabs) && a.tabs.length ? a.tabs : [{ id: 'kick-home', label: 'Kick', url: HOME_URL }]).map((t, j) => {
      const url = String(t.url || HOME_URL);
      const schedule = normalizeSchedule(t.schedule);
      if (!schedule.channel) schedule.channel = channelOf(url);
      // Automatic names follow the channel; only a name the user typed stays.
      const custom = t.custom ?? !['', 'kick', 'kick.com', 'www.kick.com', channelOf(url)].includes(String(t.label || '').toLowerCase());
      return { id: String(t.id || `tab-${j + 1}`), label: custom ? String(t.label) : channelOf(url) || 'Kick', custom: Boolean(custom), url, schedule };
    })
  }));
  return {
    version: APP_VERSION,
    accounts,
    emptied: Boolean(input.emptied) && !accounts.length,
    language: input.language === 'en' ? 'en' : 'ar',
    theme: input.theme === 'light' ? 'light' : 'dark',
    minimizeToTray: input.minimizeToTray !== false,
    startWithWindows: Boolean(input.startWithWindows),
    schedulesEnabled: input.schedulesEnabled !== false,
    autoRepair: input.autoRepair !== false,
    quality: QUALITIES.includes(input.quality) ? input.quality : '',
    ui: { route: 'dashboard', big: null, solo: {}, ...input.ui },
    points: { ...input.points },
    stats: { ...input.stats },   // day -> "account|channel" -> { earned, seconds }
    parked: { ...input.parked }, // schedules of tabs that were closed when a stream ended
    onlyLive: input.onlyLive !== false,
    blockAds: input.blockAds === true,
    autoVpn: input.autoVpn !== false,
    hideChat: Boolean(input.hideChat),
    pointsVersion: Number(input.pointsVersion) || 0,
    watch: (Array.isArray(input.watch) ? input.watch : []).map(w => ({
      channel: String(w.channel), autoOpen: w.autoOpen !== false, live: typeof w.live === 'boolean' ? w.live : null
    })),
    templates: (Array.isArray(input.templates) ? input.templates : ['!claim']).slice(0, 30),
    logs: (Array.isArray(input.logs) ? input.logs : []).slice(-300),
    lastSchedulerAttemptAt: Number(input.lastSchedulerAttemptAt) || 0
  };
}
// A settings file is usable only if it parses and holds an account list.
function parseSettings(file) {
  try {
    const data = JSON.parse(fs.readFileSync(file, 'utf8'));
    return Array.isArray(data?.accounts) ? data : null;
  } catch { return null; }
}
const backupDir = () => path.join(app.getPath('userData'), 'backups');
function backupFiles() {
  try { return fs.readdirSync(backupDir()).filter(f => /^settings-.*\.json$/.test(f)).sort().reverse().map(f => path.join(backupDir(), f)); }
  catch { return []; }
}
let recoveredFrom = '';
function readSettings() {
  const file = settingsFile();
  let data = parseSettings(file);
  if (data) {
    const old = `${file}.before-0.6`;
    if (data.version !== APP_VERSION && !fs.existsSync(old)) try { fs.copyFileSync(file, old); } catch {}
  } else if (fs.existsSync(file)) {
    try { fs.copyFileSync(file, `${file}.damaged-${Date.now()}`); } catch {}
  }
  // Missing accounts that the user did not remove means the file was lost: take the newest copy that has them.
  if (!data?.accounts.length && !data?.emptied) {
    const copies = [`${file}.bak`, ...backupFiles(), `${file}.before-0.6`];
    if (STORAGE_INFO.legacy) copies.push(path.join(STORAGE_INFO.legacy, 'settings.json'));
    for (const copy of copies) {
      const found = parseSettings(copy);
      if (found?.accounts.length) { data = found; recoveredFrom = path.basename(copy); break; }
    }
  }
  return normalizeSettings(data || {});
}
// Written to disk before it replaces the old file, so a power cut cannot leave it empty.
function durableWrite(file, text) {
  const fd = fs.openSync(`${file}.tmp`, 'w');
  try { fs.writeFileSync(fd, text, 'utf8'); fs.fsyncSync(fd); } finally { fs.closeSync(fd); }
  fs.renameSync(`${file}.tmp`, file);
}
function writeNow() {
  clearTimeout(saveTimer);
  if (!settings) return;
  try {
    const file = settingsFile();
    fs.mkdirSync(backupDir(), { recursive: true });
    const text = JSON.stringify(settings, null, 2);
    const previous = parseSettings(file);
    if (previous?.accounts.length) durableWrite(`${file}.bak`, JSON.stringify(previous, null, 2));
    durableWrite(file, text);
    if (settings.accounts.length) {
      const day = path.join(backupDir(), `settings-${new Date().toISOString().slice(0, 10)}.json`);
      if (!fs.existsSync(day) || Date.now() - fs.statSync(day).mtimeMs > 3600000) durableWrite(day, text);
      for (const extra of backupFiles().slice(7)) fs.rmSync(extra, { force: true });
    }
  } catch (error) { console.error('settings save failed:', error.message); }
}
function persist() { clearTimeout(saveTimer); saveTimer = setTimeout(writeNow, 200); }

/* ---------- renderer messaging ---------- */
function send(channel, payload) {
  if (win && !win.isDestroyed()) win.webContents.send(channel, payload);
}
const snapshot = () => ({
  settings, version: APP_VERSION, update, installWanted, vpn: [...proxied],
  credit: Object.fromEntries([...credit].map(([k, c]) => [k, { state: c.state, minutes: c.minutes }])),
  statuses: Object.fromEntries(statuses), since: Object.fromEntries(since), packaged: app.isPackaged
});
const pushState = () => send('state', snapshot());
function log(level, message) {
  settings.logs.push({ time: Date.now(), level, message: String(message).slice(0, 500) });
  settings.logs = settings.logs.slice(-300);
  persist();
  pushState();
}
function fail(message) {
  log('error', message);
  if (Notification.isSupported()) new Notification({ title: 'Kick Account Manager', body: String(message).slice(0, 220), silent: true }).show();
}
function setStatus(key, status) {
  if (statuses.get(key) === status) return;
  statuses.set(key, status);
  send('status', { key, status });
}

/* ---------- accounts and tabs ---------- */
const findAccount = id => settings.accounts.find(a => a.id === String(id));
function findTab(accountId, tabId) {
  const account = findAccount(accountId);
  const tab = account?.tabs.find(t => t.id === String(tabId));
  if (!account || !tab) throw new Error('not-found');
  return { account, tab };
}

function createView(account, tab) {
  const key = viewKey(account.id, tab.id);
  if (views.has(key)) return;
  watchTraffic(account.id);
  const view = new WebContentsView({
    webPreferences: {
      partition: partitionFor(account.id),
      contextIsolation: true, nodeIntegration: false, sandbox: true,
      preload: path.join(__dirname, 'view-preload.js'),
      backgroundThrottling: false, spellcheck: false
    }
  });
  const wc = view.webContents;
  view.setVisible(false);
  view.setBounds({ x: 0, y: 0, ...PAGE }); // hidden pages still get a real viewport
  views.set(key, { view, accountId: account.id, tabId: tab.id });
  win.contentView.addChildView(view);
  wc.setAudioMuted(account.muted);

  wc.setWindowOpenHandler(({ url }) => {
    if (/^https?:/i.test(url)) wc.loadURL(url).catch(() => {});
    return { action: 'deny' };
  });
  const remember = url => {
    const current = settings.accounts.find(a => a.id === account.id)?.tabs.find(t => t.id === tab.id);
    // Only Kick pages are remembered, so sign-in redirects (with tokens) are never stored.
    if (!current || !/^https:\/\/(www\.)?kick\.com\/[^?#]*$/i.test(url) || current.url === url) return;
    current.url = url;
    if (!current.custom) current.label = channelOf(url) || 'Kick';
    persist();
    pushState();
  };
  const restartTimer = () => { since.set(key, Date.now()); pushState(); };
  wc.on('did-navigate', (_e, url, code) => { countVisit(key, account.id, url, code); remember(url); restartTimer(); fitPage(views.get(key)); });
  wc.on('dom-ready', () => {
    fitPage(views.get(key));
    askFailures.delete(key);
    theaters.delete(wc); // a new document has no inserted style
    theater(wc);
    const h = health.get(key);
    if (h) Object.assign(h, { at: 0, lag: 0, late: 0 });
  });
  wc.on('did-navigate-in-page', (_e, url, isMainFrame) => {
    if (!isMainFrame) return;
    const before = channelOf(findAccount(account.id)?.tabs.find(t => t.id === tab.id)?.url);
    remember(url);
    theater(wc);
    if (channelOf(url) !== before) restartTimer();
  });
  wc.on('did-start-loading', () => setStatus(key, 'loading'));
  wc.on('did-stop-loading', () => { if (statuses.get(key) === 'loading') setStatus(key, 'ready'); });
  wc.on('did-fail-load', (_e, code, description, _url, isMainFrame) => {
    if (!isMainFrame || code === -3) return;
    setStatus(key, 'error');
    log('error', `${account.label} / ${tab.label}: ${description} (${code})`);
  });
  wc.on('render-process-gone', () => {
    setStatus(key, 'error');
    fail(`${account.label} / ${tab.label}: توقف محرك الصفحة.`);
    if (!quitting) repair(key, account, tab);
  });
  wc.loadURL(tab.url).catch(() => {});
}
function closeView(key) {
  const record = views.get(key);
  if (!record) return;
  views.delete(key);
  statuses.delete(key);
  health.delete(key);
  since.delete(key);
  askFailures.delete(key);
  try { win.contentView.removeChildView(record.view); } catch {}
  try { record.view.webContents.close(); } catch {}
}
let routesReady = false;
function syncViews() {
  if (!routesReady) return; // pages must not load before their route is set
  const wanted = new Set();
  for (const account of settings.accounts.filter(a => a.enabled)) {
    for (const tab of account.tabs) {
      wanted.add(viewKey(account.id, tab.id));
      createView(account, tab);
    }
  }
  for (const key of [...views.keys()]) if (!wanted.has(key)) closeView(key);
}
function fitPage(record) {
  if (!record || record.view.webContents.isDestroyed()) return;
  const wc = record.view.webContents;
  wc.setZoomFactor(1);
  wc.enableDeviceEmulation({
    screenPosition: 'desktop', screenSize: PAGE, viewSize: PAGE, viewPosition: { x: 0, y: 0 },
    deviceScaleFactor: 0, scale: record.scale || 1
  });
}
// panes: the rectangles measured by the dashboard. Everything else is hidden, never destroyed.
function applyLayout(panes) {
  const byKey = new Map((panes || []).map(p => [p.key, p]));
  for (const [key, record] of views) {
    const { view } = record;
    const p = byKey.get(key);
    if (!p || p.width < 60 || p.height < 50) { view.setVisible(false); continue; }
    const scale = Math.min(p.width / PAGE.width, p.height / PAGE.height);
    const width = Math.floor(PAGE.width * scale), height = Math.floor(PAGE.height * scale);
    view.setBounds({ x: Math.round(p.x + (p.width - width) / 2), y: Math.round(p.y + (p.height - height) / 2), width, height });
    if (record.scale !== scale) { record.scale = scale; fitPage(record); }
    view.setVisible(true);
  }
}

/* ---------- hidden chat ---------- */
// The video is laid over the whole page. The chat stays in the page underneath, so scheduled
// messages and the points figure keep working.
const THEATER = 'video{position:fixed!important;inset:0!important;width:100vw!important;height:100vh!important;max-width:none!important;max-height:none!important;object-fit:contain!important;background:#000!important;z-index:2147483647!important}html,body{overflow:hidden!important}';
const theaters = new WeakMap(); // webContents -> inserted style key (or the insert still running)
async function theater(wc) {
  if (wc.isDestroyed()) return;
  const wanted = settings.hideChat && Boolean(channelOf(wc.getURL()));
  const old = theaters.get(wc);
  if (wanted === Boolean(old)) return;
  if (wanted) return theaters.set(wc, wc.insertCSS(THEATER).catch(() => null));
  theaters.delete(wc);
  const key = await old;
  if (key && !wc.isDestroyed()) await wc.removeInsertedCSS(key).catch(() => {});
}

/* ---------- catching up with the live edge ---------- */
// lag: seconds the video has fallen behind the clock since the page loaded.
async function catchUp(wc, h, account, tab) {
  h.late = h.lag > 30 ? (h.late || 0) + 1 : 0;
  // Two samples in a row: one odd reading must not reload a healthy page.
  if (!settings.autoRepair || h.late < 2) return;
  h.catchups = (h.catchups || []).filter(t => Date.now() - t < 3600000);
  if (h.catchups.length >= 4) return;
  h.catchups.push(Date.now());
  h.lag = 0;
  h.late = 0;
  h.at = 0;
  log('info', `${account.label} / ${tab.label}: البث تأخر عن المباشر، أرجعته.`);
  // Jump forward if the later part is already downloaded, otherwise load the page again.
  let jumped = false;
  try {
    jumped = await wc.executeJavaScript(`(() => { const v = document.querySelector('video');
      const end = v?.buffered.length ? v.buffered.end(v.buffered.length - 1) : 0;
      if (end - (v?.currentTime || 0) < 20) return false; v.currentTime = end - 3; return true; })()`, true);
  } catch {}
  if (!jumped) wc.reload();
}

/* ---------- stream watchdog ---------- */
function repair(key, account, tab) {
  if (!settings.autoRepair) return;
  const h = health.get(key) || { stalls: 0, reloads: [] };
  health.set(key, h);
  h.reloads = h.reloads.filter(t => Date.now() - t < 3600000);
  if (h.reloads.length >= 3) {
    if (!h.notified) fail(`${account.label} / ${tab.label}: فشل إصلاح البث بعد 3 محاولات.`);
    h.notified = true;
    return;
  }
  h.reloads.push(Date.now());
  h.stalls = 0;
  log('info', `${account.label} / ${tab.label}: إعادة تحميل التبويب المتعطل.`);
  setTimeout(() => views.get(key)?.view.webContents.reload(), 3000);
}
async function watchStreams() {
  for (const [key, { view, accountId, tabId }] of views) {
    const wc = view.webContents;
    if (wc.isDestroyed() || wc.isLoading() || wc.isCrashed()) continue;
    let account, tab;
    try { ({ account, tab } = findTab(accountId, tabId)); } catch { continue; }
    if (!channelOf(wc.getURL())) continue;
    if (statuses.get(key) === 'error') { repair(key, account, tab); continue; }
    if (await check404(wc, account)) { setStatus(key, 'error404'); continue; }
    await checkLogin(key, wc, account);
    await readPoints(key, wc, account);
    let video;
    try {
      video = await wc.executeJavaScript(`(() => {
        const v = document.querySelector('video');
        if (!v) return null;
        if (v.paused && ${settings.autoRepair}) v.play().catch(() => {});
        return { time: v.currentTime, frames: v.getVideoPlaybackQuality().totalVideoFrames, paused: v.paused, ended: v.ended };
      })()`, true);
    } catch { continue; }
    const h = health.get(key) || { stalls: 0, reloads: [] };
    health.set(key, h);
    if (!video || video.ended) { h.stalls = 0; h.at = 0; h.lag = 0; setStatus(key, 'ready'); continue; }
    // Frames are only compared on screen: Chromium may skip decoding video in hidden views.
    const onScreen = view.getVisible() && win.isVisible() && !win.isMinimized();
    const moving = video.time !== h.time && !(onScreen && video.frames && video.frames === h.frames);
    // Watch time counts only while the video really advances.
    const now = Date.now();
    if (h.at) {
      const advanced = video.time - h.time;
      // A video clock that went backwards is a new source, not a delay.
      // A long gap between samples (sleep, loading) says nothing about the stream.
      h.lag = advanced < 0 || now - h.at > 45000 ? 0 : Math.max(0, (h.lag || 0) + (now - h.at) / 1000 - advanced);
    }
    if (moving && h.at) {
      const day = today(`${account.id}|${channelOf(wc.getURL())}`);
      const seconds = Math.min(30, Math.round((now - h.at) / 1000));
      const part = account.hidden ? 'hiddenSeconds' : 'shownSeconds';
      day.seconds += seconds;
      creditOf(`${account.id}|${channelOf(wc.getURL())}`).idle += seconds;
      judge(account, channelOf(wc.getURL()));
      day[part] = (day[part] || 0) + seconds;
      persist();
    }
    h.at = now;
    h.time = video.time;
    h.frames = video.frames;
    if (moving) { h.stalls = 0; h.notified = false; setStatus(key, 'live'); await catchUp(wc, h, account, tab); continue; }
    h.stalls += 1;
    if (h.stalls >= 3) {
      setStatus(key, 'stalled');
      if (!video.paused) repair(key, account, tab);
    }
  }
}

/* ---------- sign-in watch ---------- */
// A signed-out Kick page shows "Log In" / "Sign Up" buttons in its header.
const LOGIN_PROBE = `(() => {
  const shown = [...document.querySelectorAll('button, a')].filter(el => el.getBoundingClientRect().width > 0);
  if (shown.length < 3) return null;
  return shown.some(el => el.getBoundingClientRect().top < 90 && /^(log ?in|sign ?up|تسجيل الدخول)$/i.test(el.textContent.trim()));
})()`;
const signedOutSeen = new Map(); // key -> consecutive signed-out answers
async function checkLogin(key, wc, account) {
  let out;
  try { out = await wc.executeJavaScript(LOGIN_PROBE, true); } catch { return; }
  if (out === null) return;
  const count = out ? (signedOutSeen.get(key) || 0) + 1 : 0;
  signedOutSeen.set(key, count);
  // Two answers in a row: a half-loaded page must not raise an alarm. Tabs share one session,
  // so the account is judged on all of them, not on whichever was checked last.
  const answers = account.tabs.map(t => signedOutSeen.get(viewKey(account.id, t.id)) || 0);
  out = answers.some(n => n >= 2);
  if ((!out && answers.some(n => n > 0)) || account.loggedOut === out) return;
  account.loggedOut = out;
  persist();
  if (!out) return log('info', `${account.label} رجع مسجل الدخول.`);
  log('error', `${account.label} مو مسجل الدخول.`);
  if (Notification.isSupported()) new Notification({ title: 'Kick Account Manager', body: `${account.label} طلع من تسجيل الدخول` }).show();
}

/* ---------- channel points ---------- */
const dayKey = (time = Date.now()) => new Date(time - new Date(time).getTimezoneOffset() * 60000).toISOString().slice(0, 10);
function today(key) {
  const day = dayKey();
  if (!settings.stats[day]) {
    settings.stats[day] = {};
    for (const old of Object.keys(settings.stats)) if (old < dayKey(Date.now() - 62 * 86400000)) delete settings.stats[old];
  }
  return (settings.stats[day][key] ||= { earned: 0, seconds: 0 });
}
const credit = new Map(); // "account|channel" -> { idle, rose, readAt, state }, since the app started
const creditOf = key => credit.get(key) || credit.set(key, { idle: 0, rose: false, readAt: 0, state: '' }).get(key);
function judge(account, channel) {
  const key = `${account.id}|${channel}`;
  const c = creditOf(key);
  const state = points.verdict({ idle: c.idle, rose: c.rose, fresh: Date.now() - c.readAt < 180000 }, Number(process.env.KAM_IDLE_SECONDS) || 900);
  const minutes = Math.floor(c.idle / 60);
  if (state === c.state && minutes === c.minutes) return;
  if (state === 'no' && c.state !== 'no') log('error', `${account.label} / ${channel}: البث يشتغل من ${minutes} دقيقة والنقاط ما زادت.`);
  if (state === 'yes' && c.state === 'no') log('info', `${account.label} / ${channel}: النقاط رجعت تزيد.`);
  const was = c.state;
  Object.assign(c, { state, minutes });
  if (state === 'no' && was !== 'no') notCounting(account, channel).catch(e => fail(e.message));
  // Points rise through the tunnel: this account needs it, so it stays.
  if (state === 'yes' && proxied.has(account.id) && !account.vpnKeep) { account.vpnKeep = true; persist(); }
  pushState();
}
// Not counting: try the tunnel once (some networks cut the connection that counts watching), then say so.
async function notCounting(account, channel) {
  if (!proxied.has(account.id) && settings.autoVpn && !account.vpnRefused) {
    log('info', `${account.label}: ما يحسب، أجرب الـ VPN.`);
    await useVpn(account.id);
    if (proxied.has(account.id)) return;
  }
  const text = `${account.label} / ${channel}: النقاط ما تزيد${proxied.has(account.id) ? ' حتى مع الـ VPN' : ''}`;
  if (Notification.isSupported()) new Notification({ title: 'Kick Account Manager', body: text }).show();
}
// One reading for one account on one channel, from whichever source produced it.
function takePoints(account, channel, reading) {
  const key = `${account.id}|${channel}`;
  const before = settings.points[key];
  const { entry, gain, mixed } = points.apply(before, reading, account.hidden);
  if (gain > 0) { // spending points is not subtracted
    const day = today(key);
    day.earned += gain;
    // Gains that span a hide/show switch are left out of the comparison.
    if (!mixed && account.hidden) day.hiddenEarned = (day.hiddenEarned || 0) + gain;
    if (!mixed && !account.hidden) day.shownEarned = (day.shownEarned || 0) + gain;
  }
  settings.points[key] = entry;
  persist();
  if (reading.exact != null) {
    const c = creditOf(key);
    c.readAt = Date.now();
    if (gain > 0) Object.assign(c, { idle: 0, rose: true });
    judge(account, channel);
  }
  if (entry.value !== before?.value || entry.near !== before?.near) pushState();
}
const askFailures = new Map(); // view key -> refused requests since its last load
async function readPoints(key, wc, account) {
  const channel = channelOf(wc.getURL());
  if (!channel) return;
  let exact = null;
  const failed = askFailures.get(key) || { count: 0, at: 0 };
  if (failed.count < 3 || Date.now() - failed.at > 300000) {
    try { exact = await wc.executeJavaScript(points.ASK(channel), true); } catch {}
    askFailures.set(key, exact == null ? { count: failed.count + 1, at: Date.now() } : { count: 0, at: 0 });
  }
  if (exact != null) return takePoints(account, channel, { exact });
  let seen;
  try { seen = await wc.executeJavaScript(points.PROBE, true); } catch { return; }
  if (!seen) return;
  const full = seen.numbers?.find(n => points.agrees(n, seen.text));
  takePoints(account, channel, full != null ? { exact: full } : { text: seen.text });
}

/* ---------- built-in tunnel ---------- */
// Only an account whose pages fail to connect goes through the tunnel; the others stay direct.
const proxied = new Set(); // account ids
const failures = new Map(); // account id -> times of recent connection failures
const DROPPED = /^net::ERR_(CONNECTION_(CLOSED|RESET|TIMED_OUT|REFUSED)|EMPTY_RESPONSE|TIMED_OUT|SSL_PROTOCOL_ERROR)$/;
let tunnel = null;
let restarts = [];
function getTunnel() {
  // KAM_TUNNEL: a stand-in script for tests.
  const fake = !app.isPackaged && process.env.KAM_TUNNEL;
  return tunnel ||= createTunnel({
    command: fake ? process.execPath : path.join(app.isPackaged ? process.resourcesPath : path.join(__dirname, '..'), app.isPackaged ? 'tunnel' : 'bin', 'usque.exe'),
    args: fake ? [fake] : [],
    env: fake ? { ...process.env, ELECTRON_RUN_AS_NODE: '1' } : process.env,
    config: path.join(app.getPath('userData'), 'vpn.json'), // holds the account key; never logged
    onExit: tunnelLost
  });
}
async function route(accountId, port) {
  const ses = session.fromPartition(partitionFor(accountId));
  await ses.setProxy(port ? { proxyRules: `socks5://127.0.0.1:${port}` } : { mode: 'system' });
  await ses.closeAllConnections();
}
const reloadAccount = accountId => { for (const r of views.values()) if (r.accountId === accountId) r.view.webContents.reload(); };
const connecting = new Set();
async function useVpn(accountId, { reload = true } = {}) {
  const account = findAccount(accountId);
  if (!account || proxied.has(accountId) || connecting.has(accountId)) return;
  connecting.add(accountId);
  try {
    await route(accountId, await getTunnel().ensure());
    proxied.add(accountId);
    account.vpnUntil = Date.now() + 12 * 3600000; // direct is tried again after this
    // Points get a fresh 15 minutes on the new route.
    for (const [key, c] of credit) if (key.startsWith(`${accountId}|`)) Object.assign(c, { idle: 0, rose: false, state: '' });
    log('info', `${account.label}: شغلت الـ VPN المدمج لهذا الحساب.`);
    if (reload) reloadAccount(accountId);
  } catch (error) {
    const why = { missing: 'ملف الـ VPN غير موجود', register: 'تعذر التسجيل في Cloudflare', unreachable: 'ما قدر يتصل' }[error.message] || error.message;
    report(accountId, `تعذر تشغيل الـ VPN: ${why}`);
  } finally {
    connecting.delete(accountId);
    pushState();
  }
}
async function dropVpn(accountId) {
  const account = findAccount(accountId);
  if (account) Object.assign(account, { vpnUntil: 0, vpnKeep: false });
  failures.delete(accountId);
  if (!proxied.delete(accountId)) return;
  await route(accountId, 0);
  log('info', `${account?.label}: طفيت الـ VPN لهذا الحساب.`);
  if (!proxied.size) tunnel?.stop();
  reloadAccount(accountId);
  pushState();
}
// The tunnel program ended by itself: start it again, at most three times an hour.
async function tunnelLost() {
  if (quitting) return;
  restarts = [...restarts.filter(t => Date.now() - t < 3600000), Date.now()];
  const ids = [...proxied];
  proxied.clear();
  for (const id of ids) {
    await route(id, 0);
    if (restarts.length <= 3) await useVpn(id);
    else reloadAccount(id);
  }
  pushState();
}
function connectionFailed(accountId) {
  if (!settings.autoVpn || proxied.has(accountId)) return;
  const recent = [...(failures.get(accountId) || []).filter(t => Date.now() - t < 60000), Date.now()];
  failures.set(accountId, recent);
  if (recent.length >= 2) useVpn(accountId);
}
async function restoreVpn() {
  if (!settings.autoVpn) return;
  for (const a of settings.accounts) if (a.enabled && (a.vpnKeep || a.vpnUntil > Date.now())) await useVpn(a.id, { reload: false });
}

/* ---------- page traffic ---------- */
// Third-party ad and tracking hosts, blocked only when the user turns the option on.
const TRACKERS = /(^|\.)(google-analytics\.com|googletagmanager\.com|doubleclick\.net|googlesyndication\.com|googleadservices\.com|connect\.facebook\.net|hotjar\.com|clarity\.ms|analytics\.tiktok\.com|ads-twitter\.com|browser-intake-datadoghq\.com|ingest\.sentry\.io|ingest\.us\.sentry\.io)$/;
const prepared = new Map(); // account id -> { pending: request id -> { address, at } }
const reported = new Map(); // "account|what" -> last time written to the log
function report(accountId, what) {
  const id = `${accountId}|${what}`;
  if (Date.now() - (reported.get(id) || 0) < 600000) return;
  reported.set(id, Date.now());
  log('error', `${findAccount(accountId)?.label}: ${what}`);
}
// Host and path only: parameters can carry sign-in tokens.
function address(url) {
  try { const u = new URL(url); return `${u.hostname}${u.pathname.slice(0, 60)}`; } catch { return ''; }
}
const ofKick = url => /^https:\/\/([a-z0-9-]+\.)*kick\.com\//i.test(url);
function setBlocking(accountId) {
  const filter = { urls: ['http://*/*', 'https://*/*'] };
  const { webRequest } = session.fromPartition(partitionFor(accountId));
  if (!settings.blockAds) return webRequest.onBeforeRequest(null);
  webRequest.onBeforeRequest(filter, (details, done) => {
    let host = '';
    try { host = new URL(details.url).hostname; } catch {}
    const unseen = details.resourceType === 'image' && /(^|\.)kick\.com$/.test(host) && findAccount(accountId)?.hidden;
    done({ cancel: TRACKERS.test(host) || Boolean(unseen) });
  });
}
// Watches without touching: failures are written down so a page that will not load can be explained.
function watchTraffic(accountId) {
  if (prepared.has(accountId)) return;
  const pending = new Map();
  prepared.set(accountId, { pending });
  const { webRequest } = session.fromPartition(partitionFor(accountId));
  webRequest.onSendHeaders(d => { if (d.resourceType !== 'webSocket') pending.set(d.id, { url: address(d.url), at: Date.now() }); });
  webRequest.onCompleted(d => {
    pending.delete(d.id);
    if (d.statusCode >= 400 && ofKick(d.url) && (['mainFrame', 'stylesheet', 'script'].includes(d.resourceType) || /\/api\//.test(d.url)) && !/\/points$|\/replay\//.test(address(d.url))) report(accountId, `خطأ ${d.statusCode} ${address(d.url)}`);
  });
  webRequest.onErrorOccurred(d => {
    pending.delete(d.id);
    if (d.error !== 'net::ERR_ABORTED' && d.error !== 'net::ERR_BLOCKED_BY_CLIENT' && (ofKick(d.url) || d.resourceType === 'mainFrame')) report(accountId, `${d.error} ${address(d.url)}`);
    if (ofKick(d.url) && DROPPED.test(d.error)) connectionFailed(accountId);
  });
  setBlocking(accountId);
}
// A page that stays loading, or keeps reloading itself, gets one line saying where it is stuck.
const loadingSince = new Map();
const visits = new Map();
function checkStuck() {
  for (const [key, { view, accountId }] of views) {
    const wc = view.webContents;
    if (wc.isDestroyed() || !wc.isLoading()) { loadingSince.delete(key); continue; }
    if (!loadingSince.has(key)) loadingSince.set(key, Date.now());
    if (Date.now() - loadingSince.get(key) < 45000) continue;
    const waiting = [...(prepared.get(accountId)?.pending.values() || [])].filter(p => Date.now() - p.at > 20000).slice(0, 3).map(p => p.url);
    if (waiting.some(a => /(^|\.)kick\.com\//.test(a)) && settings.autoVpn) useVpn(accountId);
    report(accountId, `الصفحة عالقة بالتحميل${waiting.length ? `، تنتظر: ${waiting.join(' , ')}` : ''}`);
  }
}
function countVisit(key, accountId, url, code) {
  const recent = [...(visits.get(key) || []).filter(t => Date.now() - t < 60000), Date.now()];
  visits.set(key, recent);
  if (recent.length >= 5) report(accountId, `الصفحة تعيد التحميل باستمرار (رمز ${code}) ${address(url)}`);
}

/* ---------- error pages ---------- */
const NOT_FOUND = `!document.querySelector('video') && (/\\b404\\b/.test(document.title) ||
  [...document.querySelectorAll('h1, h2, h3, p, span, div')].some(el => !el.children.length && el.textContent.trim() === '404' || /^Oops, something went wrong/i.test(el.textContent.trim())))`;
async function clearCache(account) {
  const ses = session.fromPartition(partitionFor(account.id));
  await ses.clearCache();
  // Cookies and local storage stay, so the account stays signed in.
  await ses.clearStorageData({ storages: ['serviceworkers', 'cachestorage', 'shadercache'] });
  for (const r of views.values()) if (r.accountId === account.id) r.view.webContents.reload();
}
// Reported only: clearing the cache by itself threw away files the account could not download again.
async function check404(wc, account) {
  let missing;
  try { missing = await wc.executeJavaScript(NOT_FOUND, true); } catch { return false; }
  if (missing) report(account.id, `صفحة 404 ${address(wc.getURL())}`);
  return missing;
}

// Totals counted before 0.7.4 could include the whole balance as a gain, so they start again.
function resetOldPoints() {
  if (settings.pointsVersion === 2) return;
  if (Object.keys(settings.stats).length) {
    try { fs.copyFileSync(settingsFile(), `${settingsFile()}.before-points-reset`); } catch {}
    for (const day of Object.values(settings.stats)) for (const v of Object.values(day)) v.earned = 0;
    settings.points = {};
    log('info', 'صفّرت عداد النقاط المجموعة لأنه كان يحسب غلط. ساعات المشاهدة باقية.');
  }
  settings.pointsVersion = 2;
  persist();
}

/* ---------- live alerts ---------- */
// Asks the same channel address Kick's own page uses, from inside an open Kick page.
// It is not a documented API: an unreadable answer means "unknown" and nothing happens.
async function isLive(channel) {
  const page = [...views.values()].map(r => r.view.webContents)
    .find(wc => !wc.isDestroyed() && !wc.isLoading() && /^https:\/\/(www\.)?kick\.com\//.test(wc.getURL()));
  if (!page) return null;
  try {
    return await page.executeJavaScript(`fetch('/api/v2/channels/' + ${JSON.stringify(encodeURIComponent(channel))}, { headers: { accept: 'application/json' } })
      .then(r => r.ok ? r.json() : null)
      .then(d => d && 'livestream' in d ? Boolean(d.livestream && d.livestream.is_live !== false) : null)
      .catch(() => null)`, true);
  } catch { return null; }
}
function closeChannel(channel) {
  let closed = 0;
  for (const account of settings.accounts) {
    for (const tab of account.tabs.filter(t => channelOf(t.url) === channel)) {
      if (tab.schedule.enabled) settings.parked[`${account.id}|${channel}`] = tab.schedule;
      account.tabs = account.tabs.filter(t => t !== tab);
      closed += 1;
    }
    if (!account.tabs.length) account.tabs.push({ id: 'kick-home', label: 'Kick', custom: false, url: HOME_URL, schedule: normalizeSchedule() });
  }
  if (closed) { log('info', `${channel} ما فيه بث، أُغلقت تبويباته.`); syncViews(); persist(); }
}
let checkingLive = false;
async function checkLive() {
  if (checkingLive) return;
  checkingLive = true;
  try {
    for (const { channel } of [...settings.watch]) {
      const live = await isLive(channel);
      const item = settings.watch.find(w => w.channel === channel);
      if (!item || live === null) continue;
      // Two offline answers in a row, so one bad reply does not close tabs.
      item.misses = live ? 0 : (item.misses || 0) + 1;
      if (!live && item.misses < 2) continue;
      const changed = live !== item.live;
      item.live = live;
      if (changed && live) {
        log('info', `${channel} فتح بث.`);
        if (Notification.isSupported()) new Notification({ title: 'Kick Account Manager', body: `${channel} فتح بث 🔴` }).show();
      }
      // A managed channel is kept open while live and closed while offline, however it was opened.
      if (item.autoOpen) {
        const count = () => settings.accounts.reduce((n, x) => n + x.tabs.length, 0);
        const before = count();
        if (live) { actions.addChannels({ everyone: true, channels: channel }); syncViews(); if (count() !== before) { persist(); pushState(); } }
        else closeChannel(channel);
      }
      if (changed) { persist(); pushState(); }
    }
  } finally { checkingLive = false; }
}

/* ---------- messages ---------- */
const delay = ms => new Promise(r => setTimeout(r, ms));
class Busy extends Error {}
const CHAT_PROBE = message => `(() => {
  const shown = el => { const r = el.getBoundingClientRect(), s = getComputedStyle(el);
    return r.width > 0 && r.height > 0 && s.visibility !== 'hidden' && !el.disabled && !el.readOnly; };
  const attrs = el => ['placeholder','aria-label','data-placeholder','data-testid','name','class'].map(a => el.getAttribute(a) || '').join(' ').toLowerCase();
  const box = [...document.querySelectorAll('textarea, input, [contenteditable="true"], [role="textbox"]')]
    .filter(el => shown(el) && /chat|message|رسالة/.test(attrs(el)) && !/search|email|password|username|login/.test(attrs(el)))[0];
  const text = box ? (box.isContentEditable ? box.innerText : box.value) : '';
  const count = (document.body.innerText || '').split(${JSON.stringify(message)}).length - 1;
  // Focus only an empty box, so text the user is typing is never touched.
  if (box && !String(text || '').trim()) box.focus();
  return { found: !!box, text: String(text || '').trim(), count };
})()`;

async function sendChat(account, tab, message, channel) {
  const wc = views.get(viewKey(account.id, tab.id))?.view.webContents;
  if (!wc || wc.isDestroyed()) throw new Error('التبويب غير مفتوح');
  if (!message) throw new Error('نص الرسالة فارغ');
  if (wc.isLoading()) throw new Error('الصفحة ما زالت تحمّل');
  if (!channel || channelOf(wc.getURL()) !== channel) throw new Error(`التبويب ليس على قناة ${channel || 'محددة'}، لم يُرسل شيء`);
  const before = await wc.executeJavaScript(CHAT_PROBE(message), true);
  if (!before.found) throw new Error('لم أجد مربع المحادثة (تأكد من تسجيل الدخول)');
  if (before.text) throw new Busy('أنت تكتب في المحادثة، تأجل الإرسال دقيقة');
  // DevTools input works even when the view is hidden or the app is in the tray.
  const dbg = wc.debugger;
  if (!dbg.isAttached()) dbg.attach('1.3');
  // Kick's own answer to the chat request is the surest proof; it is only observed, never replayed.
  const requests = new Set();
  let answer = 0;
  const watch = (_e, method, p) => {
    if (method === 'Network.requestWillBeSent' && p.request.method === 'POST' && /\/messages\/send\//.test(p.request.url)) requests.add(p.requestId);
    if (method === 'Network.responseReceived' && requests.has(p.requestId)) answer = p.response.status;
  };
  dbg.on('message', watch);
  try {
    await dbg.sendCommand('Network.enable');
    await dbg.sendCommand('Emulation.setFocusEmulationEnabled', { enabled: true });
    await dbg.sendCommand('Input.insertText', { text: message });
    const enter = { key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13 };
    await dbg.sendCommand('Input.dispatchKeyEvent', { type: 'keyDown', text: '\r', ...enter });
    await dbg.sendCommand('Input.dispatchKeyEvent', { type: 'keyUp', ...enter });
    for (let i = 0; i < 16 && !answer; i++) await delay(500);
    const after = await wc.executeJavaScript(CHAT_PROBE(message), true);
    // Leftover text would look like the user typing and block every later send.
    if (after.text === message) {
      // Select inside the box that was just typed in, and only if it still holds our text.
      const selected = await wc.executeJavaScript(`(() => { const el = document.activeElement;
        if (String(el?.value ?? el?.innerText ?? '').trim() !== ${JSON.stringify(message)}) return false;
        if (el.select) el.select(); else document.execCommand('selectAll'); return true; })()`, true);
      if (selected) {
        const erase = { key: 'Backspace', code: 'Backspace', windowsVirtualKeyCode: 8 };
        await dbg.sendCommand('Input.dispatchKeyEvent', { type: 'keyDown', ...erase });
        await dbg.sendCommand('Input.dispatchKeyEvent', { type: 'keyUp', ...erase });
      }
    }
    if (answer >= 400) throw new Error(`Kick رفض الرسالة (رمز ${answer})${answer === 401 ? '، سجّل الدخول من جديد' : answer === 429 ? '، إرسال كثير' : ''}`);
    if (answer) return 'تم الإرسال';
    if (after.text) throw new Error('ما انرسلت الرسالة (زر الإرسال ما استجاب)');
    return after.count > before.count ? 'تم الإرسال' : 'أُرسلت (بدون تأكيد من Kick)';
  } finally {
    dbg.removeListener('message', watch);
    try { dbg.detach(); } catch {}
    wc.executeJavaScript('document.activeElement?.blur()').catch(() => {});
  }
}

async function schedulerTick() {
  const now = Date.now();
  if (schedulerBusy || !settings.schedulesEnabled || now - settings.lastSchedulerAttemptAt < 30000) return;
  for (const account of settings.accounts.filter(a => a.enabled)) {
    for (const tab of account.tabs) {
      const s = tab.schedule;
      if (!s.enabled) continue;
      if (!s.nextRunAt) { s.nextRunAt = now + s.intervalMinutes * 60000; persist(); continue; }
      if (s.nextRunAt > now) continue;
      schedulerBusy = true;
      if (settings.onlyLive && await isLive(s.channel) === false) {
        s.nextRunAt = Date.now() + 5 * 60000;
        s.lastResult = 'القناة طافية، يرسل لما تفتح';
        schedulerBusy = false;
        persist();
        pushState();
        continue;
      }
      // Commit the next run before sending, so a crash can never repeat a message.
      s.nextRunAt = now + s.intervalMinutes * 60000;
      settings.lastSchedulerAttemptAt = now;
      writeNow();
      try {
        s.lastResult = await sendChat(account, tab, s.message, s.channel);
        log('info', `أُرسلت "${s.message}" من ${account.label} إلى ${s.channel}.`);
      } catch (error) {
        s.lastResult = error.message;
        if (error instanceof Busy) s.nextRunAt = Date.now() + 60000;
        else fail(`${account.label} / ${tab.label}: ${error.message}`);
      } finally {
        s.lastRunAt = Date.now();
        schedulerBusy = false;
        persist();
        pushState();
      }
      return; // one message at a time across all accounts
    }
  }
}
// After a restart or sleep, missed runs are skipped instead of sent in a burst.
function skipMissedRuns() {
  const now = Date.now();
  for (const account of settings.accounts) {
    for (const { schedule: s } of account.tabs) {
      if (s.enabled && (!s.nextRunAt || s.nextRunAt <= now)) s.nextRunAt = now + s.intervalMinutes * 60000;
    }
  }
}

/* ---------- Chrome profiles (names only) ---------- */
function detectProfiles() {
  const root = path.join(process.env.LOCALAPPDATA || path.join(app.getPath('home'), 'AppData', 'Local'), 'Google', 'Chrome', 'User Data');
  try {
    const state = JSON.parse(fs.readFileSync(path.join(root, 'Local State'), 'utf8'));
    return Object.entries(state.profile?.info_cache || {})
      .filter(([dir]) => fs.existsSync(path.join(root, dir)))
      .map(([directory, meta]) => ({ directory, name: meta.name || directory }))
      .sort((a, b) => a.directory.localeCompare(b.directory, 'en', { numeric: true }));
  } catch { return []; }
}

/* ---------- updates ---------- */
function setUpdate(next) { update = next; pushState(); }
let installWanted = false; // the user pressed "update now"
function initUpdater() {
  // Updates download by themselves; one click (or the next exit) installs them silently.
  autoUpdater.autoDownload = true;
  autoUpdater.autoInstallOnAppQuit = true;
  // The download starts by itself, so the state says so at once.
  autoUpdater.on('update-available', i => setUpdate({ state: 'downloading', percent: 0, version: i.version }));
  autoUpdater.on('update-not-available', () => setUpdate({ state: 'latest' }));
  autoUpdater.on('download-progress', p => setUpdate({ state: 'downloading', percent: Math.round(p.percent), version: update.version }));
  autoUpdater.on('update-downloaded', i => {
    setUpdate({ state: 'downloaded', version: i.version });
    if (installWanted) actions.installUpdate();
  });
  autoUpdater.on('error', e => {
    // A release that is published but still building has no latest.yml yet.
    if (/latest\.yml/.test(e.message) && /404/.test(e.message)) return setUpdate({ state: 'latest' });
    installWanted = false;
    setUpdate({ state: 'error', version: update.version });
    log('error', `التحديث: ${String(e.message).split('\n')[0]}`);
  });
}

/* ---------- system ---------- */
function applyLoginItem() {
  if (!app.isPackaged) return;
  app.setLoginItemSettings({
    openAtLogin: settings.startWithWindows,
    path: process.env.PORTABLE_EXECUTABLE_FILE || process.execPath
  });
}
function setSchedules(on) {
  if (on && !settings.schedulesEnabled) skipMissedRuns();
  settings.schedulesEnabled = on;
  log('info', on ? 'استؤنفت المهام.' : 'أوقفت المهام مؤقتاً.');
}
function emergencyStop() {
  settings.schedulesEnabled = false;
  settings.autoRepair = false;
  for (const a of settings.accounts) for (const t of a.tabs) t.schedule.enabled = false;
  log('info', 'إيقاف طارئ: أُلغيت كل الجداول والإصلاح التلقائي.');
}
function buildTray() {
  if (!tray) {
    tray = new Tray(nativeImage.createFromPath(path.join(__dirname, 'icon.png')).resize({ width: 16, height: 16 }));
    tray.setToolTip('Kick Account Manager');
    tray.on('double-click', () => win.show());
  }
  const t = settings.language === 'en'
    ? ['Open Dashboard', 'Pause All Tasks', 'Resume All Tasks', 'Emergency Stop', 'Exit']
    : ['فتح لوحة الحسابات', 'إيقاف كل المهام', 'استئناف المهام', 'إيقاف طارئ', 'خروج'];
  tray.setContextMenu(Menu.buildFromTemplate([
    { label: t[0], click: () => win.show() },
    { label: t[1], click: () => setSchedules(false) },
    { label: t[2], click: () => setSchedules(true) },
    { label: t[3], click: emergencyStop },
    { type: 'separator' },
    { label: t[4], click: () => { quitting = true; app.quit(); } }
  ]));
}

/* ---------- actions from the interface ---------- */
const actions = {
  state: () => {},
  addAccounts({ profiles = [], name }) {
    const list = name ? [{ directory: '', name }] : profiles;
    for (const p of list) {
      if (p.directory && settings.accounts.some(a => a.profileDirectory === p.directory)) continue;
      settings.accounts.push({
        id: p.directory || newId('account'), label: String(p.name).slice(0, 60), profileDirectory: p.directory,
        enabled: true, muted: false,
        tabs: [{ id: 'kick-home', label: 'Kick', url: HOME_URL, schedule: normalizeSchedule() }]
      });
    }
  },
  removeAccount({ accountId }) {
    settings.accounts = settings.accounts.filter(a => a.id !== accountId);
    settings.emptied = !settings.accounts.length;
  },
  updateAccount({ accountId, label, enabled, muted }) {
    const a = findAccount(accountId);
    if (!a) throw new Error('not-found');
    if (label?.trim()) a.label = label.trim().slice(0, 60);
    if (enabled !== undefined) a.enabled = Boolean(enabled);
    if (muted !== undefined) {
      a.muted = Boolean(muted);
      for (const r of views.values()) if (r.accountId === a.id) r.view.webContents.setAudioMuted(a.muted);
    }
  },
  moveAccount({ accountId, step }) {
    const i = settings.accounts.findIndex(a => a.id === accountId);
    const j = i + step;
    if (i < 0 || j < 0 || j >= settings.accounts.length) return;
    [settings.accounts[i], settings.accounts[j]] = [settings.accounts[j], settings.accounts[i]];
  },
  addChannels({ accountId, everyone, channels, label }) {
    const urls = [...new Set(String(channels || '').split(/[\s,،]+/).filter(Boolean).map(kickUrl))].filter(channelOf);
    if (!urls.length) throw new Error('bad-url');
    const targets = everyone ? settings.accounts.filter(a => a.enabled) : [findAccount(accountId)].filter(Boolean);
    for (const account of targets) {
      for (const url of urls) {
        const channel = channelOf(url);
        if (account.tabs.some(t => channelOf(t.url) === channel)) continue;
        const name = urls.length === 1 ? String(label || '').trim().slice(0, 60) : '';
        const saved = settings.parked[`${account.id}|${channel}`];
        const schedule = normalizeSchedule(saved || { channel });
        if (saved) schedule.nextRunAt = Date.now() + 60000;
        delete settings.parked[`${account.id}|${channel}`];
        const tab = { id: newId('tab'), label: name || channel, custom: Boolean(name), url, schedule };
        // An untouched home tab is replaced instead of being left beside the channel.
        const [first] = account.tabs;
        if (account.tabs.length === 1 && !channelOf(first.url) && !first.schedule.enabled) {
          closeView(viewKey(account.id, first.id));
          account.tabs = [tab];
        } else account.tabs.push(tab);
      }
    }
  },
  setHidden({ accountId, hidden }) {
    for (const a of settings.accounts.filter(x => !accountId || x.id === accountId)) {
      if (a.hidden === Boolean(hidden)) continue;
      a.hidden = Boolean(hidden);
      for (const r of views.values()) if (r.accountId === a.id) {
        if (a.hidden) r.view.setVisible(false);
        r.view.webContents.reload(); // the player reads the quality on load
      }
    }
  },
  async clearCache({ accountId }) {
    const account = findAccount(accountId);
    if (!account) throw new Error('not-found');
    await clearCache(account);
    log('info', `${account.label}: مسحت الكاش.`);
  },
  muteAll({ muted }) { for (const a of settings.accounts) actions.updateAccount({ accountId: a.id, muted }); },
  setQuality({ quality }) {
    if (!QUALITIES.includes(quality)) return;
    settings.quality = quality;
    for (const { view } of views.values()) view.webContents.reload();
  },
  addWatch({ channel }) {
    const name = channelOf(kickUrl(channel));
    if (!name) throw new Error('bad-url');
    if (!settings.watch.some(w => w.channel === name)) settings.watch.push({ channel: name, autoOpen: true, live: null });
  },
  removeWatch({ channel }) { settings.watch = settings.watch.filter(w => w.channel !== channel); },
  setWatch({ channel, autoOpen }) {
    const item = settings.watch.find(w => w.channel === channel);
    if (item) item.autoOpen = Boolean(autoOpen);
  },
  async checkLive() { await checkLive(); },
  saveUi({ route, big, solo }) { settings.ui = { route, big, solo }; },
  async refreshPoints() {
    for (const { view, accountId, tabId } of views.values()) {
      askFailures.delete(viewKey(accountId, tabId));
      const account = findAccount(accountId);
      if (account) await readPoints(viewKey(accountId, tabId), view.webContents, account);
    }
  },
  saveSchedules({ items = [] }) {
    for (const item of items) {
      const { tab } = findTab(item.accountId, item.tabId);
      const text = String(item.message || '').trim();
      const old = tab.schedule;
      const next = normalizeSchedule({ ...old, message: text, intervalMinutes: item.intervalMinutes, enabled: item.enabled, channel: channelOf(tab.url) });
      // An unchanged schedule keeps its countdown.
      if (old.enabled === next.enabled && old.message === next.message && old.intervalMinutes === next.intervalMinutes && old.channel === next.channel) continue;
      if (next.enabled && !text) throw new Error('empty-message');
      if (next.enabled && !next.channel) throw new Error('no-channel');
      next.nextRunAt = next.enabled ? Date.now() + next.intervalMinutes * 60000 : null;
      next.lastResult = '';
      tab.schedule = next;
      if (text && !settings.templates.includes(text)) settings.templates = [text, ...settings.templates].slice(0, 30);
    }
  },
  saveTab({ accountId, tabId, url, label }) {
    const account = findAccount(accountId);
    if (!account) throw new Error('not-found');
    const target = kickUrl(url);
    const typed = String(label || '').trim().slice(0, 60);
    const name = typed || channelOf(target) || 'Kick';
    const custom = Boolean(typed) && typed !== channelOf(target);
    if (!tabId) {
      account.tabs.push({ id: newId('tab'), label: name, custom, url: target, schedule: normalizeSchedule({ channel: channelOf(target) }) });
      return;
    }
    const { tab } = findTab(accountId, tabId);
    tab.label = name;
    tab.custom = custom;
    if (tab.url !== target) {
      tab.url = target;
      // A schedule belongs to a channel: moving the tab to another channel switches it off.
      if (tab.schedule.channel !== channelOf(target)) Object.assign(tab.schedule, { enabled: false, channel: channelOf(target) });
      views.get(viewKey(accountId, tabId))?.view.webContents.loadURL(target).catch(() => {});
    }
  },
  removeTab({ accountId, tabId }) {
    const { account } = findTab(accountId, tabId);
    if (account.tabs.length > 1) account.tabs = account.tabs.filter(t => t.id !== tabId);
  },
  reloadTab({ accountId, tabId }) {
    health.delete(viewKey(accountId, tabId));
    views.get(viewKey(accountId, tabId))?.view.webContents.reload();
  },
  async sendNow({ accountId, tabId, message }) {
    const { account, tab } = findTab(accountId, tabId);
    if (schedulerBusy) throw new Error('busy');
    schedulerBusy = true;
    try {
      await sendChat(account, tab, String(message || '').trim().slice(0, 400), channelOf(tab.url));
      log('info', `إرسال يدوي من ${account.label} إلى ${channelOf(tab.url)}.`);
    } finally {
      settings.lastSchedulerAttemptAt = Date.now();
      schedulerBusy = false;
    }
  },
  setSettings(patch) {
    if ('schedulesEnabled' in patch) setSchedules(Boolean(patch.schedulesEnabled));
    const allowed = ['language', 'theme', 'minimizeToTray', 'startWithWindows', 'autoRepair', 'onlyLive', 'blockAds', 'autoVpn', 'hideChat'];
    const next = { ...settings };
    for (const k of allowed) if (k in patch) next[k] = patch[k];
    const relight = 'blockAds' in patch && Boolean(patch.blockAds) !== settings.blockAds;
    settings = normalizeSettings(next);
    if (relight) {
      for (const id of prepared.keys()) setBlocking(id);
      for (const { view } of views.values()) view.webContents.reload();
    }
    applyLoginItem();
    buildTray();
    if ('hideChat' in patch) for (const { view } of views.values()) theater(view.webContents);
    if ('autoVpn' in patch && !settings.autoVpn) for (const a of settings.accounts) dropVpn(a.id).catch(e => fail(e.message));
  },
  emergencyStop,
  async setVpn({ accountId, on }) {
    const account = findAccount(accountId);
    if (!account) return;
    account.vpnRefused = !on;
    if (!on) return dropVpn(accountId);
    await useVpn(accountId);
    account.vpnKeep = proxied.has(accountId);
  },
  clearLogs() { settings.logs = []; },
  async checkUpdate() {
    if (!app.isPackaged || process.env.PORTABLE_EXECUTABLE_FILE) throw new Error('setup-only');
    // Checking again must not throw away a download that is running or finished.
    if (['checking', 'downloading', 'downloaded'].includes(update.state)) return;
    setUpdate({ state: 'checking' });
    await autoUpdater.checkForUpdates();
  },
  // One button: install now if the file is here, otherwise as soon as it arrives.
  async updateNow() {
    if (update.state === 'downloaded') return actions.installUpdate();
    installWanted = true;
    if (update.state === 'error') await autoUpdater.checkForUpdates();
    pushState();
    autoUpdater.downloadUpdate().catch(() => {}); // the error event reports it
  },
  // silent install, then reopen: no setup wizard
  installUpdate() { if (update.state === 'downloaded') { quitting = true; writeNow(); autoUpdater.quitAndInstall(true, true); } }
};

function fromUi(event) { return win && event.sender === win.webContents; }
ipcMain.handle('act', async (event, name, data) => {
  if (!fromUi(event) || !Object.hasOwn(actions, name)) return { error: 'denied' };
  try {
    await actions[name](data || {});
    syncViews();
    persist();
    return { state: snapshot() };
  } catch (error) { return { error: error.message, state: snapshot() }; }
});
// A hidden picture is also fetched at the lowest quality.
ipcMain.on('quality', event => {
  const record = [...views.values()].find(r => r.view.webContents === event.sender);
  event.returnValue = (record && findAccount(record.accountId)?.hidden ? '160' : settings?.quality) || '';
});
ipcMain.handle('detect', event => (fromUi(event) ? detectProfiles() : []));
ipcMain.on('layout', (event, panes) => { if (fromUi(event)) applyLayout(panes); });

/* ---------- start ---------- */
function createWindow() {
  win = new BrowserWindow({
    width: 1400, height: 860, minWidth: 1000, minHeight: 640,
    backgroundColor: '#08090b', title: 'Kick Account Manager',
    icon: path.join(__dirname, 'icon.png'), autoHideMenuBar: true,
    webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, nodeIntegration: false, sandbox: true }
  });
  win.maximize();
  win.loadFile(path.join(__dirname, 'index.html'));
  win.webContents.once('did-finish-load', () => restoreVpn().catch(e => fail(e.message)).finally(() => { routesReady = true; syncViews(); pushState(); }));
  win.on('close', event => {
    if (!quitting && settings.minimizeToTray) { event.preventDefault(); win.hide(); }
    else quitting = true;
  });
  win.on('closed', () => app.quit());
}

if (!app.requestSingleInstanceLock()) {
  app.quit();
} else {
  app.on('second-instance', () => { if (win) { win.show(); win.focus(); } });
  app.whenReady().then(() => {
    Menu.setApplicationMenu(null);
    settings = readSettings();
    skipMissedRuns();
    resetOldPoints();
    if (recoveredFrom) log('info', `استرجعت الحسابات من نسخة احتياطية (${recoveredFrom}).`);
    initUpdater();
    createWindow();
    buildTray();
    if (app.isPackaged && !process.env.PORTABLE_EXECUTABLE_FILE) {
      const look = () => { if (!['downloading', 'downloaded'].includes(update.state)) autoUpdater.checkForUpdates().catch(() => {}); };
      setTimeout(look, 15000);
      setInterval(look, 4 * 3600000);
    }
    applyLoginItem();
    powerSaveBlocker.start('prevent-app-suspension');
    setInterval(() => schedulerTick().catch(e => fail(e.message)), 2500);
    setInterval(checkStuck, 15000);
    setInterval(() => watchStreams().catch(e => console.error(e.message)), 20000);
    setInterval(() => checkLive().catch(e => console.error(e.message)), 60000);
    setTimeout(() => checkLive().catch(e => console.error(e.message)), 20000);
  });
}
app.on('before-quit', () => { quitting = true; writeNow(); tunnel?.stop(); });
