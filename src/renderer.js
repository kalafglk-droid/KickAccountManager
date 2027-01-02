'use strict';

const TEXT = {
  ar: {
    autoVpn: 'VPN مدمج يشتغل تلقائي للحساب المتعطل (شبكة Cloudflare WARP، وتشغيله يعني موافقتك على شروطها)', vpnOn: 'VPN شغال، اضغط للإيقاف', vpnOff: 'تشغيل VPN لهذا الحساب',
    updating: 'جارٍ التحديث…', whatsNew: 'وش الجديد',
    hideChat: 'إخفاء الشات', showChat: 'إظهار الشات',
    counting: 'يحسب؟', yes: '✓ يحسب', no: '✗ ما يحسب', checking: 'يتأكد…', unread: 'ما قرأ الرصيد', minute: 'د',
    creditNote: '«ما يحسب» يعني البث اشتغل 15 دقيقة أو أكثر والرصيد ما زاد.',
    cache: 'مسح الكاش', cleared: 'تم مسح الكاش', blockAds: 'تخفيف الصفحات (تجريبي: يمنع الإعلانات والتتبع)', compare: 'معدل النقاط بالساعة', visibleRate: 'والصورة ظاهرة', hiddenRate: 'والصورة مخفية', perHour: 'بالساعة', error404: 'خطأ 404', hide: 'إخفاء الصورة', show: 'إظهار الصورة', hideAll: 'إخفاء الصورة للكل', showAll: 'إظهار الصورة للكل', hiddenNote: 'الصورة مخفية، البث شغال', points: 'النقاط', quality: 'الجودة', auto: 'تلقائي', muteAll: 'كتم الكل', unmuteAll: 'تشغيل الصوت', forAll: '+ قناة للكل', power: 'تشغيل / إطفاء', off: 'مطفي', channelsMany: 'أسماء القنوات أو روابطها (أكثر من واحدة: سطر أو مسافة)', everyone: 'أضفها لكل الحسابات', refresh: 'تحديث', updated: 'آخر قراءة', pointsNote: 'تُقرأ كل 20 ثانية وتحتاج تسجيل الدخول. ≈ تعني رقم مقرّب.', saveAll: 'حفظ الجدولة', hint: 'علّم التبويبات التي تريد الإرسال فيها.', alerts: 'تنبيه البث', watchName: 'اسم القناة', autoOpen: 'يفتحها ويسكرها', checkNow: 'فحص الآن', liveNow: 'مباشر', offline: 'طافي', unknown: 'غير معروف', openFor: 'شغال منذ', alertsNote: 'يفحص كل دقيقة. القناة المباشرة تبقى مفتوحة عند كل الحسابات، والطافية تُسكر.', onlyLive: 'إرسال المجدول وقت البث فقط', today: 'اليوم', week: 'آخر 7 أيام', month: 'آخر 30 يوم', earned: 'جمعت', watched: 'ساعات المشاهدة', balance: 'الرصيد', hoursShort: 'س', minutesShort: 'د', daily: 'النقاط المجموعة خلال 7 أيام', statsNote: '', alertsNote2: '', signedOut: 'غير مسجل الدخول', soloHint: 'اضغط لعرضه وحده', dashboard: 'كل الحسابات', accounts: 'الحسابات', channels: 'القنوات', messages: 'الرسائل والجدولة', log: 'السجل', settings: 'الإعدادات', about: 'حول',
    addAccount: '+ حساب', addTab: '+ تبويب', tabs: 'تبويبات', mute: 'كتم', reload: 'تحديث', edit: 'تعديل', close: 'إغلاق', remove: 'إزالة', save: 'حفظ', cancel: 'إلغاء', add: 'إضافة',
    empty: 'أضف حساباتك للبدء', choose: 'اختيار الحسابات', noProfiles: 'لم يُعثر على ملفات Chrome جديدة.', manual: 'أو أضف حساباً باسم', loginOnce: 'سجّل الدخول إلى Kick مرة واحدة داخل كل حساب.',
    channelOrUrl: 'اسم القناة أو رابط Kick', tabName: 'اسم التبويب (اختياري)', newTab: 'تبويب جديد', editTab: 'تعديل التبويب', editAccount: 'تعديل الحساب', name: 'الاسم',
    enabled: 'مفعّل', disabled: 'معطّل', up: 'أعلى', down: 'أسفل', confirmAccount: 'إزالة الحساب من التطبيق؟ ملف Chrome الأصلي لا يُحذف.', confirmTab: 'إغلاق هذا التبويب؟',
    account: 'الحساب', channel: 'القناة / التبويب', message: 'الرسالة', every: 'التكرار (دقيقة)', first: 'أول إرسال (اختياري)', scheduleOn: 'تفعيل الجدولة', sendNow: 'إرسال الآن', confirmSend: 'إرسال هذه الرسالة الآن؟', sent: 'تم الإرسال', saved: 'تم الحفظ', scheduled: 'الجداول المفعّلة', none: 'لا يوجد', next: 'القادم', clear: 'مسح',
    language: 'اللغة', theme: 'المظهر', dark: 'داكن', light: 'فاتح', tray: 'التصغير بجانب الساعة عند الإغلاق', startup: 'التشغيل مع Windows', schedules: 'تشغيل الجدولة', repair: 'إصلاح البث المتوقف تلقائياً', emergency: 'إيقاف طارئ',
    updates: 'التحديثات', check: 'التحقق من التحديثات', checking: 'جارٍ التحقق…', latest: 'لديك أحدث إصدار', available: 'يتوفر الإصدار', download: 'تنزيل', downloading: 'جارٍ التنزيل', install: 'إعادة التشغيل والتثبيت', updateNow: 'تحديث الآن', updateError: 'تعذر التحقق من التحديثات (التفاصيل في السجل).',
    loading: 'جارٍ التحميل…', error: 'تعذر تحميل الصفحة', ready: '', live: 'مباشر', stalled: 'متوقف',
    errors: { 'bad-url': 'اكتب اسم قناة أو رابط kick.com فقط.', 'empty-message': 'اكتب الرسالة أولاً.', 'no-channel': 'هذا التبويب ليس على قناة. افتح قناة أولاً.', 'setup-only': 'التحديث يعمل في النسخة المثبتة بملف Setup فقط.', busy: 'يوجد إرسال جارٍ.' }
  },
  en: {
    autoVpn: 'Built-in VPN, turned on for an account that cannot connect (Cloudflare WARP network; enabling accepts its terms)', vpnOn: 'VPN on, click to stop', vpnOff: 'Use VPN for this account',
    updating: 'Updating…', whatsNew: "What's new",
    hideChat: 'Hide chat', showChat: 'Show chat',
    counting: 'Counting?', yes: '✓ Counting', no: '✗ Not counting', checking: 'Checking…', unread: 'Balance unread', minute: 'min',
    creditNote: '"Not counting" means the stream played for 15 minutes or more and the balance did not rise.',
    cache: 'Clear cache', cleared: 'Cache cleared', blockAds: 'Lighter pages (experimental: blocks ads and trackers)', compare: 'Points per hour', visibleRate: 'Picture shown', hiddenRate: 'Picture hidden', perHour: 'per hour', error404: 'Error 404', hide: 'Hide picture', show: 'Show picture', hideAll: 'Hide all pictures', showAll: 'Show all pictures', hiddenNote: 'Picture hidden, stream still running', points: 'Points', quality: 'Quality', auto: 'Auto', muteAll: 'Mute all', unmuteAll: 'Unmute all', forAll: '+ Channel for all', power: 'Turn on / off', off: 'Off', channelsMany: 'Channel names or links (several: new line or space)', everyone: 'Add to every account', refresh: 'Refresh', updated: 'Last read', pointsNote: 'Read from the channel page every 20 seconds; needs sign-in and a visible chat.', saveAll: 'Save schedules', hint: 'Tick the tabs that should send.', alerts: 'Live alerts', watchName: 'Channel name', autoOpen: 'Open and close it', checkNow: 'Check now', liveNow: 'Live', offline: 'Offline', unknown: 'Unknown', openFor: 'Running for', alertsNote: 'Checked every minute. Live channels stay open on every account; offline ones are closed.', onlyLive: 'Send scheduled messages only while live', today: 'Today', week: 'Last 7 days', month: 'Last 30 days', earned: 'Earned', watched: 'Watch time', balance: 'Balance', hoursShort: 'h', minutesShort: 'm', daily: 'Points earned over 7 days', statsNote: 'Counting starts now. The shown balance is rounded (2.4K), so totals are approximate.', signedOut: 'Signed out', soloHint: 'Click to show it alone', dashboard: 'All accounts', accounts: 'Accounts', channels: 'Channels', messages: 'Messages & schedule', log: 'Log', settings: 'Settings', about: 'About',
    addAccount: '+ Account', addTab: '+ Tab', tabs: 'tabs', mute: 'Mute', reload: 'Reload', edit: 'Edit', close: 'Close', remove: 'Remove', save: 'Save', cancel: 'Cancel', add: 'Add',
    empty: 'Add your accounts to start', choose: 'Choose accounts', noProfiles: 'No new Chrome profiles found.', manual: 'Or add an account named', loginOnce: 'Sign in to Kick once inside each account.',
    channelOrUrl: 'Channel name or Kick link', tabName: 'Tab name (optional)', newTab: 'New tab', editTab: 'Edit tab', editAccount: 'Edit account', name: 'Name',
    enabled: 'Enabled', disabled: 'Disabled', up: 'Up', down: 'Down', confirmAccount: 'Remove this account from the app? The Chrome profile is not deleted.', confirmTab: 'Close this tab?',
    account: 'Account', channel: 'Channel / tab', message: 'Message', every: 'Repeat (minutes)', first: 'First send (optional)', scheduleOn: 'Enable schedule', sendNow: 'Send now', confirmSend: 'Send this message now?', sent: 'Sent', saved: 'Saved', scheduled: 'Active schedules', none: 'None', next: 'Next', clear: 'Clear',
    language: 'Language', theme: 'Theme', dark: 'Dark', light: 'Light', tray: 'Keep in the tray when closed', startup: 'Start with Windows', schedules: 'Run schedules', repair: 'Repair stalled streams automatically', emergency: 'Emergency stop',
    updates: 'Updates', check: 'Check for updates', checking: 'Checking…', latest: 'You have the latest version', available: 'Version available:', download: 'Download', downloading: 'Downloading', install: 'Restart and install', updateNow: 'Update now', updateError: 'Could not check for updates (see the log).',
    loading: 'Loading…', error: 'Page failed to load', ready: '', live: 'Live', stalled: 'Stalled',
    errors: { 'bad-url': 'Enter a channel name or a kick.com link.', 'empty-message': 'Write a message first.', 'no-channel': 'This tab is not on a channel.', 'setup-only': 'Updates work only in the Setup.exe install.', busy: 'A send is already running.' }
  }
};
const ABOUT = {
  ar: [['الحسابات', 'كل حساب له جلسة Chromium مستقلة محفوظة على جهازك. أسماء ملفات Chrome تُستخدم للتعريف فقط؛ لا تُنقل كلمات المرور ولا تسجيل الدخول.'],
    ['تسجيل الدخول', 'من صفحة Kick الرسمية داخل الحساب. قد يمنع Google الدخول من المتصفحات المدمجة؛ عندها استخدم البريد وكلمة المرور.'],
    ['الجدولة', 'كل جدول مربوط بقناته. إذا انتقل التبويب لقناة أخرى لا يُرسل شيء. الرسائل الفائتة لا تُرسل دفعة واحدة، والإرسال غير المؤكد لا يُعاد.'],
    ['مراقبة البث', 'يُفحص الفيديو كل 20 ثانية. إذا توقف دقيقة يُعاد تحميل تبويبه فقط، بحد أقصى 3 مرات في الساعة.'],
    ['النقاط', 'يظهر الرصيد بالرقم الكامل إذا وفره Kick، وعلامة ≈ تعني رقم Kick المقرّب. تُحسب المجموعة من الفرق بين قراءتين.']],
  en: [['Accounts', 'Each account has its own Chromium session stored on this PC. Chrome profile names are only labels; passwords and logins are not copied.'],
    ['Sign-in', 'Use the official Kick page inside each account. Google may block sign-in from embedded browsers; use email and password then.'],
    ['Schedules', 'Each schedule is bound to its channel. If the tab moves to another channel nothing is sent. Missed messages are not sent in a burst and unconfirmed sends are not repeated.'],
    ['Stream watch', 'Video is checked every 20 seconds. After a minute without movement only that tab is reloaded, at most 3 times an hour.'],
    ['Points', 'The balance is shown in full when Kick provides it; ≈ marks Kick\'s rounded text. Earnings are the difference between two readings.']]
};

