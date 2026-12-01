'use strict';
/* ZoRuns: no account, no backend. Everything lives in this browser's localStorage. */
const $ = s => document.querySelector(s), KEY = 'zoruns.v1';
const DAYS = ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];
const TYPES = {easy:'Easy run',quality:'Quality run',long:'Long run',strength:'Strength',mobility:'Mobility',cross:'Cross-train',rest:'Rest'};
const RUN = ['easy','quality','long'];
const GOALS = [['faster','Run faster'],['distance','Run a distance'],['strength','Get stronger'],['flex','More flexible'],['loss','Lose weight']];
const EQ = [['gym','Full gym'],['db','Dumbbells'],['bands','Bands'],['bike','Bike'],['pool','Pool'],['treadmill','Treadmill'],['foam','Foam roller']];
const uid = () => Math.random().toString(36).slice(2, 9);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const iso = d => d.getFullYear() + '-' + String(d.getMonth()+1).padStart(2,'0') + '-' + String(d.getDate()).padStart(2,'0');
const parse = s => new Date(s + 'T12:00:00');
const add = (s, n) => { const d = parse(s); d.setDate(d.getDate() + n); return iso(d); };
const monday = s => { const d = parse(s); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return iso(d); };
const today = () => iso(new Date());

function load() { try { return JSON.parse(localStorage[KEY]); } catch { return {plans:[], active:null, logs:[], flags:[], settings:{}}; } }
function save() { try { localStorage[KEY] = JSON.stringify(S); } catch (e) { alert('Could not save: ' + e.message); } }
let S = load(), ui = {tab:'plan', week:0, logFor:null};
const P = () => S.plans.find(p => p.id === S.active);
const setWeekToNow = p => ui.week = p ? Math.max(0, Math.min(p.weeks - 1, Math.floor((parse(today()) - parse(p.start)) / 6048e5))) : 0;
if (navigator.storage?.persist) navigator.storage.persist();

/* ---------- Plan generation (built-in algorithm) ---------- */
const SLOTS = {2:[1,5],3:[1,3,5],4:[1,2,4,5],5:[0,1,3,4,5],6:[0,1,2,3,4,5],7:[0,1,2,3,4,5,6]};
const SEQ = {2:['quality','long'],3:['quality','strength','long'],4:['quality','easy','strength','long'],
  5:['easy','quality','strength','easy','long'],6:['easy','quality','strength','easy','mobility','long'],
  7:['easy','quality','strength','easy','mobility','long','cross']};
