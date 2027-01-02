'use strict';
// Channel points. An exact figure counts; Kick's rounded text ("2.4K") is only a fallback.
const toNumber = text => parseFloat(String(text).replace(/,/g, '')) * ({ K: 1e3, M: 1e6 }[String(text).trim().slice(-1).toUpperCase()] || 1);
// How far an exact figure may sit from the rounded text that stands for it.
function step(text) {
  const t = String(text).trim();
  const unit = { K: 1e3, M: 1e6 }[t.slice(-1).toUpperCase()];
  return unit ? unit / 10 ** (t.slice(0, -1).split('.')[1]?.length || 0) : 0;
}
const agrees = (exact, text) => Math.abs(exact - toNumber(text)) <= step(text);

// Returns the new entry, the points gained, and whether the gain spans a hide/show switch.
function apply(previous, reading, hidden) {
  const prev = previous || {};
  const now = Date.now();
  if (reading.exact != null) {
    const gain = prev.exact != null ? Math.max(0, reading.exact - prev.exact) : 0;
    return { entry: { value: String(reading.exact), exact: reading.exact, at: now, hidden }, gain, mixed: prev.hidden !== hidden };
  }
  const text = reading.text;
  const value = toNumber(text);
  if (!Number.isFinite(value)) return { entry: prev, gain: 0 };
  // Once an exact figure is known, rounded text never adds to the total.
  if (prev.exact != null) return { entry: { ...prev, near: agrees(prev.exact, text) ? '' : text }, gain: 0 };
  if (prev.value == null) return { entry: { value: text, at: now, hidden }, gain: 0 };
  const last = toNumber(prev.value);
  if (value === last) return { entry: { ...prev, value: text, at: now, wait: null }, gain: 0 };
  // A half-loaded or failed page shows 0; it must not be counted back as a gain later.
  if (value === 0 && last > 0) return { entry: prev, gain: 0 };
  const seen = prev.wait?.text === text ? prev.wait.seen + 1 : 1;
  if (seen < (value < last ? 3 : 2)) return { entry: { ...prev, wait: { text, seen } }, gain: 0 };
  const gain = value > last && value - last <= 2000 ? value - last : 0;
  return { entry: { value: text, at: now, hidden }, gain, mixed: prev.hidden !== hidden };
}

// The points figure under the chat box, plus the exact one if the page carries it (title or hover tip).
const PROBE = `(async () => {
  const box = [...document.querySelectorAll('textarea, [contenteditable="true"], [role="textbox"]')]
    .find(el => el.getBoundingClientRect().width > 0 && /chat|message/i.test(['placeholder','aria-label','data-testid','class'].map(a => el.getAttribute(a) || '').join(' ')));
  if (!box) return null;
  const base = box.getBoundingClientRect();
  const found = [...document.querySelectorAll('span, div, p, button')]
    .filter(el => !el.children.length && /^\\d[\\d,.]*\\s?[KM]?$/i.test(el.textContent.trim()))
    .map(el => ({ el, r: el.getBoundingClientRect(), text: el.textContent.trim() }))
    .filter(x => x.r.width > 0 && x.r.top >= base.bottom - 4 && x.r.top < base.bottom + 90 && x.r.left >= base.left - 60 && x.r.left < base.right)
    .sort((a, b) => a.r.left - b.r.left);
  if (!found.length) return null;
  const { el, text } = found[0];
  if (!/[KM]$/i.test(text)) return { text };
  const full = s => (String(s || '').match(/\\d{1,3}(,\\d{3})+|\\d+/g) || []).map(n => Number(n.replace(/,/g, '')));
  const target = el.closest('button, [tabindex]') || el;
  const tips = () => [...document.querySelectorAll('[role="tooltip"], [data-radix-popper-content-wrapper]')].map(t => t.textContent);
  const labels = [el, target].flatMap(n => [n.getAttribute('title'), n.getAttribute('aria-label')]);
  const mouse = type => target.dispatchEvent(new PointerEvent(type, { bubbles: !/enter|leave/.test(type), pointerType: 'mouse' }));
  mouse('pointerenter'); mouse('pointermove');
  await new Promise(r => setTimeout(r, 600));
  const hover = tips();
  mouse('pointerleave'); mouse('pointerout');
  return { text, numbers: [...labels, ...hover].flatMap(full) };
})()`;

// Asks the address Kick's player uses. Only the page's own cookies go with it.
const ASK = channel => `fetch('/api/v2/channels/' + ${JSON.stringify(encodeURIComponent(channel))} + '/points', { credentials: 'include', headers: { accept: 'application/json' } })
  .then(r => r.ok ? r.json() : null).then(d => Number.isFinite(d?.data?.points) ? d.data.points : null).catch(() => null)`;

// Is Kick counting this watching? Kick pays 10 points per 5 minutes, so 15 watched minutes with no rise means no.
// idle: seconds watched since the last rise. fresh: an exact balance was read in the last few minutes.
const verdict = ({ idle, rose, fresh }, limit = 900) => !fresh ? 'unread' : idle >= limit ? 'no' : rose ? 'yes' : 'checking';

module.exports = { verdict, apply, agrees, toNumber, PROBE, ASK };