let state = null;
let route = 'dashboard';   // dashboard | account:<id> | channels | messages | points | log | settings | about
let big = null;            // enlarged account on the dashboard
const solo = new Map();    // accountId -> tab shown alone
let modalOpen = false;

const $ = id => document.getElementById(id);
const cfg = () => state.settings;
const t = k => TEXT[cfg().language][k];
const keyOf = (a, tab) => `${encodeURIComponent(a)}::${encodeURIComponent(tab)}`;
const when = ms => new Date(ms).toLocaleString(cfg().language === 'ar' ? 'ar-JO-u-nu-latn' : 'en-GB', { hour: '2-digit', minute: '2-digit', day: '2-digit', month: '2-digit' });

function h(tag, props = {}, ...kids) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (k === 'class') el.className = v;
    else if (k === 'data') Object.assign(el.dataset, v);
    else if (k in el && k !== 'list') el[k] = v;
    else el.setAttribute(k, v);
  }
  el.append(...kids.flat().filter(x => x !== null && x !== false && x !== undefined));
  return el;
}
const btn = (label, onclick, cls = '', title = '') => h('button', { type: 'button', class: cls, title, onclick: e => { e.stopPropagation(); onclick(); } }, label);

const ICONS = {
  grid: 'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z',
  plus: 'M12 5v14M5 12h14',
  power: 'M12 3v8M7.5 6.5a8 8 0 1 0 9 0',
  sound: 'M4 9h4l5-4v14l-5-4H4zM16.5 9a4 4 0 0 1 0 6M19 6.5a8 8 0 0 1 0 11',
  muted: 'M4 9h4l5-4v14l-5-4H4zM17 9.5l5 5M22 9.5l-5 5',
  expand: 'M14 4h6v6M20 4l-7 7M10 20H4v-6M4 20l7-7',
  shrink: 'M20 10h-6V4M14 10l7-7M4 14h6v6M10 14l-7 7',
  reload: 'M20 11a8 8 0 1 0-2 6M20 5v6h-6',
  edit: 'M4 20h4L19 9l-4-4L4 16zM13 7l4 4',
  close: 'M6 6l12 12M18 6L6 18',
  bell: 'M6 16V11a6 6 0 0 1 12 0v5l2 2H4zM10 21h4',
  coin: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 7.5v9M9 10h4.5a2 2 0 0 1 0 4H9',
  tv: 'M3 6h18v12H3zM8 21h8',
  tvoff: 'M3 6h18v12H3zM8 21h8M4 3l16 18',
  chat: 'M4 5h16v11H9l-5 4z',
  log: 'M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01',
  gear: 'M4 7h9M17 7h3M15 5v4M4 17h3M11 17h9M9 15v4',
  info: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 11v6M12 7.5h.01',
  update: 'M12 4v11M7 10l5 5 5-5M5 20h14'
};
function icon(name) {
  const NS = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('class', 'i');
  const path = document.createElementNS(NS, 'path');
  path.setAttribute('d', ICONS[name]);
  svg.append(path);
  return svg;
}
const ibtn = (name, onclick, cls = '', title = '') => btn(icon(name), onclick, `icon ${cls}`, title);
const COLORS = ['#53fc18', '#4cc9f0', '#f72585', '#ffb703', '#9b8cff', '#ff7a45', '#2ec4b6', '#e0e0e0'];
function avatar(account) {
  const el = h('i', { class: 'avatar' }, account.label.trim().match(/\d+$/)?.[0] || account.label.trim().charAt(0).toUpperCase());
  el.style.setProperty('--c', COLORS[cfg().accounts.findIndex(a => a.id === account.id) % COLORS.length]);
  return el;
}