const QUAL = ['Intervals: 6 x 400m fast, 90s jog between','Tempo: 20 min comfortably hard','Hills: 8 x 45s uphill, jog down','Fartlek: 8 x 1 min fast / 1 min easy'];
function strengthText(eq, deload) {
  const t = eq.includes('gym') ? 'Squat 3x6, Deadlift 3x5, Press 3x6, Rows 3x8, Core 2 sets'
    : eq.includes('db') ? 'Goblet squat 3x10, DB RDL 3x10, DB press 3x10, 1-arm row 3x10, Split squat 3x8'
    : eq.includes('bands') ? 'Banded squat 3x15, Glute bridge 3x15, Banded row 3x12, Push-ups 3x max'
    : 'Squats 3x15, Lunges 3x10/leg, Push-ups 3 x max, Plank 3x45s, Glute bridge 3x15';
  return t + (deload ? ' (deload week: do 2 sets of each)' : '');
}
function algoPlan(p) {
  const n = Math.min(7, Math.max(2, p.days || 4)), seq = [...SEQ[n]], g = p.goals, out = [];
  const swap = t => { const i = seq.indexOf('easy'); if (i >= 0) seq[i] = t; };
  if (g.includes('strength') && n >= 4) swap('strength');
  if (g.includes('flex') && n >= 3) swap('mobility');
  const sched = {}; SLOTS[n].forEach((d, i) => sched[d] = seq[i]);
  for (let d = 0; d < 7; d++) { const x = p.prefs[d]; if (x === 'rest') delete sched[d]; else if (x && x !== 'auto') sched[d] = x; }
  const base = p.miles || 12, easyN = Object.values(sched).filter(t => t === 'easy').length || 1;
  const r = x => Math.max(1, Math.round(x * 2) / 2);
  for (let w = 0; w < p.weeks; w++) {
    const deload = w % 4 === 3, taper = w === p.weeks - 1 && g.includes('distance') ? .6 : 1;
    const m = base * Math.min(1.6, 1.07 ** w) * (deload ? .75 : 1) * taper;
    for (const [d, t] of Object.entries(sched)) {
      const o = {id:uid(), date:add(p.start, w * 7 + +d), type:t, done:false};
      if (t === 'long') { o.dist = r(m * .35); o.title = `Long run ${o.dist} mi`; o.desc = 'Conversational pace. Practice fuel and hydration.'; }
      else if (t === 'quality') { o.dist = r(m * .22); o.title = 'Quality run'; o.desc = `${QUAL[w % 4]}. Warm up and cool down 10 min each.`; }
      else if (t === 'easy') { o.dist = r(m * .43 / easyN); o.title = `Easy run ${o.dist} mi`; o.desc = 'Easy effort.' + (g.includes('faster') ? ' Finish with 4 x 20s strides.' : ''); }
      else if (t === 'strength') { o.title = 'Strength'; o.desc = strengthText(p.eq, deload); }
      else if (t === 'mobility') { o.title = 'Mobility'; o.desc = '20-30 min: hips, hamstrings, calves, thoracic spine.'; }
      else if (t === 'cross') { o.title = 'Cross-train'; o.desc = (p.eq.includes('bike') ? 'Bike 40 min easy' : p.eq.includes('pool') ? 'Swim 30 min easy' : 'Brisk walk 40 min') + (g.includes('loss') ? ', add 10 min if energy allows.' : '.'); }
      else { o.title = TYPES[t] || t; o.desc = ''; }
      out.push(o);
    }
  }
  return out;
}

/* ---------- Optional AI generation (user supplies own API key; stored only in this browser) ---------- */
async function aiPlan(p, key) {
  const sys = 'You are an experienced running and strength coach. Build a progressive week-by-week plan from the athlete JSON. Respect goals, equipment, day preferences (prefs: weekday index 0=Mon, "auto" = your choice), injuries and notes. Include a deload every 4th week. Return ONLY JSON: {"workouts":[{"week":1,"day":0,"type":"easy|quality|long|strength|mobility|cross|rest","title":"","desc":"","dist":0}]} where dist is miles for runs, else omit.';
  const r = await fetch('https://api.anthropic.com/v1/messages', {method:'POST',
    headers:{'content-type':'application/json','x-api-key':key,'anthropic-version':'2023-06-01','anthropic-dangerous-direct-browser-access':'true'},
    body:JSON.stringify({model:'claude-sonnet-5-5', max_tokens:12000, system:sys, messages:[{role:'user', content:JSON.stringify(p)}]})});
  const j = await r.json(); if (!r.ok) throw new Error(j.error?.message || r.status);
  const txt = j.content.map(c => c.text || '').join('').replace(/```json|```/g, '');
  return JSON.parse(txt).workouts.map(w => ({id:uid(), date:add(p.start, (w.week - 1) * 7 + w.day), type:TYPES[w.type] ? w.type : 'easy', title:w.title, desc:w.desc, dist:w.dist, done:false}));
}

