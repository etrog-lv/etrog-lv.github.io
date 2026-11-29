// Parses pasted "פורמט אישור כניסה" messages into permit objects.
const clean = (s) => s.replace(/[*_~`\u200e\u200f\u202a-\u202e]/g, '').replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/gu, '').replace(/\s+/g, ' ').trim();
const norm = (s) => s.replace(/["'׳״”“]/g, '').replace(/\s+/g, ' ').trim();
const DATE = /(\d{1,2})\s*[/.\-]\s*(\d{1,2})(?:\s*[/.\-]\s*(\d{2,4}))?/;
const RANGE = /(\d{1,2}):(\d{2})\s*(?:-|–|—|־|עד|until|to)\s*(\d{1,2}):(\d{2})/;
const pad = (n) => String(n).padStart(2, '0');
function israelToday() { return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Jerusalem' }).format(new Date()); }
export function resolveDate(dd, mm, yy, today = israelToday()) {
  const d = +dd, m = +mm;
  if (m < 1 || m > 12 || d < 1 || d > 31) return null;
  if (yy) { const y = yy.length === 2 ? 2000 + +yy : +yy; return { iso: `${y}-${pad(m)}-${pad(d)}`, guessed: false }; }
  const ty = +today.slice(0, 4); let iso = `${ty}-${pad(m)}-${pad(d)}`;
  if (iso < today) iso = `${ty + 1}-${pad(m)}-${pad(d)}`;
  return { iso, guessed: true };
}
const LABELS = [ // order matters
  ['vk', /רכב\s*צבאי|רכב\s*אזרחי/], ['vn', /מספר\s*רכב|מס\s*רכב/], ['vt', /סוג|צבע/],
  ['u', /יחידה/], ['n', /שם\s*מלא|^שם$/], ['p', /טלפון|נייד|פלאפון/], ['r', /דרגה/], ['s', /סיווג/],
  ['e', /ליווי/], ['i', /מספר\s*אישי|מס\s*אישי|תז|ת\s*ז|תעודת\s*זהות|מ\s*א$/], ['m', /רגלי|רכוב/], ['w', /סיבת|סיבה|מטרת/], ['c', /אזרח|חייל/],
];
function labelKey(label) { const l = norm(label); for (const [k, re] of LABELS) if (re.test(l)) return k; return null; }
function normVal(k, v) {
  v = v.trim();
  if (!v) return '';
  if (k === 'c') return /חייל|חיילת|קצין|קצינה|סגל|מילואים/.test(v) ? 'חייל' : /אזרח/.test(v) ? 'אזרח' : v;
  if (k === 'm') return /רכוב|רכב/.test(v) && !/רגלי/.test(v) ? 'רכוב' : /רגלי/.test(v) ? 'רגלי' : v;
  if (k === 'e') return /לא\s*נדרש|ללא|בלי/.test(v) ? 'לא נדרש ליווי' : /נדרש/.test(v) ? 'נדרש ליווי' : v;
  if (k === 'vk') return /צבאי/.test(v) ? 'צבאי' : /אזרחי|פרטי/.test(v) ? 'אזרחי' : v;
  if (k === 'i') return v.replace(/^(?:ת\W?ז|תעודת זהות|מ\W?א|מספר אישי)\W*/u, '').trim();
  return v;
}
export function parsePermits(text, today) {
  const lines = text.split(/\r?\n/).map(clean).filter(Boolean);
  const blocks = []; let cur = null;
  const start = () => { cur = { f: {}, notes: [], unknown: [], flags: {} }; blocks.push(cur); };
  for (const line of lines) {
    const isHeader = /פורמט\s*אישור\s*כניסה/.test(line);
    const colon = line.indexOf(':');
    const labelPart = colon > 0 ? line.slice(0, colon) : '';
    const isDateLine = !/[א-ת]{2,}/.test(line.replace(/עד/g, '')) && DATE.test(line) || (!labelPart.match(/[א-ת]/) && DATE.test(line) && RANGE.test(line));
    if (isHeader) { start(); continue; }
    if (isDateLine && !(cur && !cur.f.d)) start();
    if (!cur) start();
    if (isDateLine) {
      const dm = line.match(DATE), rm = line.match(RANGE);
      const r = resolveDate(dm[1], dm[2], dm[3], today);
      if (r) { cur.f.d = r.iso; if (r.guessed) { cur.notes.push('השנה נבחרה אוטומטית'); cur.flags.year = true; } }
      if (rm) { cur.f.from = `${pad(rm[1])}:${rm[2]}`; cur.f.to = `${pad(rm[3])}:${rm[4]}`; }
      else { cur.f.from = '08:00'; cur.f.to = '22:00'; cur.notes.push('לא צוינו שעות, הוגדר יום מלא'); cur.flags.time = true; }
      continue;
    }
    if (colon < 0) { cur.unknown.push(line); continue; }
    const k = labelKey(labelPart); const val = line.slice(colon + 1);
    if (!k) { cur.unknown.push(line); continue; }
    const nv = normVal(k, val);
    if (nv !== '') cur.f[k] = nv;
  }
  return blocks.filter((b) => Object.keys(b.f).length > 0 || b.unknown.length === 0 && false).map((b) => {
    if (b.f.c === 'אזרח') delete b.f.r;
    if (!b.f.m && (b.f.vn || b.f.vt || b.f.vk)) { b.f.m = 'רכוב'; b.notes.push('סומן רכוב לפי פרטי הרכב'); }
    return b;
  });
}
export const looksLikePermit = (t) => /פורמט\s*אישור\s*כניסה|שם\s*מלא\s*[:：]|מס['׳]?\s*טלפון\s*[:：]/.test(t.replace(/\*/g, ''));