function toast(message, bad) {
  const el = $('toast');
  el.textContent = message;
  el.className = bad ? 'bad' : '';
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => el.classList.add('hidden'), 4000);
}
async function act(name, data, done) {
  const result = await window.kam.act(name, data);
  if (result.state) state = result.state;
  if (result.error) toast(t('errors')[result.error] || result.error, true);
  else if (done) toast(done);
  render();
  return !result.error;
}

/* ---------- native view placement ---------- */
function layout() {
  cancelAnimationFrame(layout.frame);
  layout.frame = requestAnimationFrame(() => {
    const panes = modalOpen ? [] : [...document.querySelectorAll('.slot:not(.lite)')].map(slot => {
      const r = slot.getBoundingClientRect();
      // Clip to the owning card so a page can never cover another account.
      const c = slot.closest('.account').getBoundingClientRect();
      const x = Math.max(r.left, c.left), y = Math.max(r.top, c.top);
      const width = Math.min(r.right, c.right) - x, height = Math.min(r.bottom, c.bottom) - y;
      return { key: slot.dataset.key, x: Math.ceil(x), y: Math.ceil(y), width, height };
    });
    window.kam.layout(panes);
  });
}

function elapsed(from) {
  if (!from) return '';
  const s = Math.max(0, Math.floor((Date.now() - from) / 1000));
  const two = n => String(n).padStart(2, '0');
  return `${Math.floor(s / 3600)}:${two(Math.floor(s / 60) % 60)}:${two(s % 60)}`;
}
setInterval(() => {
  if (state) for (const el of document.querySelectorAll('[data-since]')) el.textContent = elapsed(state.since[el.dataset.since]);
}, 1000);

