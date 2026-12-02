'use strict';
/* ZoRuns core: state, helpers, plan calendar, log. No account, no backend: all data lives in localStorage. */
const $ = s => document.querySelector(s), KEY = 'zoruns.v1';
const DAYS = ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];
const TYPES = {easy:'Easy run', quality:'Quality run', long:'Long run', strength:'Strength', mobility:'Mobility', yoga:'Yoga', cross:'Cross-train', rest:'Rest'};
const CODE = {easy:'E', quality:'Q', long:'L', strength:'S', mobility:'M', yoga:'Y', cross:'X', rest:'-'};
const RUN = ['easy', 'quality', 'long'];
const tl = t => TYPES[t] || 'Other';
const uid = () => Math.random().toString(36).slice(2, 9);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const iso = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
const parse = s => new Date(s + 'T12:00:00');
const add = (s, n) => { const d = parse(s); d.setDate(d.getDate() + n); return iso(d); };
const monday = s => { const d = parse(s); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return iso(d); };
const today = () => iso(new Date());
const dayNum = s => Math.floor(parse(s) / 864e5);
const pick = (a, s) => a[Math.abs(s) % a.length];
const DEF = () => ({plans:[], active:null, logs:[], health:[], settings:{}, equip:{}, hydration:{}, habits:{}, meals:{}, journal:{}});
function load() { try { return {...DEF(), ...JSON.parse(localStorage[KEY])}; } catch { return DEF(); } }
function save() { try { localStorage[KEY] = JSON.stringify(S); } catch (e) { toast('Could not save: ' + e.message); } }
function toast(m) { const t = $('#toast'); if (!t) return; t.textContent = m; t.hidden = false; clearTimeout(toast.t); toast.t = setTimeout(() => t.hidden = true, 5000); }
let S = load(), ui = {tab:'plan', sel:today(), mon:today().slice(0, 7), view:'month', form:null, logEdit:null};
const P = () => S.plans.find(p => p.id === S.active);
const findW = id => P()?.workouts.find(w => w.id === id);
function focusNow(p) { const t = today(); ui.sel = p ? (t < p.start ? p.start : t > add(p.start, p.weeks * 7 - 1) ? add(p.start, p.weeks * 7 - 1) : t) : t; ui.mon = ui.sel.slice(0, 7); }
if (navigator.storage?.persist) navigator.storage.persist();

const normParts = a => (a || []).map(x => { if (typeof x === 'string') x = {t:x}; const n = Math.max(1, Math.min(12, +(x.n || x.sets) || 1)); return {t:String(x.t || x.text || ''), n, c:Array.isArray(x.c) && x.c.length === n ? x.c.map(Boolean) : Array(n).fill(false)}; }).filter(x => x.t);
const KIND = {injury:'Injury', illness:'Illness', period:'Period'}, SEVL = ['Mild', 'Moderate', 'Severe'];
const healthEnd = e => e.end || add(e.start, Math.max(1, +e.days || 1) - 1);
const healthOn = d => S.health.filter(e => d >= e.start && d <= healthEnd(e));
const ADVICE = {
  illness:'Neck-up symptoms only (stuffy nose, mild sore throat): an easy walk or rest. Fever, chest symptoms or body aches: full rest. Return gradually and keep intensity low for a few days. Not medical advice; see a doctor if symptoms are severe.',
  injury:'Rest the area, avoid painful movement, and cross-train around it. See a clinician for sharp pain, swelling, numbness, or pain lasting over a week. Return gradually. Not medical advice.',
  period:'Train as you feel. With good energy, do the planned session. With cramps or fatigue, swap hard runs for easy ones, lighten strength, or do mobility. Hydrate and rest if you feel dizzy. Not medical advice.'
};
const healthFlag = e => `<div class="flag"><b>${KIND[e.kind]}${e.kind === 'injury' && e.area ? ': ' + esc(e.area) : ''} (${SEVL[(e.sev || 1) - 1]})</b><br>${ADVICE[e.kind]}${e.notes ? '<br><i>' + esc(e.notes) + '</i>' : ''}</div>`;

