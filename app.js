'use strict';
/* ZoRuns core: helpers, state, events, drag and drop. No account, no backend: all data lives in localStorage. */
const $ = s => document.querySelector(s), KEY = 'zoruns.v1';
const DAYS = ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];
const TYPES = {easy:'Easy run', quality:'Quality run', long:'Long run', trail:'Trail run', strength:'Strength', mobility:'Mobility', yoga:'Yoga', pilates:'Pilates', lagree:'Lagree', barre:'Barre', hike:'Hike', walk:'Walk', swim:'Swim', bike:'Bike', row:'Rowing', hiit:'HIIT / boot camp', dance:'Dance', climb:'Climbing', boxing:'Boxing', racquet:'Tennis / pickleball', team:'Team sport', sport:'Other sport', cross:'Cross-train', rest:'Rest'};
const CODE = {easy:'E', quality:'Q', long:'L', trail:'T', strength:'S', mobility:'M', yoga:'Y', pilates:'Pi', lagree:'Lg', barre:'Br', hike:'Hk', walk:'Wk', swim:'Sw', bike:'Bk', row:'Rw', hiit:'Hi', dance:'Da', climb:'Cl', boxing:'Bx', racquet:'Rq', team:'Tm', sport:'Sp', cross:'X', rest:'-'};
const RUN = ['easy', 'quality', 'long', 'trail'];
const tl = t => TYPES[t] || (t === 'weight' ? 'Weight check-in' : 'Other');
const uid = () => Math.random().toString(36).slice(2, 9);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const iso = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
const parse = s => new Date(s + 'T12:00:00');
const add = (s, n) => { const d = parse(s); d.setDate(d.getDate() + n); return iso(d); };
const monday = s => { const d = parse(s); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return iso(d); };
const today = () => iso(new Date());
const dayNum = s => Math.floor(parse(s) / 864e5);
const pick = (a, s) => a[Math.abs(Math.floor(s)) % a.length];
const DEF = () => ({plans:[], active:null, logs:[], health:[], settings:{}, equip:{}, hydration:{}, habits:{}, meals:{}, journal:{}, badges:{}, snap:null, favs:[], eaten:{}});
function load() { try { return {...DEF(), ...JSON.parse(localStorage[KEY])}; } catch { return DEF(); } }
function save() { try { localStorage[KEY] = JSON.stringify(S); } catch (e) { toast('Could not save: ' + e.message); } }
function toast(m) { const t = $('#toast'); if (!t) return; t.textContent = m; t.hidden = false; clearTimeout(toast.t); toast.t = setTimeout(() => t.hidden = true, 6000); }
const UIKEY = 'zoruns.ui';
let S = load(), ui = {tab:'plan', sel:today(), mon:today().slice(0, 7), view:'month', form:null, logEdit:null, ptab:'plans'}, restored = false;
try { const u = JSON.parse(localStorage[UIKEY] || 'null'); if (u && u.tab) { Object.assign(ui, u); restored = true; } } catch {}
function saveUI() { try { localStorage[UIKEY] = JSON.stringify({tab:ui.tab, sel:ui.sel, mon:ui.mon, view:ui.view, ptab:ui.ptab, nd:ui.nd, step:ui.step, ans:ui.ans}); } catch {} }
window.addEventListener('error', e => { try { toast('Something went wrong: ' + (e.message || 'error') + ' (' + String(e.filename || '').split('/').pop() + ':' + e.lineno + ')'); } catch {} });
const P = () => S.plans.find(p => p.id === S.active);
const findW = id => P()?.workouts.find(w => w.id === id);
function focusNow(p) { const t = today(); ui.sel = p ? (t < p.start ? p.start : t > add(p.start, p.weeks * 7 - 1) ? add(p.start, p.weeks * 7 - 1) : t) : t; ui.mon = ui.sel.slice(0, 7); }
if (navigator.storage?.persist) navigator.storage.persist();