/* ---------- account cards ---------- */
function tabPane(account, tab) {
  const key = keyOf(account.id, tab.id);
  const status = state.statuses[key] || 'loading';
  return h('div', { class: 'tab' },
    h('div', { class: 'thead' },
      h('i', { class: `dot ${status}`, data: { dot: key }, title: t(status) || '' }),
      h('span', { class: `name${solo.get(account.id) === tab.id ? ' solo' : ''}`, title: account.tabs.length > 1 ? t('soloHint') : tab.url, onclick: () => {
        if (account.tabs.length < 2) return;
        solo.get(account.id) === tab.id ? solo.delete(account.id) : solo.set(account.id, tab.id);
        render();
      } }, tab.label),
      h('span', { class: 'timer', title: t('openFor'), data: { since: key } }, elapsed(state.since[key])),
      ibtn('reload', () => act('reloadTab', { accountId: account.id, tabId: tab.id }), '', t('reload')),
      ibtn('edit', () => tabModal(account, tab), '', t('edit')),
      account.tabs.length > 1 && ibtn('close', () => { if (confirm(t('confirmTab'))) act('removeTab', { accountId: account.id, tabId: tab.id }); }, 'danger', t('close'))),
    account.hidden ? h('div', { class: 'slot lite' }, t('hiddenNote'))
      : h('div', { class: 'slot', data: { key } }, status === 'error' ? t('error') : t('loading')));
}
function accountCard(account) {
  let shown = account.tabs;
  const alone = account.tabs.find(x => x.id === solo.get(account.id));
  if (alone) shown = [alone];
  const n = shown.length;
  const cols = n <= 1 ? 1 : n <= 4 ? 2 : Math.ceil(Math.sqrt(n));
  const tabs = h('div', { class: 'tabs' }, shown.map(tab => tabPane(account, tab)));
  tabs.style.gridTemplateColumns = `repeat(${cols},minmax(0,1fr))`;
  if (n > cols && n % cols) tabs.lastChild.style.gridColumn = `span ${cols - (n % cols) + 1}`;
  const enlarge = () => { if (route === 'dashboard') { big = big === account.id ? null : account.id; render(); } };
  return h('article', { class: `account${route === 'dashboard' && big === account.id ? ' big' : ''}` },
    h('div', { class: 'ahead', onclick: enlarge },
      avatar(account),
      h('strong', {}, account.label),
      account.loggedOut && h('span', { class: 'livepill' }, t('signedOut')),
      h('span', { class: 'spacer' }),
      vpnButton(account),
      ibtn('power', () => act('updateAccount', { accountId: account.id, enabled: false }), 'danger', t('power')),
      ibtn(account.muted ? 'muted' : 'sound', () => act('updateAccount', { accountId: account.id, muted: !account.muted }), '', t('mute')),
      ibtn(account.hidden ? 'tvoff' : 'tv', () => act('setHidden', { accountId: account.id, hidden: !account.hidden }), '', t(account.hidden ? 'show' : 'hide')),
      btn(t('addTab'), () => channelModal(account), 'add-tab'),
      route === 'dashboard' && ibtn(big === account.id ? 'shrink' : 'expand', enlarge)),
    tabs);
}
function channelModal(account) {
  const names = h('textarea', { id: 'channelNames', rows: 3, placeholder: 'abodby tmsahff', dir: 'ltr' });
  const label = h('input', {});
  const everyone = h('input', { type: 'checkbox', checked: !account });
  const save = async () => {
    if (await act('addChannels', { accountId: account?.id, everyone: everyone.checked, channels: names.value, label: label.value })) {
      solo.clear();
      closeModal();
      render();
    }
  };
  openModal(h('h2', {}, account ? `${t('newTab')} · ${account.label}` : t('forAll')),
    field(t('channelsMany'), names), field(t('tabName'), label),
    h('label', { class: 'check' }, everyone, t('everyone')),
    actionsRow(h('button', { id: 'channelSave', class: 'primary', onclick: save }, t('add'))));
  names.focus();
}
function board(accounts) {
  if (!accounts.length) {
    if (cfg().accounts.length) return h('div', { class: 'empty' }, t('off'));
    return h('div', { class: 'empty' }, h('img', { src: 'icon.png', alt: '' }), h('h2', {}, t('empty')), btn(t('choose'), accountModal, 'primary'));
  }
  if (!accounts.some(a => a.id === big)) big = null;
  const n = accounts.length;
  const grid = h('div', { class: 'grid' }, accounts.map(accountCard));
  if (big && n > 1) {
    grid.style.gridTemplateColumns = `repeat(${n - 1},minmax(0,1fr))`;
    grid.style.gridTemplateRows = 'minmax(0,2.3fr) minmax(0,1fr)';
  } else {
    const cols = n <= 1 ? 1 : n <= 4 ? 2 : Math.ceil(Math.sqrt(n));
    grid.style.gridTemplateColumns = `repeat(${cols},minmax(0,1fr))`;
  }
  return grid;
}