/* ---------- Views ---------- */
function vPlan() {
  const p = P();
  if (!p) return `<h2>Welcome</h2><p>Create your first plan.</p><button data-act="tab" data-tab="new">Start intake</button>`;
  const cur = add(p.start, ui.week * 7);
  let h = `<div class="row"><button data-act="wk" data-d="-1">◀</button><b>${esc(p.name)}: Week ${ui.week + 1}/${p.weeks}</b><button data-act="wk" data-d="1">▶</button></div><p class="muted">${cur} to ${add(cur, 6)}</p>`;
  for (let i = 0; i < 7; i++) {
    const date = add(cur, i), ws = p.workouts.filter(w => w.date === date), fl = S.flags.filter(f => f.date === date);
    h += `<section class="day ${date === today() ? 'today' : ''}"><b>${DAYS[i]} ${date.slice(5)}</b>`
      + fl.map(flagHtml).join('')
      + (ws.map(w => wHtml(w, cur)).join('') || '<p class="muted">Nothing planned</p>')
      + `<button data-act="add" data-date="${date}">+ Workout</button> <button data-act="flag" data-date="${date}" data-kind="sick">Sick</button> <button data-act="flag" data-date="${date}" data-kind="period">Period</button></section>`;
  }
  return h;
}
function wHtml(w, cur) {
  const opts = DAYS.map((d, i) => `<option value="${add(cur, i)}">${d} ${add(cur, i).slice(5)}</option>`).join('');
  return `<div class="card ${w.done ? 'done' : ''}"><b>${w.done ? '✓ ' : ''}${esc(w.title)}</b> <span class="muted">(${TYPES[w.type]})</span><p>${esc(w.desc)}</p>
  <button data-act="log" data-id="${w.id}">Log it</button> <button data-act="done" data-id="${w.id}">${w.done ? 'Undo' : 'Mark done'}</button> <button data-act="del" data-id="${w.id}">Delete</button>
  <select data-act="move" data-id="${w.id}"><option value="">Move or swap to…</option>${opts}<option value="+7">Next week, same day</option><option value="-7">Previous week, same day</option></select></div>`;
}
const ADVICE = {
  sick: 'Neck-up symptoms only (stuffy nose, mild sore throat): a 20-30 min easy walk or skip it. Fever, chest symptoms, or body aches: full rest. After illness, return gradually and keep intensity low for a few days. Not medical advice; see a doctor if symptoms are severe.',
  period: 'Train as you feel. If energy is good, do the planned session. If cramps or fatigue: swap hard runs for easy runs, lighten strength, or do mobility. Hydrate and eat iron-rich foods. Heavy flow or dizziness: rest. Not medical advice.'};
const flagHtml = f => `<div class="flag"><b>${f.type === 'sick' ? 'Sick' : 'Period'}</b> <button data-act="unflag" data-id="${f.id}">Remove</button><br>${ADVICE[f.type]}<br><button data-act="adapt" data-date="${f.date}" data-kind="${f.type}">Adjust today's workouts</button></div>`;

function vLog() {
  const p = P(), w = p?.workouts.find(x => x.id === ui.logFor), type = w ? (w.type === 'rest' ? 'other' : w.type) : 'easy';
  const logs = [...S.logs].sort((a, b) => b.date.localeCompare(a.date));
  return `<h2>Log a workout</h2><form data-form="log">
  <label>Date</label><input type="date" name="date" value="${w?.date || today()}">
  <label>Type</label><select name="type">${Object.entries(TYPES).filter(([k]) => k !== 'rest').map(([k, v]) => `<option value="${k}" ${k === type ? 'selected' : ''}>${v}</option>`).join('')}</select>
  <label>Distance (mi)</label><input type="number" step="0.01" name="dist" value="${w?.dist || ''}">
  <label>Duration (min)</label><input type="number" step="0.1" name="mins">
  <label>Effort (1-10)</label><input type="number" min="1" max="10" name="rpe">
  <label>Body weight (optional)</label><input type="number" step="0.1" name="weight">
  <label>Notes (sets, reps, how it felt)</label><textarea name="notes"></textarea>
  <input type="hidden" name="wid" value="${w?.id || ''}"><button>Save</button></form>
  <h3>History</h3>${logs.map(l => `<div class="card"><b>${l.date}</b> ${TYPES[l.type] || l.type}: ${l.dist ? l.dist + ' mi ' : ''}${l.mins ? l.mins + ' min ' : ''}${l.rpe ? 'RPE ' + l.rpe : ''}${l.weight ? ' | ' + l.weight + ' wt' : ''}<br>${esc(l.notes)} <button data-act="dellog" data-id="${l.id}">Delete</button></div>`).join('') || '<p class="muted">No logs yet</p>'}`;
}

