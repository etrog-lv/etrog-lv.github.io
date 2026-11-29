import { parsePermits, looksLikePermit } from './parse.js';
const API = '';
const $ = (id) => document.getElementById(id);
const st = { c: '', m: '', vk: '', e: 'לא נדרש ליווי' };
const segSet = {};
function seg(id, key, after) {
  const el = $(id);
  segSet[key] = (v) => { st[key] = v; el.querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', String(x.dataset.v === v))); after && after(); };
  el.querySelectorAll('button').forEach((b) => b.addEventListener('click', () => {
    st[key] = b.dataset.v; el.querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', String(x === b))); after && after();
  }));
}
function sync() {
  $('rankBox').classList.toggle('hide', st.c !== 'חייל');
  $('carBox').classList.toggle('hide', st.m !== 'רכוב');
}
seg('segC', 'c', sync); seg('segM', 'm', sync); seg('segVk', 'vk'); seg('segE', 'e');
const toMin = (t) => { const [h, m] = t.split(':').map(Number); return h * 60 + m; };
const rangeBad = () => toMin($('to').value) <= toMin($('from').value);
function rangeUpdate() {
  const box = document.getElementById('trng'); if (!box || !$('from') || !$('to')) return;
  const d = toMin($('to').value) - toMin($('from').value);
  box.classList.toggle('bad', d <= 0);
  box.textContent = d <= 0 ? 'שעת הסיום חייבת להיות אחרי שעת ההתחלה' : ''; box.classList.toggle('hide', d > 0);
}
function parseTyped(s) {
  const d = String(s).replace(/\D/g, '');
  if (d.length < 3 || d.length > 4) return null;
  const h = Number(d.slice(0, d.length - 2)), m = Number(d.slice(-2));
  return h > 23 || m > 59 ? null : String(h).padStart(2, '0') + ':' + String(m).padStart(2, '0');
}
function timeBox(el) {
  let cur = el.dataset.v;
  const sel = document.createElement('select'); sel.setAttribute('aria-label', el.id === 'from' ? 'משעה' : 'עד שעה');
  const mk = (v, t) => { const o = document.createElement('option'); o.value = v; o.textContent = t || v; return o; };
  for (let m = 0; m < 1440; m += 30) { const v = String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0'); sel.appendChild(mk(v)); }
  const other = mk('__c', 'אחרת…'); sel.appendChild(other);
  const typed = document.createElement('div'); typed.className = 'ttyped hide';
  const inp = document.createElement('input'); inp.setAttribute('inputmode', 'numeric'); inp.setAttribute('dir', 'ltr'); inp.setAttribute('maxlength', '5'); inp.placeholder = '1745'; inp.setAttribute('aria-label', 'שעה מדויקת, 4 ספרות');
  const ok = document.createElement('button'); ok.type = 'button'; ok.className = 'btn sm'; ok.textContent = 'אישור'; ok.disabled = true;
  const no = document.createElement('button'); no.type = 'button'; no.className = 'btn sm sec'; no.textContent = 'ביטול';
  typed.append(inp, ok, no);
  el.innerHTML = ''; el.append(sel, typed);
  const setVal = (v) => {
    if (!/^\d{2}:\d{2}$/.test(v)) return;
    if (![...sel.options].some((o) => o.value === v)) { const o = mk(v, v + ' (מדויק)'); const after = [...sel.options].find((x) => x.value !== '__c' && x.value > v); sel.insertBefore(o, after || other); }
    sel.value = v; cur = v; typed.classList.add('hide'); rangeUpdate();
  };
  setVal(cur);
  sel.addEventListener('change', (ev) => {
    if (sel.value === '__c') { ev.stopPropagation(); inp.value = ''; ok.disabled = true; typed.classList.remove('hide'); inp.focus(); return; }
    cur = sel.value; typed.classList.add('hide'); rangeUpdate();
  });
  inp.addEventListener('input', () => { ok.disabled = !parseTyped(inp.value); });
  const confirm = () => { const v = parseTyped(inp.value); if (!v) return; setVal(v); el.dispatchEvent(new Event('change', { bubbles: true })); };
  ok.addEventListener('click', confirm);
  inp.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); confirm(); } });
  no.addEventListener('click', () => { sel.value = cur; typed.classList.add('hide'); });
  Object.defineProperty(el, 'value', { get: () => cur, set: (v) => setVal(v) });
}
timeBox($('from')); timeBox($('to'));
{ const r = document.createElement('div'); r.id = 'trng'; r.className = 'trng'; r.setAttribute('role', 'status'); $('to').closest('.row2').insertAdjacentElement('afterend', r); rangeUpdate(); }
const today = new Date(Date.now() + 2 * 3600e3).toISOString().slice(0, 10);
$('d').min = today;
const MSG = { date: 'בחר תאריך תקין', past_date: 'התאריך כבר עבר', date_far: 'התאריך רחוק מדי', time: 'שעות לא תקינות', n: 'חסר שם מלא', p: 'חסר טלפון', i: 'חסר מספר אישי / ת״ז', c: 'בחר אזרח או חייל', r: 'חסרה דרגה', m: 'בחר רגלי או רכוב', vn: 'חסר מספר רכב' };
$('form').addEventListener('submit', async (ev) => {
  ev.preventDefault(); $('err').textContent = '';
  if (need.year || need.time) { $('err').textContent = 'צריך לאשר את התאריך שנבחר אוטומטית לפני השליחה.'; $('cbox').scrollIntoView({ block: 'center' }); return; }
  if (rangeBad()) { $('err').textContent = 'שעת הסיום חייבת להיות אחרי שעת ההתחלה.'; $('trng').scrollIntoView({ block: 'center' }); return; }
  const body = { d: $('d').value, from: $('from').value, to: $('to').value, n: $('n').value, p: $('p').value, c: st.c, r: $('r').value, s: $('s').value, i: $('i').value, m: st.m, vk: st.vk, vn: $('vn').value, vt: $('vt').value, u: $('u').value, e: st.e, w: $('w').value, website: $('website').value };
  $('go').disabled = true; $('go').textContent = 'שולח...';
  try {
    const r = await fetch(API + '/api/submit', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    const j = await r.json();
    if (j.ok && queue.length) { const nx = queue.shift(); load(nx); $('pmsg').textContent = 'נשלח. נטענה ההודעה הבאה: ' + $('pmsg').textContent; }
    else if (j.ok) { $('form').classList.add('hide'); $('done').classList.remove('hide'); $('doneName').textContent = body.n; window.scrollTo(0, 0); }
    else if (j.error === 'invalid') $('err').textContent = (j.fields || []).map((f) => MSG[f] || f).join(' · ');
    else if (j.error === 'rate') $('err').textContent = 'יותר מדי הגשות בשעה האחרונה. נסה שוב מאוחר יותר.';
    else $('err').textContent = 'השליחה נכשלה. נסה שוב.';
  } catch { $('err').textContent = 'אין חיבור. נסה שוב.'; }
  $('go').disabled = false; $('go').textContent = 'שלח לאישור';
});
$('again').addEventListener('click', () => {
  ['n', 'p', 'r', 's', 'i', 'vn', 'vt'].forEach((k) => ($(k).value = ''));
  st.c = ''; st.m = ''; st.vk = ''; document.querySelectorAll('#segC button,#segM button,#segVk button').forEach((b) => b.setAttribute('aria-pressed', 'false')); sync();
  $('form').classList.remove('hide'); $('done').classList.add('hide'); window.scrollTo(0, 0);
});

// ---- paste ----
const LABEL = { d: 'תאריך', from: 'משעה', to: 'עד שעה', n: 'שם', p: 'טלפון', c: 'אזרח/חייל', r: 'דרגה', s: 'סיווג', i: 'מספר אישי / ת״ז', m: 'רגלי/רכוב', vk: 'רכב צבאי/אזרחי', vn: 'מספר רכב', vt: 'סוג וצבע רכב', u: 'יחידה', e: 'ליווי', w: 'סיבת הגעה' };
let queue = [], pending = null;
const formHasData = () => ['n', 'p', 'i', 'r', 's', 'vn', 'vt'].some((k) => $(k).value.trim()) || st.c || st.m;
function setForm(f) {
  for (const k of ['n', 'p', 'r', 's', 'i', 'vn', 'vt', 'u', 'w']) $(k).value = f[k] ?? (k === 'u' ? 'בה״ד 15' : k === 'w' ? 'הרצאה לקורס אתרוג' : '');
  if (f.d) $('d').value = f.d;
  if (f.from) $('from').value = f.from; if (f.to) $('to').value = f.to;
  segSet.c(f.c || ''); segSet.m(f.m || ''); segSet.vk(f.vk || ''); segSet.e(f.e || 'לא נדרש ליווי');
  sync();
  if (f.u && f.u !== 'בה״ד 15' || f.w && f.w !== 'הרצאה לקורס אתרוג' || f.e === 'נדרש ליווי') document.querySelector('#form details').open = true;
}
function report(b, idx, total) {
  const miss = [];
  if (!b.f.d) miss.push('תאריך'); if (!b.f.n) miss.push('שם'); if (!b.f.p) miss.push('טלפון'); if (!b.f.c) miss.push('אזרח/חייל'); if (b.f.c === 'חייל' && !b.f.r) miss.push('דרגה'); if (!b.f.i) miss.push('מספר אישי / ת״ז'); if (!b.f.m) miss.push('רגלי/רכוב'); if (b.f.m === 'רכוב' && !b.f.vn) miss.push('מספר רכב');
  const n = Object.keys(b.f).filter((k) => b.f[k] !== '').length;
  let t = `מולאו ${n} שדות` + (total > 1 ? ` · הודעה ${idx} מתוך ${total}` : '') + '.';
  if (b.f.d) t += ` תאריך: ${b.f.d.split('-').reverse().join('/')}`;
  if (b.notes.length) t += ' · ' + b.notes.join(' · ');
  if (miss.length) t += ' · חסר: ' + miss.join(', ');
  if (b.unknown.length) t += ' · שורות שלא זוהו: ' + b.unknown.join(' | ');
  $('pmsg').textContent = t; $('pmsg').className = 'pmsg' + (miss.length ? ' warn' : ' ok');
}
const need = { year: false, time: false };
const fmtD = (iso) => iso.split('-').reverse().join('/');
function syncNeed() {
  const on = need.year || need.time;
  $('cbox').classList.toggle('hide', !on);
  if (!on) return;
  const parts = [];
  if (need.year) parts.push(`השנה לא צוינה בהודעה. נבחר ${fmtD($('d').value)}. בדוק או שנה את התאריך.`);
  if (need.time) parts.push(`לא צוינו שעות בהודעה. הוגדר ${$('from').value}-${$('to').value}. בדוק או שנה.`);
  $('ctxt').textContent = parts.join(' ');
}
$('d').addEventListener('input', () => { need.year = false; syncNeed(); });
$('d').addEventListener('change', () => { need.year = false; syncNeed(); });
['from', 'to'].forEach((id) => $(id).addEventListener('change', () => { need.time = false; syncNeed(); }));
$('cok').onclick = () => { need.year = false; need.time = false; syncNeed(); };
let total = 0, shown = 0;
function load(b) { setForm(b.f); need.year = !!b.flags.year; need.time = false; syncNeed(); shown++; report(b, shown, total); window.scrollTo?.({ top: $('form').offsetTop - 10, behavior: 'smooth' }); }
function handleText(text) {
  const blocks = parsePermits(text);
  if (!blocks.length) { $('pmsg').textContent = 'לא זוהו שדות בהודעה. בדוק שההודעה בפורמט אישור כניסה.'; $('pmsg').className = 'pmsg warn'; return; }
  const go = () => { queue = blocks.slice(1); total = blocks.length; shown = 0; load(blocks[0]); $('pconf').classList.add('hide'); pending = null; };
  if (formHasData()) { pending = go; $('pconf').classList.remove('hide'); $('pmsg').textContent = ''; } else go();
}
$('pyes').onclick = () => pending && pending(); $('pno').onclick = () => { pending = null; $('pconf').classList.add('hide'); };
$('pt').addEventListener('paste', () => setTimeout(() => { const t = $('pt').value; if (looksLikePermit(t)) { handleText(t); $('pt').value = ''; } }, 50));
$('pt').addEventListener('input', () => { const t = $('pt').value; if (t.length > 40 && looksLikePermit(t)) { handleText(t); $('pt').value = ''; } });
$('clipBtn').onclick = async () => {
  try { const t = await Promise.race([navigator.clipboard.readText(), new Promise((_, rej) => setTimeout(() => rej(new Error('clip-timeout')), 4000))]); if (!t.trim()) { $('pmsg').textContent = 'הלוח ריק.'; $('pmsg').className = 'pmsg warn'; return; } handleText(t); }
  catch { $('pmsg').textContent = 'הדפדפן לא אישר קריאה מהלוח. הדבק בתיבה שהופיעה מתחת לכותרת (הדבקה רגילה).'; $('pmsg').className = 'pmsg warn'; $('pbox').classList.remove('hide'); $('pt').focus(); }
};
window.__loadNext = () => { if (queue.length) load(queue.shift()); };