/* ---------- modals ---------- */
function openModal(...content) {
  modalOpen = true;
  $('modal').replaceChildren(h('div', { class: 'box' }, content));
  $('modal').classList.remove('hidden');
  layout();
}
function closeModal() {
  modalOpen = false;
  $('modal').classList.add('hidden');
  $('modal').replaceChildren();
  layout();
}
const field = (label, input) => h('label', {}, label, input);
const actionsRow = (...b) => h('div', { class: 'actions' }, btn(t('cancel'), closeModal), ...b);

function tabModal(account, tab) {
  const url = h('input', { id: 'tabUrl', value: tab ? tab.url : '', placeholder: 'abodby', dir: 'ltr' });
  const name = h('input', { id: 'tabLabel', value: tab ? tab.label : '' });
  const save = async () => {
    if (await act('saveTab', { accountId: account.id, tabId: tab?.id, url: url.value, label: name.value })) {
      solo.delete(account.id);
      closeModal();
      render();
    }
  };
  url.onkeydown = name.onkeydown = e => { if (e.key === 'Enter') save(); };
  openModal(h('h2', {}, `${t(tab ? 'editTab' : 'newTab')} · ${account.label}`),
    field(t('channelOrUrl'), url), field(t('tabName'), name),
    actionsRow(h('button', { id: 'tabSave', class: 'primary', onclick: save }, t(tab ? 'save' : 'add'))));
  url.focus();
}
async function accountModal() {
  const used = new Set(cfg().accounts.map(a => a.profileDirectory));
  const profiles = (await window.kam.detect()).filter(p => !used.has(p.directory));
  const boxes = profiles.map(p => ({ p, box: h('input', { type: 'checkbox', checked: ['Default', 'Profile 1', 'Profile 3', 'Profile 10'].includes(p.directory) }) }));
  const name = h('input', {});
  const save = async () => {
    const chosen = boxes.filter(x => x.box.checked).map(x => x.p);
    if (chosen.length) await act('addAccounts', { profiles: chosen });
    if (name.value.trim()) await act('addAccounts', { name: name.value.trim() });
    closeModal();
    render();
  };
  openModal(h('h2', {}, t('choose')),
    profiles.length ? boxes.map(({ p, box }) => h('label', { class: 'check' }, box, `${p.name} — ${p.directory}`)) : h('span', { class: 'muted' }, t('noProfiles')),
    field(t('manual'), name), h('span', { class: 'muted' }, t('loginOnce')),
    actionsRow(btn(t('add'), save, 'primary')));
}
function renameModal(account) {
  const name = h('input', { value: account.label });
  openModal(h('h2', {}, t('editAccount')), field(t('name'), name),
    actionsRow(btn(t('save'), async () => { await act('updateAccount', { accountId: account.id, label: name.value }); closeModal(); }, 'primary')));
}