function chart(pts, kind, unit) {
  if (!pts.length) return '<p class="muted">No data yet</p>';
  const W = 320, H = 130, Pd = 22, vals = pts.map(p => p.v), max = Math.max(...vals) * 1.1 || 1, min = kind === 'line' ? Math.min(...vals) * .95 : 0;
  const x = i => Pd + (pts.length > 1 ? i * (W - 2 * Pd) / (pts.length - 1) : (W - 2 * Pd) / 2), y = v => H - Pd - (v - min) / ((max - min) || 1) * (H - 2 * Pd);
  let s = `<svg viewBox="0 0 ${W} ${H}" class="chart"><text x="2" y="10">${max.toFixed(1)} ${unit}</text>`;
  if (kind === 'bar') { const bw = (W - 2 * Pd) / pts.length; pts.forEach((p, i) => s += `<rect x="${Pd + i * bw + 2}" y="${y(p.v)}" width="${bw - 4}" height="${H - Pd - y(p.v)}"/><text x="${Pd + i * bw + bw / 2}" y="${H - 8}" text-anchor="middle">${esc(p.l)}</text>`); }
  else { s += `<polyline fill="none" stroke="#000" points="${pts.map((p, i) => x(i) + ',' + y(p.v)).join(' ')}"/>`; pts.forEach((p, i) => s += `<circle cx="${x(i)}" cy="${y(p.v)}" r="3"/><text x="${x(i)}" y="${H - 8}" text-anchor="middle">${esc(p.l)}</text>`); }
  return s + '</svg>';
}
function vProg() {
  const runs = S.logs.filter(l => RUN.includes(l.type) && l.dist), byWeek = {};
  runs.forEach(l => { const k = monday(l.date); byWeek[k] = (byWeek[k] || 0) + l.dist; });
  const miles = Object.keys(byWeek).sort().slice(-12).map(k => ({l:k.slice(5), v:+byWeek[k].toFixed(1)}));
  const pace = runs.filter(l => l.mins).sort((a, b) => a.date.localeCompare(b.date)).slice(-12).map(l => ({l:l.date.slice(5), v:+(l.mins / l.dist).toFixed(2)}));
  const wt = S.logs.filter(l => l.weight).sort((a, b) => a.date.localeCompare(b.date)).slice(-12).map(l => ({l:l.date.slice(5), v:l.weight}));
  const p = P(), due = p ? p.workouts.filter(w => w.date <= today() && w.type !== 'rest') : [];
  const rate = due.length ? Math.round(due.filter(w => w.done).length / due.length * 100) : 0;
  return `<h2>Progress</h2><p><b>Plan completion so far:</b> ${rate}% (${due.filter(w => w.done).length}/${due.length})</p>
  <h3>Weekly running mileage</h3>${chart(miles, 'bar', 'mi')}<h3>Pace (min per mile)</h3>${chart(pace, 'line', 'min/mi')}<h3>Body weight</h3>${chart(wt, 'line', '')}`;
}

function vPlans() {
  return `<h2>Plans</h2><button data-act="tab" data-tab="new">+ New plan</button>
  ${S.plans.map(p => `<div class="card ${p.id === S.active ? '' : 'done'}"><b>${esc(p.name)}</b> <span class="muted">${p.weeks} wks from ${p.start}</span><br><button data-act="use" data-id="${p.id}">Open</button> <button data-act="delplan" data-id="${p.id}">Delete</button></div>`).join('')}
  <h3>Settings</h3><form data-form="settings"><label>Anthropic API key (optional, enables AI plans; stays in this browser)</label><input type="text" name="key" value="${esc(S.settings.key)}" autocomplete="off"><button>Save key</button></form>
  <h3>Backup</h3><p class="muted">Data lives in this browser only. Clearing site data erases it, so export now and then.</p>
  <button data-act="export">Export backup</button><label>Import backup</label><input type="file" accept=".json" data-act="import">`;
}