const normParts = a => (a || []).map(x => {
  if (typeof x === 'string') x = {t:x}; const n = Math.max(1, Math.min(12, +(x.n || x.sets) || 1));
  const o = {t:String(x.t || x.text || ''), n, c:Array.isArray(x.c) && x.c.length === n ? x.c.map(Boolean) : Array(n).fill(false), v:Array.isArray(x.v) && x.v.length === n ? x.v.map(s => String(s ?? '')) : Array(n).fill(''), w:Array.isArray(x.w) && x.w.length === n ? x.w.map(s => String(s ?? '')) : Array(n).fill('')};
  if (x.ph) o.ph = x.ph; return o;
}).filter(x => x.t);
const KIND = {injury:'Injury', illness:'Illness', period:'Period'}, SEVL = ['Mild', 'Moderate', 'Severe'];
const healthEnd = e => e.end || add(e.start, Math.max(1, +e.days || 1) - 1);
const healthOn = d => S.health.filter(e => d >= e.start && d <= healthEnd(e));
const ADVICE = {
  illness:'Neck-up symptoms only (stuffy nose, mild sore throat): an easy walk or rest. Fever, chest symptoms or body aches: full rest. Return gradually and keep intensity low for a few days. Not medical advice; see a doctor if symptoms are severe.',
  injury:'Rest the area, avoid painful movement, and cross-train around it. See a clinician for sharp pain, swelling, numbness, or pain lasting over a week. Return gradually. Not medical advice.',
  period:'Train as you feel. With good energy, do the planned session. With cramps or fatigue, swap hard runs for easy ones, lighten strength, or do mobility. Hydrate and rest if you feel dizzy. Not medical advice.'
};
const healthFlag = e => `<div class="flag"><b>${KIND[e.kind]}${e.kind === 'injury' && e.area ? ': ' + esc(e.area) : ''} (${SEVL[(e.sev || 1) - 1]})</b><br>${ADVICE[e.kind]}${e.notes ? '<br><i>' + esc(e.notes) + '</i>' : ''}<br><button class="mini" data-act="resolve" data-id="${e.id}">I'm better</button> <button class="mini" data-act="delhealth" data-id="${e.id}">Remove</button></div>`;

/* ---------- Workout completion and linked log entries ---------- */
function markDone(w, on, keep) {
  w.done = on;
  if (!keep) (w.parts || []).forEach(p => p.c = p.c.map(() => on));
  if (on) {
    w.doneAt = new Date().toISOString();
    if (!S.logs.some(l => l.wid === w.id)) S.logs.push({id:uid(), wid:w.id, date:w.date, type:w.type === 'rest' ? 'other' : w.type, title:w.title, dist:w.dist || 0, mins:0, rpe:0, weight:0, notes:'', auto:true});
    syncLog(w);
  } else { delete w.doneAt; S.logs = S.logs.filter(l => l.wid !== w.id); }
}
function syncLog(w) { const l = S.logs.find(x => x.wid === w.id); if (!l || l.edited) return; const i = logInfo(w); l.mins = i.mins; l.notes = i.notes; }
function moveW(id, nd, swap) {
  const p = P(), w = p.workouts.find(x => x.id === id), old = w.date;
  if (swap) p.workouts.filter(o => o.date === nd && o.id !== id).forEach(o => { o.date = old; S.logs.filter(l => l.wid === o.id).forEach(l => l.date = old); });
  w.date = nd; S.logs.filter(l => l.wid === id).forEach(l => l.date = nd); ui.sel = nd; ui.mon = nd.slice(0, 7);
}
function swapW(a, b) { const x = findW(a), y = findW(b); if (!x || !y || x === y) return; const t = x.date; x.date = y.date; y.date = t; [x, y].forEach(w => S.logs.filter(l => l.wid === w.id).forEach(l => l.date = w.date)); }