/* ---------- other pages ---------- */
function accountsPanel() {
  return h('div', { class: 'panel' }, h('h2', {}, t('accounts')), cfg().accounts.map(a => h('div', { class: 'row' },
    avatar(a),
    h('div', { class: 'grow' }, h('strong', {}, a.label), h('small', {}, [a.profileDirectory, a.loggedOut ? t('signedOut') : ''].filter(Boolean).join(' · '))),
    btn('↑', () => act('moveAccount', { accountId: a.id, step: -1 }), '', t('up')),
    btn('↓', () => act('moveAccount', { accountId: a.id, step: 1 }), '', t('down')),
    btn(t(a.enabled ? 'enabled' : 'disabled'), () => act('updateAccount', { accountId: a.id, enabled: !a.enabled }), a.enabled ? 'primary' : ''),
    btn(t('edit'), () => renameModal(a)),
    btn(t('cache'), () => act('clearCache', { accountId: a.id }, t('cleared'))),
    btn(t('remove'), () => { if (confirm(t('confirmAccount'))) act('removeAccount', { accountId: a.id }); }, 'danger'))));
}
function scheduleStatus(s) {
  return [s.enabled && s.nextRunAt ? `${t('next')}: ${when(s.nextRunAt)}` : '', s.lastRunAt ? `${when(s.lastRunAt)}: ${s.lastResult}` : ''].filter(Boolean).join(' · ');
}
function messagesPage() {
  const rows = [];
  const panels = cfg().accounts.map(account => h('div', { class: 'panel' }, h('h2', {}, account.label), account.tabs.map(tab => {
    const s = tab.schedule;
    const ids = { accountId: account.id, tabId: tab.id };
    const enabled = h('input', { type: 'checkbox', checked: s.enabled });
    const message = h('input', { value: s.message, maxLength: 400, dir: 'auto', list: 'templates' });
    const every = h('input', { type: 'number', min: 5, max: 1440, value: s.intervalMinutes, class: 'mins' });
    rows.push(() => ({ ...ids, enabled: enabled.checked, message: message.value, intervalMinutes: every.value }));
    return h('div', { class: 'row schedule' },
      h('label', { class: 'check name' }, enabled, tab.label),
      h('div', { class: 'grow' }, message), every,
      btn(t('sendNow'), () => { if (message.value.trim() && confirm(t('confirmSend'))) act('sendNow', { ...ids, message: message.value }, t('sent')); }),
      h('small', { class: 'status', data: { status: `${account.id}|${tab.id}` } }, scheduleStatus(s)));
  })));
  const save = () => act('saveSchedules', { items: rows.map(read => read()) }, t('saved'));
  return [h('datalist', { id: 'templates' }, cfg().templates.map(x => h('option', { value: x }))),
    h('div', { class: 'panel actions', id: 'scheduleTop' }, h('span', { class: 'muted grow' }, `${t('hint')} ${t('every')}`), btn(t('saveAll'), save, 'primary')),
    ...panels];
}
function refreshStatuses() {
  for (const account of cfg().accounts) for (const tab of account.tabs) {
    const el = [...document.querySelectorAll('[data-status]')].find(x => x.dataset.status === `${account.id}|${tab.id}`);
    if (el) el.textContent = scheduleStatus(tab.schedule);
  }
}
let period = 7;
const dayKey = ago => { const d = new Date(Date.now() - ago * 86400000); return new Date(d - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10); };
function totals(days, match = () => true) {
  let earned = 0, seconds = 0;
  for (let i = 0; i < days; i++) for (const [key, v] of Object.entries(cfg().stats[dayKey(i)] || {})) if (match(key)) { earned += v.earned; seconds += v.seconds; }
  return { earned, seconds };
}
const number = n => Math.round(n).toLocaleString('en-US');
// Exact figures are shown in full; "≈" marks Kick's rounded text.
const balance = p => !p?.value ? '—' : p.near ? `≈ ${p.near}` : p.exact != null ? number(p.exact) : /[KM]$/i.test(p.value) ? `≈ ${p.value}` : p.value;
function rate(part) {
  let earned = 0, seconds = 0;
  for (let i = 0; i < period; i++) for (const v of Object.values(cfg().stats[dayKey(i)] || {})) { earned += v[`${part}Earned`] || 0; seconds += v[`${part}Seconds`] || 0; }
  // Less than half an hour says nothing yet.
  return seconds < 1800 ? '—' : `${number(earned / (seconds / 3600))} ${t('perHour')}`;
}
const duration = s => `${Math.floor(s / 3600)}${t('hoursShort')} ${Math.floor(s / 60) % 60}${t('minutesShort')}`;
function creditBadge(c) {
  if (!c?.state) return h('span', { class: 'muted' }, '—');
  const time = c.state === 'no' || c.state === 'checking' ? ` ${c.minutes} ${t('minute')}` : '';
  return h('span', { class: `credit ${c.state}` }, `${t(c.state)}${time}`);
}
function vpnButton(account) {
  const on = state.vpn?.includes(account.id);
  return h('button', { class: `vpn${on ? ' on' : ''}`, title: t(on ? 'vpnOn' : 'vpnOff'), onclick: e => { e.stopPropagation(); act('setVpn', { accountId: account.id, on: !on }); } }, 'VPN');
}
function pointsPage() {
  const channels = [...new Set(cfg().accounts.flatMap(a => a.tabs.map(x => /kick\.com\/([^/?#]+)/.exec(x.url)?.[1]?.toLowerCase())).concat(Object.keys(cfg().points).map(k => k.split('|')[1])).filter(Boolean))];
  const all = totals(period);
  const stat = (label, value) => h('div', { class: 'stat' }, h('small', {}, label), h('strong', { dir: 'auto' }, value));
  const days = [6, 5, 4, 3, 2, 1, 0].map(i => ({ i, earned: totals(i + 1).earned - totals(i).earned }));
  const top = Math.max(1, ...days.map(d => d.earned));
  const chart = h('div', { class: 'bars' }, days.map(d => {
    const bar = h('i', {});
    bar.style.height = `${Math.max(3, d.earned / top * 100)}%`;
    return h('div', {}, h('small', {}, d.earned ? number(d.earned) : ''), h('div', {}, bar), h('small', {}, dayKey(d.i).slice(5)));
  }));
  return [
    h('div', { class: 'panel actions' },
      h('div', { class: 'segmented' }, [[1, 'today'], [7, 'week'], [30, 'month']].map(([n, key]) => btn(t(key), () => { period = n; render(true); }, period === n ? 'active' : ''))),
      h('span', { class: 'grow' }), btn([icon('reload'), t('refresh')], () => act('refreshPoints'))),
    h('div', { class: 'stats' }, stat(t('earned'), `+${number(all.earned)}`), stat(t('watched'), duration(all.seconds))),
    h('div', { class: 'panel' }, h('h2', {}, t('daily')), chart),
    h('div', { class: 'panel' }, h('h2', {}, t('compare')),
      ['shown', 'hidden'].map(part => h('div', { class: 'row' }, h('span', { class: 'grow' }, t(part === 'shown' ? 'visibleRate' : 'hiddenRate')), h('strong', {}, rate(part))))),
    ...channels.map(channel => h('div', { class: 'panel' }, h('h2', { dir: 'ltr' }, channel),
      h('div', { class: 'row head' }, h('span', { class: 'grow' }, t('account')), h('span', {}, t('balance')), h('span', {}, t('earned')), h('span', {}, t('watched')), h('span', {}, t('counting'))),
      cfg().accounts.map(a => {
        const key = `${a.id}|${channel}`;
        const sum = totals(period, k => k === key);
        return h('div', { class: 'row points' }, h('span', { class: 'grow who' }, avatar(a), a.label),
          h('strong', { dir: 'ltr' }, balance(cfg().points[key])),
          h('span', { class: 'plus', dir: 'ltr' }, `+${number(sum.earned)}`),
          h('span', {}, duration(sum.seconds)),
          creditBadge(state.credit?.[key]));
      }))),
    h('p', { class: 'muted note' }, `${t('creditNote')} ${t('pointsNote')} ${t('statsNote')}`)];
}
function logPage() {
  return [h('div', { class: 'panel' }, h('div', { class: 'actions' }, btn(t('clear'), () => act('clearLogs'))),
    [...cfg().logs].reverse().map(e => h('div', { class: 'row' }, h('small', {}, when(e.time)), h('span', { class: `grow ${e.level === 'error' ? 'error' : ''}` }, e.message))))];
}
function settingsPage() {
  const toggle = (key, label) => h('div', { class: 'row' }, h('label', { class: 'check grow' },
    h('input', { type: 'checkbox', checked: cfg()[key], onchange: e => act('setSettings', { [key]: e.target.checked }) }), t(label)));
  const choice = (key, label, items) => {
    const el = h('select', { onchange: () => act('setSettings', { [key]: el.value }) }, items.map(([v, l]) => h('option', { value: v }, l)));
    el.value = cfg()[key];
    return h('div', { class: 'row' }, h('span', { class: 'grow' }, t(label)), h('div', {}, el));
  };
  return [accountsPanel(), h('div', { class: 'panel' },
    choice('language', 'language', [['ar', 'العربية'], ['en', 'English']]),
    choice('theme', 'theme', [['dark', t('dark')], ['light', t('light')]]),
    toggle('onlyLive', 'onlyLive'), toggle('autoVpn', 'autoVpn'), toggle('blockAds', 'blockAds'), toggle('minimizeToTray', 'tray'), toggle('startWithWindows', 'startup'), toggle('schedulesEnabled', 'schedules'), toggle('autoRepair', 'repair'),
    h('div', { class: 'row' }, h('span', { class: 'grow' }), btn(t('emergency'), () => act('emergencyStop'), 'danger'))),
  h('div', { class: 'panel actions' }, btn([icon('log'), t('log')], () => go('log')), btn([icon('info'), t('about')], () => go('about')))];
}
function updatesPage() {
  const u = state.update;
  const text = { checking: t('checking'), latest: t('latest'), downloading: `${t('available')} ${u.version} · ${t('downloading')} ${u.percent}%`, downloaded: `${t('available')} ${u.version}`, error: t('updateError') }[u.state] || '';
  const ready = u.version && ['downloading', 'downloaded', 'error'].includes(u.state);
  return [h('div', { class: 'panel' }, h('h2', {}, `${t('updates')} · ${state.version}`),
    h('div', { class: 'row' }, h('span', { class: 'grow' }, text),
      btn(t('check'), () => act('checkUpdate')),
      ready && btn(t(state.installWanted ? 'updating' : 'updateNow'), () => act('updateNow'), 'primary'))),
  h('div', { class: 'panel about' }, h('h2', {}, t('whatsNew')), CHANGELOG.flatMap(([version, ar, en]) => [
    h('h3', { dir: 'ltr' }, version === state.version ? `${version} ✓` : version),
    h('ul', {}, (cfg().language === 'ar' ? ar : en).map(line => h('li', {}, line)))]))];
}
function aboutPage() {
  return [h('div', { class: 'panel about' }, h('h2', {}, `Kick Account Manager ${state.version}`),
    ABOUT[cfg().language].map(([title, body]) => [h('h3', {}, title), h('p', {}, body)]))];
}

function alertsPage() {
  const name = h('input', { id: 'watchName', placeholder: 'abodby', dir: 'ltr' });
  const add = () => { if (name.value.trim()) act('addWatch', { channel: name.value }).then(ok => { if (ok) render(true); }); };
  name.onkeydown = e => { if (e.key === 'Enter') add(); };
  return [h('div', { class: 'panel actions' }, h('div', { class: 'grow' }, name), btn(t('add'), add, 'primary'), btn(t('checkNow'), () => act('checkLive'))),
    h('div', { class: 'panel' }, h('span', { class: 'muted' }, t('alertsNote')), cfg().watch.map(w => h('div', { class: 'row' },
      h('i', { class: `dot ${w.live ? 'live' : ''}` }),
      h('strong', { class: 'grow', dir: 'auto' }, w.channel),
      h('small', {}, t(w.live === null ? 'unknown' : w.live ? 'liveNow' : 'offline')),
      h('label', { class: 'check' }, h('input', { type: 'checkbox', checked: w.autoOpen, onchange: e => act('setWatch', { channel: w.channel, autoOpen: e.target.checked }) }), t('autoOpen')),
      btn(t('remove'), () => act('removeWatch', { channel: w.channel }), 'danger'))))];
}

/* ---------- shell ---------- */
function go(next) { route = next; render(true); }
function remember() {
  const ui = { route, big, solo: Object.fromEntries(solo) };
  if (JSON.stringify(ui) !== JSON.stringify(cfg().ui)) { cfg().ui = ui; window.kam.act('saveUi', ui); }
}

function render(fresh = false) {
  const s = cfg();
  const root = document.documentElement;
  root.lang = s.language;
  root.dir = s.language === 'ar' ? 'rtl' : 'ltr';
  root.dataset.theme = s.theme;
  const active = s.accounts.filter(a => a.enabled);
  const nav = (id, label, glyph, extra) => btn([glyph, h('span', {}, label), extra ? h('small', {}, String(extra)) : ''], () => go(id), `nav${route === id ? ' active' : ''}`);
  const PAGES = { alerts: 'bell', points: 'coin', messages: 'chat', settings: 'gear' };
  $('side').replaceChildren(
    h('div', { class: 'logo' }, h('img', { src: 'icon.png', alt: '' }), h('div', {}, h('b', {}, 'Kick'), h('small', {}, 'Account Manager'))),
    nav('dashboard', t('dashboard'), icon('grid')),
    h('div', { class: 'nav-title' }, t('accounts')),
    ...active.map(a => nav(`account:${a.id}`, a.label, avatar(a), a.loggedOut ? '!' : '')),
    btn([icon('plus'), h('span', {}, t('addAccount').replace('+ ', ''))], accountModal, 'nav'),
    h('div', { class: 'spacer' }),
    h('div', { class: 'nav-title' }, ''),
    ...Object.entries(PAGES).map(([id, glyph]) => nav(id, t(id), icon(glyph))),
    btn([icon('update'), h('span', {}, t('updates')), ['downloading', 'downloaded'].includes(state.update.state) ? h('small', {}, '●') : ''], () => { go('updates'); act('checkUpdate'); }, `nav${route === 'updates' ? ' active' : ''}`),
    h('div', { class: 'version' }, `v${state.version}`));

  const one = route.startsWith('account:') && active.find(a => `account:${a.id}` === route);
  if (route.startsWith('account:') && !one) route = 'dashboard';
  if (route === 'channels') route = 'settings';
  const isBoard = route === 'dashboard' || Boolean(one);
  $('bar').replaceChildren(
    h('h1', {}, one ? one.label : t(route)),
    h('span', { class: 'muted' }, isBoard && !one ? `${active.length} ${t('accounts')} · ${active.reduce((n, a) => n + a.tabs.length, 0)} ${t('tabs')}` : ''),
    h('span', { class: 'spacer' }),
    ...(isBoard ? toolbar(active) : []),
    h('span', { class: 'error' }, s.schedulesEnabled ? '' : `⏸ ${t('schedules')}`));

  const page = $('page');
  page.className = isBoard ? 'board' : '';
  if (isBoard) page.replaceChildren(board(one ? [one] : active));
  else if (route === 'messages') {
    // Do not rebuild the form while the user is typing in it.
    if (!fresh && $('scheduleTop')) refreshStatuses();
    else page.replaceChildren(...messagesPage());
  } else if (route === 'alerts' && !fresh && document.activeElement?.id === 'watchName') return;
  else page.replaceChildren(...{ alerts: alertsPage, points: pointsPage, log: logPage, settings: settingsPage, about: aboutPage, updates: updatesPage }[route]());
  remember();
  layout();
}
// Buttons above the board: quality for every stream, mute all, add channels, turned-off accounts.
function toolbar(active) {
  const quality = h('select', { class: 'quality', title: t('quality'), onchange: () => act('setQuality', { quality: quality.value }) },
    ['', '160', '360', '480', '720', '1080'].map(q => h('option', { value: q }, `${t('quality')}: ${q ? `${q}p` : t('auto')}`)));
  quality.value = cfg().quality;
  const live = cfg().watch.filter(w => w.live).map(w => h('span', { class: 'livepill' }, w.channel));
  const silent = active.length && active.every(a => a.muted);
  const blind = active.length && active.every(a => a.hidden);
  return [
    ...live,
    ...(state.update.state === 'downloaded' ? [btn([icon('update'), `${t('updateNow')} ${state.update.version}`], () => act('updateNow'), 'primary')] : []),
    ...cfg().accounts.filter(a => !a.enabled).map(a => btn(`⏻ ${a.label}`, () => act('updateAccount', { accountId: a.id, enabled: true }), 'off', t('power'))),
    quality,
    btn(t(cfg().hideChat ? 'showChat' : 'hideChat'), () => act('setSettings', { hideChat: !cfg().hideChat }), cfg().hideChat ? 'primary' : ''),
    btn([icon(blind ? 'tvoff' : 'tv'), t(blind ? 'showAll' : 'hideAll')], () => act('setHidden', { hidden: !blind }), blind ? 'primary' : ''),
    btn([icon(silent ? 'muted' : 'sound'), silent ? t('unmuteAll') : t('muteAll')], () => act('muteAll', { muted: !silent })),
    btn([icon('plus'), t('forAll').replace('+ ', '')], () => channelModal(null), 'primary')];
}

window.kam.onState(next => { const first = !state; state = next; render(first); });
window.kam.onStatus(({ key, status }) => {
  if (!state) return;
  state.statuses[key] = status;
  for (const dot of document.querySelectorAll('[data-dot]')) if (dot.dataset.dot === key) { dot.className = `dot ${status}`; dot.title = t(status) || ''; }
  for (const slot of document.querySelectorAll('.slot:not(.lite)')) if (slot.dataset.key === key) slot.textContent = status === 'error' ? t('error') : t('loading');
});
new ResizeObserver(() => { if (state) layout(); }).observe($('page'));
window.addEventListener('keydown', e => { if (e.key === 'Escape' && modalOpen) closeModal(); });

window.kam.act('state').then(result => {
  state = result.state;
  ({ route, big } = cfg().ui);
  for (const [id, tab] of Object.entries(cfg().ui.solo || {})) solo.set(id, tab);
  render(true);
  if (!cfg().accounts.length) accountModal();
});