function vNew() {
  const dayPrefs = DAYS.map((d, i) => `<label class="c">${d}<select name="d${i}">${['auto','rest',...Object.keys(TYPES).filter(k => k !== 'rest')].map(o => `<option>${o}</option>`).join('')}</select></label>`).join('');
  return `<h2>New plan intake</h2><form data-form="intake">
  <label>Plan name</label><input type="text" name="name" value="My plan">
  <fieldset><legend>Goals (check all that apply)</legend>${GOALS.map(([k, v]) => `<label class="c"><input type="checkbox" name="goals" value="${k}"> ${v}</label>`).join('')}</fieldset>
  <label>Target race / distance / time / weight target</label><input type="text" name="target">
  <label>Plan length</label><select name="weeks"><option>8</option><option selected>12</option><option>16</option></select>
  <label>Start date</label><input type="date" name="start" value="${today()}">
  <fieldset><legend>About you</legend><input type="number" name="age" placeholder="Age"><input type="text" name="sex" placeholder="Sex"><input type="text" name="height" placeholder="Height"><input type="text" name="weight" placeholder="Weight"></fieldset>
  <fieldset><legend>Current fitness</legend><label>Weekly miles now</label><input type="number" name="miles"><label>Typical long run (mi)</label><input type="number" name="longRun"><label>Recent race results</label><input type="text" name="race"></fieldset>
  <label>Training days per week</label><select name="days">${[2,3,4,5,6,7].map(n => `<option ${n === 4 ? 'selected' : ''}>${n}</option>`).join('')}</select>
  <fieldset><legend>Preferred workout by weekday</legend>${dayPrefs}</fieldset>
  <fieldset><legend>Equipment available</legend>${EQ.map(([k, v]) => `<label class="c"><input type="checkbox" name="eq" value="${k}"> ${v}</label>`).join('')}</fieldset>
  <label>Injuries, health, preferences, nutrition, schedule limits</label><textarea name="notes" rows="5"></textarea>
  ${S.settings.key ? '<label class="c"><input type="checkbox" name="ai" checked> Use AI coach to build the plan</label>' : '<p class="muted">Add an API key under Plans to enable AI plans. Otherwise the built-in generator is used.</p>'}
  <br><button>Build my plan</button></form>`;
}

function render() {
  $('#app').innerHTML = {plan:vPlan, log:vLog, progress:vProg, plans:vPlans, new:vNew}[ui.tab]();
  document.querySelectorAll('nav button').forEach(b => b.classList.toggle('on', b.dataset.tab === ui.tab));
}