function markDone(w, on, keep) {
  w.done = on;
  if (!keep) (w.parts || []).forEach(p => p.c = p.c.map(() => on));
  if (on) { if (!S.logs.some(l => l.wid === w.id)) S.logs.push({id:uid(), wid:w.id, date:w.date, type:w.type === 'rest' ? 'other' : w.type, title:w.title, dist:w.dist || 0, mins:0, rpe:0, weight:0, notes:'', auto:true}); }
  else S.logs = S.logs.filter(l => l.wid !== w.id);
}

const WITTY = [
  'No plan yet. Bold strategy: hoping fitness arrives by osmosis. Let us build one instead.',
  'Your future self left a note: "please make a plan." They were very polite about it.',
  'This calendar is emptier than a gym on Super Bowl Sunday. Let us put some sneakers on it.',
  'Running without a plan is just chasing buses with extra steps.',
  'A goal without a plan is a wish wearing good shoes. Time to lace up.',
  'Your couch has had a great run. Time to give it some competition.'
];

/* ---------- Plan (calendar) view ---------- */
function vPlan() {
  const p = P();
  if (!p) return `<h2>Current plan</h2><div class="quip">${pick(WITTY, dayNum(today()))}</div><button data-act="newplan">Create my plan</button>`;
  let h = `<h2>${esc(p.name)}</h2><div class="row"><button data-act="addform">+ Workout</button><button data-act="healthform">Report injury / illness</button></div>`;
  if (ui.form === 'add') h += addForm(); if (ui.form === 'health') h += healthForm();
  h += `<div class="row seg"><button class="${ui.view === 'month' ? 'on' : ''}" data-act="view" data-v="month">Month</button><button class="${ui.view === 'week' ? 'on' : ''}" data-act="view" data-v="week">Week</button><button data-act="today">Today</button></div>`;
  if (ui.view === 'month') {
    const label = parse(ui.mon + '-01').toLocaleString('default', {month:'long', year:'numeric'}), idx = {};
    p.workouts.forEach(w => (idx[w.date] = idx[w.date] || []).push(w));
    const first = monday(ui.mon + '-01'), lead = (parse(ui.mon + '-01').getDay() + 6) % 7, dim = new Date(+ui.mon.slice(0, 4), +ui.mon.slice(5, 7), 0).getDate(), rows = Math.ceil((lead + dim) / 7);
    h += `<div class="row"><button data-act="mon" data-d="-1">◀</button><b>${label}</b><button data-act="mon" data-d="1">▶</button></div><div class="cal">${DAYS.map(d => `<div class="h">${d}</div>`).join('')}`;
    for (let i = 0; i < rows * 7; i++) {
      const d = add(first, i), ws = idx[d] || [];
      h += `<button class="cell ${d.slice(0, 7) === ui.mon ? '' : 'out'} ${d === today() ? 'today' : ''} ${d === ui.sel ? 'sel' : ''}" data-act="sel" data-date="${d}"><span>${+d.slice(8)}</span><span class="tags">${ws.map(w => CODE[w.type] + (w.done ? '✓' : '')).join(' ')}</span>${healthOn(d).length ? '<i>!</i>' : ''}</button>`;
    }
    h += `</div><p class="muted">E easy, Q quality, L long, S strength, M mobility, Y yoga, X cross-train, ✓ done, ! health note</p>` + dayHtml(p, ui.sel);
  } else {
    const mon = monday(ui.sel);
    h += `<div class="row"><button data-act="wk" data-d="-7">◀</button><b>Week of ${mon.slice(5)}</b><button data-act="wk" data-d="7">▶</button></div>`;
    for (let i = 0; i < 7; i++) h += dayHtml(p, add(mon, i));
  }
  return h + planNotes(p) + exportPanel();
}
function planNotes(p) {
  const wk = Math.floor((parse(monday(ui.sel)) - parse(p.start)) / 6048e5) + 1;
  return (p.summary ? `<details><summary>Coach overview</summary><p>${esc(p.summary)}</p></details>` : '')
    + (p.nutrition?.length ? `<details><summary>Nutrition guidance</summary><ul>${p.nutrition.map(n => `<li>${esc(n)}</li>`).join('')}</ul></details>` : '')
    + (p.weekNotes?.[wk] ? `<p><b>Week ${wk} focus:</b> ${esc(p.weekNotes[wk])}</p>` : '');
}
const exportPanel = () => `<details><summary>Export to calendar</summary><label>What to export</label><select id="xs"><option value="week">The week I'm viewing</option><option value="month">The month I'm viewing</option><option value="plan">The whole plan</option></select><label>Start time (leave blank for all-day events)</label><input type="time" id="xt" value="${esc(S.settings.exportTime)}"><button data-act="ics">Download calendar file (.ics)</button><p class="muted">Google Calendar: calendar.google.com, Settings, Import and export, choose the file. Apple Calendar: open the downloaded file and pick a calendar (on iPhone, tap the file, then Add All).</p></details>`;
function dayHtml(p, date) {
  const ws = p.workouts.filter(w => w.date === date);
  return `<section class="day ${date === today() ? 'today' : ''}"><b>${DAYS[(parse(date).getDay() + 6) % 7]} ${date.slice(5)}</b>${healthOn(date).map(healthFlag).join('')}${ws.map(wHtml).join('') || '<p class="muted">Nothing planned</p>'}</section>`;
}
const partsHtml = w => (w.parts || []).length ? `<ul class="parts">${w.parts.map((x, i) => `<li><span>${esc(x.t)}</span><span class="cb">${x.c.map((c, s) => `<input type="checkbox" data-act="part" data-id="${w.id}" data-p="${i}" data-s="${s}" ${c ? 'checked' : ''}>`).join('')}</span></li>`).join('')}</ul>` : '';
function wHtml(w) {
  const mon = monday(w.date), opts = DAYS.map((d, i) => `<option value="${add(mon, i)}">${d} ${add(mon, i).slice(5)}</option>`).join('');
  return `<div class="card ${w.done ? 'done' : ''}"><b>${w.done ? '✓ ' : ''}${esc(w.title)}</b> <span class="muted">(${tl(w.type)})</span>${w.note ? `<div class="flag">${esc(w.note)}</div>` : ''}<p>${esc(w.desc)}</p>${partsHtml(w)}
  <button data-act="done" data-id="${w.id}">${w.done ? 'Undo' : 'Mark done'}</button> ${w.type === 'yoga' ? `<button data-act="fresh" data-id="${w.id}">Fresh flow</button> ` : ''}<button data-act="del" data-id="${w.id}">Delete</button>
  <select data-act="move" data-id="${w.id}"><option value="">Move or swap to…</option>${opts}<option value="+7">Next week, same day</option><option value="-7">Previous week, same day</option></select></div>`;
}
const addForm = () => `<form data-form="add" class="card"><b>Add a workout</b><label>Date</label><input type="date" name="date" value="${ui.sel}"><label>Type</label><select name="type">${Object.keys(TYPES).map(k => `<option value="${k}">${TYPES[k]}</option>`).join('')}</select><label>Title</label><input type="text" name="title"><label>Distance (mi, optional)</label><input type="number" step="0.1" name="dist"><label>Description</label><input type="text" name="desc"><label>Steps, one per line (add " x3" at the end for 3 checkboxes)</label><textarea name="parts" rows="4"></textarea><button>Add</button> <button type="button" data-act="cancel">Cancel</button></form>`;