/* ---------- Render ---------- */
function syncFields() { document.querySelectorAll('select[data-act=typesel]').forEach(s => { const f = s.closest('form'); f.querySelectorAll('[data-for]').forEach(g => g.hidden = !g.dataset.for.split(',').includes(s.value)); }); }
function render() {
  if (ui.tab === 'new' && !ui.ans) ui.ans = {start:today(), len:12};
  const v = {plan:vPlan, log:vLog, progress:vProg, nutrition:vNut, journal:vJour, profile:vProf, new:vNew}[ui.tab];
  $('#app').innerHTML = v(); $('#sheet').innerHTML = ui.form ? sheetHtml() : ''; document.body.classList.toggle('noscroll', !!ui.form); document.querySelectorAll('form').forEach(f => f.noValidate = true); syncFields(); saveUI(); if (ui.focusDay) { const el = document.getElementById('md-' + ui.focusDay); ui.focusDay = null; el?.scrollIntoView({behavior:'smooth', block:'start'}); }
  document.querySelectorAll('nav button').forEach(b => b.classList.toggle('on', b.dataset.tab === ui.tab));
}
const forms = {};
const actions = {
  tab: b => { ui.tab = b.dataset.tab; ui.form = null; ui.logEdit = null; scrollTo(0, 0); },
  sel: b => { ui.sel = b.dataset.date; ui.mon = ui.sel.slice(0, 7); ui.focusDay = ui.sel; },
  mon: b => { const d = parse(ui.mon + '-01'); d.setMonth(d.getMonth() + +b.dataset.d); ui.mon = iso(d).slice(0, 7); ui.sel = ui.mon === today().slice(0, 7) ? today() : ui.mon + '-01'; },
  wk: b => { ui.sel = add(ui.sel, +b.dataset.d); ui.mon = ui.sel.slice(0, 7); },
  view: b => { ui.view = b.dataset.v; }, today: () => focusNow(P()),
  done: b => { const w = findW(b.dataset.id); if (w.done) { markDone(w, false, true); return; } const n = (w.parts || []).length; if (n && !w.parts.some(x => x.c.some(Boolean))) { toast('Check what you did first, or tap Check all.'); return true; } markDone(w, true, true); const tot = w.parts.reduce((a, x) => a + x.c.length, 0), dn = w.parts.reduce((a, x) => a + x.c.filter(Boolean).length, 0); if (n && dn < tot) toast(`Saved ${dn} of ${tot}. Partial counts. Showing up is the win.`); },
  checkall: b => { const w = findW(b.dataset.id); (w.parts || []).forEach(x => x.c = x.c.map(() => true)); },
  feel: b => { const w = findW(b.dataset.id); w.feel = b.dataset.v; },
  del: b => { const p = P(); p.workouts = p.workouts.filter(w => w.id !== b.dataset.id); S.logs = S.logs.filter(l => l.wid !== b.dataset.id); },
  addform: () => { ui.form = 'add'; }, healthform: () => { ui.form = 'health'; }, cancel: () => { ui.form = null; ui.logEdit = null; },
  logform: b => { ui.logEdit = b.dataset.id; ui.form = 'log'; }, dellog: b => { const l = S.logs.find(x => x.id === b.dataset.id), p = P(), w = l?.wid && p?.workouts.find(x => x.id === l.wid); if (w && w.meta?.manual) p.workouts = p.workouts.filter(x => x !== w); else if (w && w.done) { markDone(w, false, true); } S.logs = S.logs.filter(x => x.id !== b.dataset.id); },
  use: b => { S.active = b.dataset.id; focusNow(P()); ui.tab = 'plan'; },
  delplan: b => { if (!confirm('Delete this plan?')) return; S.plans = S.plans.filter(p => p.id !== b.dataset.id); if (S.active === b.dataset.id) S.active = S.plans[0]?.id || null; },
  export: () => { download('zoruns-backup.json', JSON.stringify(S), 'application/json'); return true; }
};
async function step(fn) { try { await fn(); } catch (err) { toast('Error: ' + err.message); } afterChange(); save(); render(); }
document.addEventListener('click', e => {
  const b = e.target.closest('[data-act]'); if (!b || !actions[b.dataset.act]) return;
  (async () => { let skip = false; try { skip = (await actions[b.dataset.act](b)) === true; } catch (err) { toast('Error: ' + err.message); } if (!skip) { afterChange(); save(); render(); } })();
});
document.addEventListener('change', e => {
  const t = e.target, a = t.dataset.act;
  if (a === 'typesel') syncFields();
  if (a === 'move' && t.value) step(() => { const w = findW(t.dataset.id); /^[+-]/.test(t.value) ? moveW(w.id, add(w.date, +t.value), true) : moveW(w.id, t.value, true); });
  if (a === 'part') step(() => {
    const w = findW(t.dataset.id); w.parts[+t.dataset.p].c[+t.dataset.s] = t.checked;
    const all = w.parts.every(x => x.c.every(Boolean)), any = w.parts.some(x => x.c.some(Boolean)); if (all && !w.done) markDone(w, true, true); else if (w.done && !any) markDone(w, false, true); else if (w.done) syncLog(w);
  });
  if (a === 'pw') { const w = findW(t.dataset.id); w.parts[+t.dataset.p].w[+t.dataset.s] = t.value.trim(); if (w.done) syncLog(w); save(); }
  if (a === 'pv') { const w = findW(t.dataset.id); w.parts[+t.dataset.p].v[+t.dataset.s] = t.value.trim(); if (w.done) syncLog(w); save(); }
  if (a === 'import' && t.files[0]) t.files[0].text().then(x => { try { S = {...DEF(), ...JSON.parse(x)}; save(); render(); } catch { toast('Invalid backup file'); } });
});
document.addEventListener('submit', async e => {
  const f = e.target, h = f.dataset.form && forms[f.dataset.form]; if (!h) return; e.preventDefault();
  if (e.submitter) e.submitter.disabled = true; await step(() => h(f, new FormData(f)));
});