/* ---------- Actions ---------- */
const findW = id => P().workouts.find(w => w.id === id);
function adapt(date, kind) {
  P().workouts.filter(w => w.date === date).forEach(w => {
    if (kind === 'sick') Object.assign(w, {type:'rest', title:'Rest (sick)', desc:'Recovery. Resume gradually.', dist:0});
    else if (['quality', 'long'].includes(w.type)) Object.assign(w, {type:'easy', dist:w.dist ? Math.max(1, Math.round(w.dist * .7 * 2) / 2) : 0, title:'Easy run (adjusted)', desc:'Easy effort only. Cut short if you feel off.'});
    else if (w.type === 'strength') Object.assign(w, {type:'mobility', title:'Gentle mobility (adjusted)', desc:'Light stretching or yoga, 20-30 min.'});
  });
}
const actions = {
  tab: b => { ui.tab = b.dataset.tab; },
  wk: b => { const p = P(); ui.week = Math.max(0, Math.min(p.weeks - 1, ui.week + +b.dataset.d)); },
  log: b => { ui.logFor = b.dataset.id; ui.tab = 'log'; },
  done: b => { const w = findW(b.dataset.id); w.done = !w.done; },
  del: b => { const p = P(); p.workouts = p.workouts.filter(w => w.id !== b.dataset.id); },
  add: b => {
    const t = prompt('Type: ' + Object.keys(TYPES).join(', '), 'easy'); if (!t || !TYPES[t]) return;
    P().workouts.push({id:uid(), date:b.dataset.date, type:t, title:TYPES[t], desc:prompt('Description (optional)') || '', done:false});
  },
  flag: b => { S.flags.push({id:uid(), date:b.dataset.date, type:b.dataset.kind}); },
  unflag: b => { S.flags = S.flags.filter(f => f.id !== b.dataset.id); },
  adapt: b => adapt(b.dataset.date, b.dataset.kind),
  use: b => { S.active = b.dataset.id; setWeekToNow(P()); ui.tab = 'plan'; },
  delplan: b => { if (!confirm('Delete this plan?')) return; S.plans = S.plans.filter(p => p.id !== b.dataset.id); if (S.active === b.dataset.id) S.active = S.plans[0]?.id || null; },
  dellog: b => { S.logs = S.logs.filter(l => l.id !== b.dataset.id); },
  export: () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(S)], {type:'application/json'})); a.download = 'zoruns-backup.json'; a.click(); return true; }
};
document.addEventListener('click', e => {
  const b = e.target.closest('button[data-act]'); if (!b || !actions[b.dataset.act]) return;
  if (actions[b.dataset.act](b)) return;
  save(); render();
});
document.addEventListener('change', e => {
  const t = e.target;
  if (t.dataset.act === 'move' && t.value) {
    const w = findW(t.dataset.id), old = w.date, nd = t.value[0] === '+' || t.value[0] === '-' ? add(old, +t.value) : t.value;
    if (!/^[+-]/.test(t.value)) P().workouts.filter(o => o.date === nd && o.id !== w.id).forEach(o => o.date = old); // swap
    w.date = nd; save(); render();
  }
  if (t.dataset.act === 'import' && t.files[0]) t.files[0].text().then(x => { try { S = JSON.parse(x); save(); render(); } catch { alert('Invalid backup file'); } });
});
document.addEventListener('submit', async e => {
  e.preventDefault(); const f = e.target, d = new FormData(f), kind = f.dataset.form;
  if (kind === 'settings') { S.settings.key = d.get('key').trim(); save(); alert('Saved'); return render(); }
  if (kind === 'log') {
    const n = k => +d.get(k) || 0, l = {id:uid(), date:d.get('date'), type:d.get('type'), dist:n('dist'), mins:n('mins'), rpe:n('rpe'), weight:n('weight'), notes:d.get('notes'), wid:d.get('wid')};
    S.logs.push(l); const w = l.wid && P() && findW(l.wid); if (w) w.done = true; ui.logFor = null; save(); return render();
  }
  if (kind === 'intake') {
    const btn = f.querySelector('button'); btn.disabled = true; btn.textContent = 'Building…';
    const p = {name:d.get('name') || 'My plan', goals:d.getAll('goals'), target:d.get('target'), weeks:+d.get('weeks'), start:monday(d.get('start') || today()),
      days:+d.get('days'), miles:+d.get('miles') || 0, longRun:+d.get('longRun') || 0, race:d.get('race'), eq:d.getAll('eq'), prefs:{}, notes:d.get('notes'),
      profile:{age:d.get('age'), sex:d.get('sex'), height:d.get('height'), weight:d.get('weight')}};
    for (let i = 0; i < 7; i++) p.prefs[i] = d.get('d' + i);
    let workouts;
    if (d.get('ai') && S.settings.key) { try { workouts = await aiPlan(p, S.settings.key); } catch (err) { alert('AI plan failed (' + err.message + '). Using the built-in generator.'); } }
    p.workouts = workouts || algoPlan(p); p.id = uid(); p.created = today();
    S.plans.push(p); S.active = p.id; setWeekToNow(p); ui.tab = 'plan'; save(); render();
  }
});
setWeekToNow(P()); render();