/* ---------- Log (history) view ---------- */
function vLog() {
  const logs = [...S.logs].sort((a, b) => b.date.localeCompare(a.date));
  let h = `<h2>Workout history</h2><button data-act="logform" data-id="new">+ Manual entry</button><p class="muted">Finished workouts on your plan land here automatically. Tap Edit to add time, effort or notes.</p>`;
  if (ui.logEdit) h += logForm(ui.logEdit === 'new' ? {date:today(), type:'easy'} : S.logs.find(l => l.id === ui.logEdit) || {});
  return h + (logs.map(l => `<div class="card"><b>${l.date}</b> ${esc(l.title || tl(l.type))} <span class="muted">(${tl(l.type)})</span><br>${[l.dist ? l.dist + ' mi' : '', l.mins ? l.mins + ' min' : '', l.rpe ? 'effort ' + l.rpe + '/10' : '', l.weight ? 'weight ' + l.weight : ''].filter(Boolean).join(' · ')}${l.notes ? '<br>' + esc(l.notes) : ''}${l.auto && !l.mins ? '<br><span class="muted">Add time for pace stats</span>' : ''}<br><button data-act="logform" data-id="${l.id}">Edit</button> <button data-act="dellog" data-id="${l.id}">Delete</button></div>`).join('') || '<p class="muted">Nothing logged yet.</p>');
}
const logForm = l => `<form data-form="log" class="card"><b>${l.id ? 'Edit entry' : 'New entry'}</b><input type="hidden" name="id" value="${esc(l.id)}"><label>Date</label><input type="date" name="date" value="${esc(l.date)}"><label>Type</label><select name="type">${Object.keys(TYPES).filter(k => k !== 'rest').concat('other').map(k => `<option value="${k}" ${k === l.type ? 'selected' : ''}>${tl(k)}</option>`).join('')}</select><label>Title</label><input type="text" name="title" value="${esc(l.title)}"><label>Distance (mi)</label><input type="number" step="0.01" name="dist" value="${l.dist || ''}"><label>Duration (min)</label><input type="number" step="0.1" name="mins" value="${l.mins || ''}"><label>Effort (1-10)</label><input type="number" min="1" max="10" name="rpe" value="${l.rpe || ''}"><label>Body weight (optional)</label><input type="number" step="0.1" name="weight" value="${l.weight || ''}"><label>Notes</label><textarea name="notes">${esc(l.notes)}</textarea><button>Save</button> <button type="button" data-act="cancel">Cancel</button></form>`;