/* ---------- Drag and drop (touch and mouse): drag a grip or calendar chip onto a day to move, onto a workout to swap ---------- */
let drag = null;
const dropAt = (x, y) => document.elementFromPoint(x, y)?.closest('[data-drop-w],[data-drop]');
const clearOver = () => document.querySelectorAll('.over').forEach(x => x.classList.remove('over'));
document.addEventListener('pointerdown', e => {
  const h = e.target.closest('[data-drag]'); if (!h || !findW(h.dataset.drag)) return;
  e.preventDefault(); drag = {id:h.dataset.drag, x:e.clientX, y:e.clientY, moved:false, pid:e.pointerId}; h.setPointerCapture?.(e.pointerId);
});
document.addEventListener('pointermove', e => {
  if (!drag || e.pointerId !== drag.pid) return;
  if (!drag.moved) { if (Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 8) return; drag.moved = true; drag.ghost = document.createElement('div'); drag.ghost.className = 'ghost'; drag.ghost.textContent = (findW(drag.id)?.title || 'Workout').slice(0, 28); document.body.appendChild(drag.ghost); document.body.classList.add('dragging'); }
  drag.ghost.style.left = e.clientX + 'px'; drag.ghost.style.top = e.clientY + 'px'; clearOver(); dropAt(e.clientX, e.clientY)?.classList.add('over');
  if (e.clientY < 80) scrollBy(0, -14); else if (e.clientY > innerHeight - 140) scrollBy(0, 14);
});
function endDrag(e, cancel) {
  if (!drag || e.pointerId !== drag.pid) return; const d = drag; drag = null; document.body.classList.remove('dragging'); clearOver();
  if (!d.moved) return; d.ghost.remove(); if (cancel) return;
  const t = dropAt(e.clientX, e.clientY); if (!t) return;
  step(() => { if (t.dataset.dropW) { swapW(d.id, t.dataset.dropW); toast('Swapped.'); } else { const n = P().workouts.filter(o => o.date === t.dataset.drop && o.id !== d.id).length; moveW(d.id, t.dataset.drop, true); toast(n ? 'Swapped days.' : 'Moved to ' + t.dataset.drop.slice(5) + '.'); } });
}
document.addEventListener('pointerup', e => endDrag(e, false)); document.addEventListener('pointercancel', e => endDrag(e, true));
addEventListener('DOMContentLoaded', () => { S.plans.forEach(ensureParts); if (!restored || !ui.sel) focusNow(P()); if (ui.tab === 'new' && !ui.ans) ui.tab = 'plan'; render(); afterChange(); save(); greet(); });