/* ---------- Rendering and events ---------- */
function render() {
  const v = {plan:vPlan, log:vLog, progress:vProg, nutrition:vNut, journal:vJour, profile:vProf, new:vNew}[ui.tab];
  $('#app').innerHTML = v();
  document.querySelectorAll('nav button').forEach(b => b.classList.toggle('on', b.dataset.tab === ui.tab));
}
const actions = {
  tab: b => { ui.tab = b.dataset.tab; ui.form = null; ui.logEdit = null; scrollTo(0, 0); },
  sel: b => { ui.sel = b.dataset.date; ui.mon = ui.sel.slice(0, 7); },
  mon: b => { const d = parse(ui.mon + '-01'); d.setMonth(d.getMonth() + +b.dataset.d); ui.mon = iso(d).slice(0, 7); ui.sel = ui.mon === today().slice(0, 7) ? today() : ui.mon + '-01'; },
  wk: b => { ui.sel = add(ui.sel, +b.dataset.d); ui.mon = ui.sel.slice(0, 7); },
  view: b => { ui.view = b.dataset.v; },
  today: () => focusNow(P()),
  done: b => { const w = findW(b.dataset.id); markDone(w, !w.done); },
  del: b => { const p = P(); p.workouts = p.workouts.filter(w => w.id !== b.dataset.id); S.logs = S.logs.filter(l => l.wid !== b.dataset.id); },
  addform: () => { ui.form = 'add'; }, healthform: () => { ui.form = 'health'; }, cancel: () => { ui.form = null; ui.logEdit = null; },
  logform: b => { ui.logEdit = b.dataset.id; }, dellog: b => { S.logs = S.logs.filter(l => l.id !== b.dataset.id); },
  use: b => { S.active = b.dataset.id; focusNow(P()); ui.tab = 'plan'; },
  delplan: b => { if (!confirm('Delete this plan?')) return; S.plans = S.plans.filter(p => p.id !== b.dataset.id); if (S.active === b.dataset.id) S.active = S.plans[0]?.id || null; },
  export: () => { download('zoruns-backup.json', JSON.stringify(S), 'application/json'); return true; },
  ics: () => {
    const p = P(), sc = $('#xs').value, tm = $('#xt').value; S.settings.exportTime = tm; save();
    const mon = monday(ui.sel), ws = p.workouts.filter(w => sc === 'plan' || (sc === 'week' ? w.date >= mon && w.date <= add(mon, 6) : w.date.slice(0, 7) === ui.mon));
    if (!ws.filter(w => w.type !== 'rest').length) { toast('Nothing to export for that range.'); return true; }
    download(`zoruns-${sc}.ics`, icsFor(p, ws, tm), 'text/calendar'); toast(`Exported ${ws.length} workouts. Open the file to add them to your calendar.`); return true;
  }
};
const forms = {
  add: (f, d) => {
    const parts = d.get('parts').split('\n').map(s => s.trim()).filter(Boolean).map(s => { const m = s.match(/^(.*?)\s+[x×]\s*(\d{1,2})$/i); return m ? {t:m[1], n:+m[2]} : {t:s}; });
    P().workouts.push({id:uid(), date:d.get('date'), type:d.get('type'), title:d.get('title') || tl(d.get('type')), desc:d.get('desc'), dist:+d.get('dist') || 0, done:false, parts:normParts(parts), meta:{}});
    ui.sel = d.get('date'); ui.mon = ui.sel.slice(0, 7); ui.form = null;
  },
  log: (f, d) => {
    const n = k => +d.get(k) || 0, old = S.logs.find(l => l.id === d.get('id')), l = {...old, id:old?.id || uid(), date:d.get('date'), type:d.get('type'), title:d.get('title'), dist:n('dist'), mins:n('mins'), rpe:n('rpe'), weight:n('weight'), notes:d.get('notes')};
    if (old) Object.assign(old, l); else S.logs.push(l); ui.logEdit = null;
  },
  settings: (f, d) => { S.settings.key = d.get('key').trim(); S.settings.proxy = d.get('proxy').trim(); toast('Saved'); }
};
document.addEventListener('click', async e => {
  const b = e.target.closest('button[data-act]'); if (!b || !actions[b.dataset.act]) return;
  try { if (await actions[b.dataset.act](b) === true) return; } catch (err) { toast('Error: ' + err.message); }
  save(); render();
});
document.addEventListener('change', e => {
  const t = e.target, a = t.dataset.act;
  if (a === 'move' && t.value) {
    const w = findW(t.dataset.id), old = w.date, nd = /^[+-]/.test(t.value) ? add(old, +t.value) : t.value;
    if (!/^[+-]/.test(t.value)) P().workouts.filter(o => o.date === nd && o.id !== w.id).forEach(o => o.date = old);
    w.date = nd; S.logs.filter(l => l.wid === w.id).forEach(l => l.date = nd); save(); render();
  }
  if (a === 'part') {
    const w = findW(t.dataset.id); w.parts[+t.dataset.p].c[+t.dataset.s] = t.checked;
    const all = w.parts.every(x => x.c.every(Boolean)); if (all && !w.done) markDone(w, true, true); else if (!all && w.done) markDone(w, false, true); save(); render();
  }
  if (a === 'import' && t.files[0]) t.files[0].text().then(x => { try { S = {...DEF(), ...JSON.parse(x)}; save(); render(); } catch { toast('Invalid backup file'); } });
});
document.addEventListener('submit', async e => {
  const f = e.target, h = f.dataset.form && forms[f.dataset.form]; if (!h) return; e.preventDefault();
  if (e.submitter) e.submitter.disabled = true;
  try { await h(f, new FormData(f)); } catch (err) { toast('Error: ' + err.message); }
  save(); render();
});
addEventListener('DOMContentLoaded', () => { focusNow(P()); render(); });
