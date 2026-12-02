'use strict';
/* Views: Profile (equipment, health record, plans, settings), Nutrition, Journal, Progress. */

/* ---------- Health ---------- */
const healthForm = () => `<form data-form="health"><h3>Report injury / illness</h3><label>What happened?</label><select name="kind" data-act="typesel"><option value="injury">Injury or pain</option><option value="illness">Illness</option><option value="period">Period / cycle</option></select><p class="muted" data-for="period">Mild symptoms: train as planned. Moderate or severe: the plan eases. Listen to your body.</p><div data-for="injury"><label>Where does it hurt?</label><select name="area">${AREAS.map(a => `<option>${a}</option>`).join('')}</select></div><label>Severity</label><select name="sev"><option value="1">Mild</option><option value="2">Moderate</option><option value="3">Severe</option></select><label>Started</label><input type="date" name="start" value="${today()}"><label>Expected days to recover (blank = coach decides)</label><input type="number" min="1" name="days"><label>Notes (symptoms, what aggravates it)</label><textarea name="notes"></textarea><label class="c"><input type="checkbox" name="adj" checked> Adjust my upcoming workouts</label><br><button>Save and adjust plan</button></form>`;
async function applyHealth(e) {
  const p = P(); if (!p) return 0;
  const from = e.start > today() ? e.start : today(), targets = p.workouts.filter(w => !w.done && w.type !== 'rest' && w.date >= from && w.date <= add(healthEnd(e), 7)).slice(0, 40);
  return ruleAdjust(p, e);
}
forms.health = async (f, d) => {
  const kind = d.get('kind'), sev = +d.get('sev') || 1, e = {id:uid(), kind, area:kind === 'injury' ? d.get('area') : '', sev, start:d.get('start'), days:+d.get('days') || (kind === 'period' ? 5 : kind === 'illness' ? [3, 5, 10][sev - 1] : [7, 14, 28][sev - 1]), notes:d.get('notes')};
  S.health.push(e); ui.form = null;
  if (d.get('adj') && P()) { toast('Adjusting your plan…'); const n = await applyHealth(e); toast(`Saved. ${n} upcoming workout${n === 1 ? '' : 's'} adjusted. Resolve it in Profile when you feel better and the plan eases you back in.`); }
  else toast('Saved to your health record.');
};
Object.assign(actions, {
  resolve: b => { const e = S.health.find(x => x.id === b.dataset.id), p = P(); e.end = today(); if (p) { restoreEntry(p, e, add(today(), 1)); ruleAdjust(p, e, add(today(), 1)); } toast('Marked resolved. Your plan eases you back in gradually.'); },
  delhealth: b => { const p = P(); if (p) restoreEntry(p, S.health.find(x => x.id === b.dataset.id), today()); S.health = S.health.filter(x => x.id !== b.dataset.id); },
  fresh: async b => {
    const p = P(), w = findW(b.dataset.id); toast('Writing a fresh flow…');
    const m = w.meta = w.meta || {}; m.yi = (m.yi || 0) + 1; permW(w, yogaSession(p, m.yi, m.w || 0, w.date, m.deload));
  }
});

/* ---------- Profile ---------- */
const eqFlat = s => [].concat(s.eqCardio || [], s.eqMach || [], s.eqFree || [], s.eqSmall || [], (s.eqOther || '').split(',').map(x => x.trim()).filter(Boolean));
forms.equip = async (f, d) => {
  const p = P(), cur = Object.keys(S.equip).length ? S.equip : (p?.intake || {}), ne = {};
  EQG.forEach(([k]) => ne[k] = d.getAll(k)); ne.eqLimits = d.get('eqLimits'); ne.eqOther = d.get('eqOther');
  const oldL = eqFlat(cur), newL = eqFlat(ne), added = newL.filter(x => !oldL.includes(x)), removed = oldL.filter(x => !newL.includes(x));
  S.equip = {...cur, ...ne};
  if (p) { p.intake = {...p.intake, ...ne, equipmentList:newL}; p.eq = eqCodes(newL); }
  if (!added.length && !removed.length) return toast('Equipment saved. No changes to your plan needed.');
  if (!p) return toast('Equipment saved.');
  toast('Updating upcoming workouts…'); const n = await adjustEquipment(p, added, removed);
  toast(`Equipment updated. ${n} upcoming workout${n === 1 ? '' : 's'} refreshed; the rest of your plan is unchanged.`);
};
const PTABS = [['plans', 'Plans'], ['equip', 'Equipment'], ['health', 'Health'], ['her', 'Her health'], ['me', 'You'], ['ai', 'Backup']];
forms.me = (f, d) => { S.settings.name = d.get('name').trim(); S.settings.bday = d.get('bday'); S.settings.cue = d.get('cue').trim(); toast('Saved. Nice to meet you' + (S.settings.name ? ', ' + S.settings.name : '') + '.'); };
Object.assign(actions, {
  ptab: b => { ui.ptab = b.dataset.k; if (b.dataset.go) ui.tab = b.dataset.go; },
});
function vProf() {
  const p = P(), src = Object.keys(S.equip).length ? S.equip : (p?.intake || {}), hs = [...S.health].sort((a, b) => b.start.localeCompare(a.start)), k = ui.ptab;
  let h = `<h2>Profile</h2><div class="subnav">${PTABS.map(([id, l]) => `<button class="${k === id ? 'on' : ''}" data-act="ptab" data-k="${id}">${l}</button>`).join('')}</div>`;
  if (k === 'plans') h += `<button data-act="newplan">+ New plan</button>${S.plans.map(x => `<div class="card ${x.id === S.active ? '' : 'done'}"><b>${esc(x.name)}</b> <span class="muted">${x.weeks} wks from ${x.start}</span><br><button data-act="use" data-id="${x.id}">Open</button> <button data-act="delplan" data-id="${x.id}">Delete</button></div>`).join('') || '<p class="muted">No plans yet.</p>'}`;
  if (k === 'equip') h += `<p class="muted">Add or remove equipment any time. Only upcoming workouts that use equipment get refreshed; the rest of your plan keeps going.</p><form data-form="equip">${eqForm(src)}<button>Update equipment</button></form>`;
  if (k === 'health') h += `<button data-act="healthform">+ Report injury / illness</button>${hs.map(e => `<div class="card ${e.end || healthEnd(e) < today() ? 'done' : ''}"><b>${KIND[e.kind]}${e.area ? ': ' + esc(e.area) : ''}</b> (${SEVL[e.sev - 1]})<br>${e.start} to ${healthEnd(e)} ${e.end ? '(resolved)' : healthEnd(e) < today() ? '(past expected date)' : '(active)'}${e.notes ? '<br>' + esc(e.notes) : ''}<br>${e.end ? '' : `<button data-act="resolve" data-id="${e.id}">I'm better</button> `}<button data-act="delhealth" data-id="${e.id}">Delete</button></div>`).join('') || '<p class="muted">Nothing recorded.</p>'}`;
  if (k === 'her') h += vHer();
  if (k === 'me') h += `<form data-form="me"><label>First name (for greetings)</label><input type="text" name="name" value="${esc(S.settings.name)}"><label>Birthday (optional, for a small surprise)</label><input type="date" name="bday" value="${esc(S.settings.bday)}"><label>My cue: "After I ___, I will work out"</label><input type="text" name="cue" value="${esc(S.settings.cue)}" placeholder="After I pour my morning coffee, I will lace up"><p class="muted">Linking a workout to something you already do makes it far more likely to happen.</p><button>Save</button></form>`;
  if (k === 'ai') h += `<h3>Backup</h3><p class="muted">Data lives in this browser only. Clearing site data erases it, so export now and then.</p><button data-act="export">Export backup</button><label>Import backup</label><input type="file" accept=".json" data-act="import">`;
  return h + (ui.form === 'health' ? '' : '');
}

/* ---------- Nutrition & hydration ---------- */
const wtLb = p => { const t = String(p?.intake?.weight || ''), m = t.match(/[\d.]+/); if (!m) return 160; return +m[0] * (/kg/i.test(t) ? 2.2046 : 1); };
function hydTarget(date) {
  const p = P(), ws = p ? p.workouts.filter(w => w.date === date && w.type !== 'rest') : []; let t = clamp(Math.round(wtLb(p) * .5 / 8) * 8, 64, 120);
  if (p?.stage === 'pregnant') t += 16; else if (p?.stage === 'postpartum' && p.intake?.nursing === 'Yes') t += 24;
  if (ws.length) t += 16; if (ws.some(w => w.type === 'long' || (w.dist || 0) >= 8)) t += 16; if (S.health.some(e => e.kind === 'illness' && date >= e.start && date <= healthEnd(e))) t += 16; return t;
}
const HAB = {'More whole foods':'Eat mostly whole foods today', 'More protein':'Protein at every meal', 'More vegetables':'Vegetables at 2+ meals', 'Less sugar':'Skip added sugar', 'Less processed food':'Cook or assemble real food', 'Less alcohol':'Alcohol-free day', 'Hydration':'Hit the water target', 'Fueling for training':'Fuel before and after training', 'Meal prep':"Prep tomorrow's food", 'Portions':'Eat mindfully, plated portions'};
function fuel(w, gentle) {
  if (gentle) return 'Eat in a way that feels nourishing before and after this session, and drink water through the day.';
  if (w.type === 'long' || (w.dist || 0) >= 8) return 'Before: carbs plus a little protein 2-3 h out. During: water, plus 30-60 g carbs per hour after the first hour. After: carbs and 20-30 g protein within 2 h.';
  return {quality:'Light carb snack 1-2 h before (banana, toast). Hydrate. After: protein plus carbs.', easy:'No special fuel needed; sip water. A small snack helps if you run early.', strength:'Balanced meal 2-3 h before; 20-30 g protein within 2 h after.', yoga:'Keep it light 1-2 h before and stay hydrated.', mobility:'Keep it light 1-2 h before and stay hydrated.', cross:'Water, and a small snack if it runs over 60 min.'}[w.type] || 'Regular meals and plenty of fluids.';
}
function vNut() {
  const p = P(), d = ui.nd || today(), tg = hydTarget(d), cur = S.hydration[d] || 0, gentle = (p?.intake?.ed || '').startsWith('Yes') || (p?.flags?.reds), cyc = typeof hasCycleMode === 'function' && hasCycleMode() ? cycleInfo(d) : null;
  const hab = (p?.intake?.eFocus || []).map(k => [k, HAB[k]]).filter(x => x[1]); const habits = hab.length ? hab : [['a', 'Eat a protein and a vegetable at most meals'], ['b', 'Drink water with every meal'], ['c', 'One less processed snack']];
  const pts = [6, 5, 4, 3, 2, 1, 0].map(i => ({l:add(d, -i).slice(5), v:S.hydration[add(d, -i)] || 0})), ws = p ? p.workouts.filter(w => w.date === d && w.type !== 'rest') : [];
  return `<h2>Nutrition &amp; hydration</h2><div class="row"><button data-act="nd" data-d="-1">◀</button><b>${d === today() ? 'Today' : d}</b><button data-act="nd" data-d="1">▶</button></div>
  <h3>Hydration</h3><progress value="${cur}" max="${tg}"></progress><p><b>${cur}</b> / ${tg} oz (${Math.round(cur / 8)} glasses)</p><button data-act="hyd" data-v="8">+8 oz</button> <button data-act="hyd" data-v="16">+16 oz</button> <button data-act="hyd" data-v="-8">-8 oz</button> <button data-act="hyd" data-v="0">Reset</button>
  ${chart(pts, 'bar', 'oz')}
  <h3>Fuel for today's training</h3>${ws.map(w => `<div class="card"><b>${esc(w.title)}</b><br>${fuel(w, gentle)}</div>`).join('') || '<p class="muted">No workout planned: regular meals, steady fluids.</p>'}
  <h3>Daily habits</h3>${habits.map(([k, t]) => `<label class="c"><input type="checkbox" data-act="habit" data-id="${esc(k)}" ${S.habits[d]?.[k] ? 'checked' : ''}> ${esc(t)}</label><br>`).join('')}
  <h3>What I ate (optional)</h3><textarea data-act="meal" rows="3">${esc(S.meals[d])}</textarea>
  ${p ? mealHtml(p, d) : ''}
  <h3>Coach guidance</h3><ul>${(p?.nutrition?.length ? p.nutrition : defaultNutrition(new Set(p?.gk || []), gentle, p?.stage, isFemaleish(p?.intake || {}))).map(n => `<li>${esc(n)}</li>`).join('')}</ul>${cyc ? `<p class="muted">Cycle note (${cyc.phase} phase): ${cyc.phase === 'luteal' ? 'appetite and cravings can rise; extra carbs, protein and fluids are normal.' : cyc.phase === 'menstrual' ? 'include iron-rich foods and stay hydrated.' : 'fuel as usual and keep fluids steady.'}</p>` : ''}`;
}
Object.assign(actions, {
  nd: b => { ui.nd = add(ui.nd || today(), +b.dataset.d); },
  hyd: b => { const d = ui.nd || today(), v = +b.dataset.v; S.hydration[d] = v === 0 ? 0 : Math.max(0, (S.hydration[d] || 0) + v); }
});
document.addEventListener('change', e => { const t = e.target; if (t.dataset.act === 'habit') { const d = ui.nd || today(); (S.habits[d] = S.habits[d] || {})[t.dataset.id] = t.checked; save(); } });
document.addEventListener('input', e => { const t = e.target; if (t.dataset.act === 'meal') { S.meals[ui.nd || today()] = t.value; save(); } });

/* ---------- Journal (about 5 minutes, new prompts every day) ---------- */
const J_BODY = ['Rate your energy 1-10 right now. What is pushing it up or down?', 'Scan head to toe. Where do you feel strong? Where tight? Thank one of them.', "What did your body do for you this week that you didn't thank it for?", 'Describe the last time exercise felt easy and good. What was different?', 'What is one small thing that would make tomorrow\'s workout 10% better (sleep, food, gear, mindset)?', 'If your legs, lungs or shoulders could talk, what would they ask you for?', 'What are you proud of from your training lately, even if it is tiny?', 'What excuse showed up this week? Write it a polite rejection letter in two sentences.', 'What does "recovered" feel like for you? Are you there today?', 'Name one thing your body does better now than three months ago.', 'Which part of training do you secretly love? Which part do you dread? Why?', 'How did you fuel and hydrate today? One thing to repeat, one to tweak.'];
const J_LIFE = ['What is taking up the most room in your head today? Give it a name and a boundary.', 'Write about a place where you feel calm. What do you see, hear and smell?', 'What have you been postponing that would take under 10 minutes?', 'Who made your life a little easier this week? What would you tell them?', 'If today were a weather forecast, what would it be, and why?', 'What are you curious about lately?', 'What did you believe a year ago that you do not believe now?', 'Describe your ideal ordinary Tuesday five years from now.', 'What did you do today that your past self would be impressed by?', 'What do you need less of this week? More of?', 'Write down a worry, then what you would tell a friend who had it.', 'What tiny pleasure could you add to tomorrow?'];
const J_CREATE = ['Write a six-word story about your day.', 'Give today a chapter title and a one-sentence summary.', 'Invent a nickname for your future self who finishes this plan. What is their superpower?', 'Write a short thank-you note from your shoes.', 'If your workout had a soundtrack, list three songs and why.', 'Describe your morning the way a nature documentary narrator would.', 'Paint the view from your favorite workout spot in words.', 'Complete "Today I am a person who..." three different ways.', 'Write a haiku about effort.', 'Write a postcard from you one year from now.', 'Pick a color for today\'s mood and explain it.', 'Write the tagline for your life this month.'];
const J_CLOSE = ['One thing I am grateful for:', "Tomorrow's one intention:", 'One win from today:', 'One thing I will let go of tonight:', 'Someone I am glad exists:', 'A kindness I can do tomorrow:', 'What I am looking forward to:', 'One word for how I feel right now:'];
function jPrompts(d, sh) {
  const s = dayNum(d) + sh, w = P()?.workouts.filter(x => x.date === d && x.type !== 'rest') || [];
  const a = w.length && !sh ? `Today's plan: ${w[0].title}. In a few words, how do you want to feel when it's done, and what will help you get there?` : pick(J_BODY, s * 5);
  return [a, s % 2 ? pick(J_CREATE, s * 7) : pick(J_LIFE, s * 7), pick(J_CLOSE, s * 3)];
}
const hasJ = d => { const j = S.journal[d]; return !!j && (j.a || []).some(x => x && x.trim()); };
const jEntry = d => S.journal[d] = S.journal[d] || {mood:'', energy:'', a:['', '', ''], shuf:0};
function vJour() {
  const d = today(), e = S.journal[d] || {mood:'', energy:'', a:['', '', ''], shuf:0}, q = jPrompts(d, e.shuf || 0), sc = (k, v) => ['', 1, 2, 3, 4, 5].map(x => `<option ${String(v) === String(x) ? 'selected' : ''}>${x}</option>`).join('');
  const past = Object.keys(S.journal).filter(x => x !== d && hasJ(x)).sort().reverse().slice(0, 14);
  return `<h2>Journal</h2><p class="muted">About 5 minutes. New prompts every day. Short answers are perfect.</p><div class="row"><label class="c">Mood (1-5) <select data-act="jm" data-k="mood">${sc('mood', e.mood)}</select></label><label class="c">Energy (1-5) <select data-act="jm" data-k="energy">${sc('energy', e.energy)}</select></label></div>
  ${typeof hasCycleMode === 'function' && hasCycleMode() ? `<details><summary>Body check-in (optional)</summary>${SYMS.map(x => `<label class="c"><input type="checkbox" data-act="jsym" data-s="${x}" ${(e.sym || []).includes(x) ? 'checked' : ''}> ${x}</label>`).join('')}</details>` : ''}
  ${q.map((t, i) => `<label>${esc(t)}</label><textarea rows="3" data-act="jr" data-i="${i}">${esc(e.a[i])}</textarea>`).join('')}
  <div class="row"><button data-act="jsave">Save entry</button>${(e.a || []).some(x => x && x.trim()) ? '<span class="muted">Saved on this device ✓</span>' : '<button data-act="jshuf">Shuffle prompts</button>'}</div><p class="muted">Your words save as you type. Tomorrow brings a fresh set of prompts, and today's entry moves to Past entries.</p>
  <h3>Past entries</h3>${past.map(x => `<details><summary>${x}${S.journal[x].mood ? ' (mood ' + S.journal[x].mood + ')' : ''}</summary>${(S.journal[x].a || []).map((a, i) => a ? `<p><i>${esc(S.journal[x].q?.[i] || '')}</i><br>${esc(a)}</p>` : '').join('')}</details>`).join('') || '<p class="muted">Your first entry will show up here.</p>'}`;
}
actions.jshuf = () => { jEntry(today()).shuf++; };
actions.jsave = () => { const j = jEntry(today()); j.q = jPrompts(today(), j.shuf || 0); if (!(j.a || []).some(x => x && x.trim()) && !j.mood && !j.energy) { toast('Write a line or two first, even one sentence counts.'); return true; } toast('Saved. See you tomorrow for new prompts.'); };
document.addEventListener('input', e => { const t = e.target; if (t.dataset.act === 'jr') { const j = jEntry(today()); j.a[+t.dataset.i] = t.value; j.q = jPrompts(today(), j.shuf || 0); save(); } });
document.addEventListener('change', e => { const t = e.target; if (t.dataset.act === 'jsym') { const j = jEntry(today()); j.sym = j.sym || []; const i = j.sym.indexOf(t.dataset.s); if (t.checked && i < 0) j.sym.push(t.dataset.s); if (!t.checked && i >= 0) j.sym.splice(i, 1); save(); } if (t.dataset.act === 'jm') { jEntry(today())[t.dataset.k] = t.value; save(); } });

/* ---------- Progress ---------- */
function chart(pts, kind, unit) {
  if (!pts.length || pts.every(p => !p.v)) return '<p class="muted">No data yet</p>';
  const W = 320, H = 130, Pd = 22, vals = pts.map(p => p.v), max = Math.max(...vals) * 1.1 || 1, min = kind === 'line' ? Math.min(...vals) * .95 : 0;
  const x = i => Pd + (pts.length > 1 ? i * (W - 2 * Pd) / (pts.length - 1) : (W - 2 * Pd) / 2), y = v => H - Pd - (v - min) / ((max - min) || 1) * (H - 2 * Pd);
  let s = `<svg viewBox="0 0 ${W} ${H}" class="chart"><text x="2" y="10">${max.toFixed(1)} ${unit}</text>`;
  if (kind === 'bar') { const bw = (W - 2 * Pd) / pts.length; pts.forEach((p, i) => s += `<rect x="${Pd + i * bw + 2}" y="${y(p.v)}" width="${bw - 4}" height="${H - Pd - y(p.v)}"/><text x="${Pd + i * bw + bw / 2}" y="${H - 8}" text-anchor="middle">${esc(p.l)}</text>`); }
  else { s += `<polyline fill="none" stroke="#000" points="${pts.map((p, i) => x(i) + ',' + y(p.v)).join(' ')}"/>`; pts.forEach((p, i) => s += `<circle cx="${x(i)}" cy="${y(p.v)}" r="3"/><text x="${x(i)}" y="${H - 8}" text-anchor="middle">${esc(p.l)}</text>`); }
  return s + '</svg>';
}
const weekly = (items, key, val) => { const m = {}; items.forEach(x => { const k = monday(key(x)); m[k] = (m[k] || 0) + val(x); }); return Object.keys(m).sort().slice(-12).map(k => ({l:k.slice(5), v:+m[k].toFixed(1)})); };
const DISTMI = {'1 mile':1, '5K':3.1, '10K':6.2, '15K':9.3, '10 miles':10, 'Half marathon':13.1, 'Marathon':26.2, 'Ultra':31};
const fmtPace = v => { const s = Math.round(v * 60); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
function stats(p) {
  const t = today(), ws = p ? p.workouts.filter(w => w.type !== 'rest') : [], due = ws.filter(w => w.date <= t), runs = S.logs.filter(l => RUN.includes(l.type) && l.dist > 0);
  const st = {ws, due, doneN:due.filter(w => w.done).length, runs, miles:runs.reduce((a, l) => a + l.dist, 0), longest:runs.reduce((a, l) => Math.max(a, l.dist), 0)};
  st.rate = due.length ? Math.round(st.doneN / due.length * 100) : 0;
  st.pace = runs.filter(l => l.mins > 0).sort((a, b) => a.date.localeCompare(b.date)).map(l => ({d:l.date, v:l.mins / l.dist}));
  st.sets = ws.filter(w => w.type === 'strength').reduce((a, w) => a + (w.parts || []).reduce((b, x) => b + x.c.filter(Boolean).length, 0), 0);
  st.mat = S.logs.filter(l => l.type === 'mobility' || l.type === 'yoga').reduce((a, l) => a + (l.mins || 20), 0);
  st.streak = 0; let miss = 0; [...due].sort((a, b) => b.date.localeCompare(a.date)).filter(w => !(w.date === t && !w.done)).some(w => { if (w.done) { st.streak++; return false; } if (miss < 1) { miss++; st.shield = true; return false; } return true; });
  let d = today(); if (!hasJ(d)) d = add(d, -1); st.js = 0; while (hasJ(d)) { st.js++; d = add(d, -1); }
  st.wts = S.logs.filter(l => l.weight > 0).sort((a, b) => a.date.localeCompare(b.date));
  return st;
}
const kpi = (l, v, s, pct) => `<div class="kpi"><small>${l}</small><b>${v}</b><small>${s || ''}</small>${pct != null ? `<progress value="${clamp(pct, 0, 100)}" max="100"></progress>` : ''}</div>`;
const Q = {none:['Day one energy. The plan has nothing on you yet.', 'Blank slate. Go write something on it.', 'Your future self just rubbed their hands together.'], low:['Slow start? Even tortoises finish races (they just do not brag about splits).', 'Progress is a verb. Time to conjugate.', 'The plan misses you. Say hi to it today.'], mid:['Solid. You show up more than most gym memberships.', 'Consistency is quietly sneaking up on you.', 'Past the excuses, short of the glory: a great place to be.'], high:['Look at you, being all consistent and attractive.', 'Your streak is so good it should have a podcast.', 'Elite behavior. The couch has filed a missing-person report.']};
function vProg() {
  const p = P(); if (!p) return '<h2>Progress</h2><div class="quip">Nothing to measure yet. Go sweat so we have something to brag about.</div><button data-act="newplan">Create my plan</button>';
  const gk = new Set(p.gk?.length ? p.gk : p.goals || []), st = stats(p), k = [], ch = [], seed = dayNum(today());
  const runner = gk.has('faster') || gk.has('distance');
  k.push(kpi('Plan completion', st.rate + '%', `${st.doneN} of ${st.due.length} workouts`, st.rate), kpi('Plan streak', st.streak, st.streak ? (st.shield ? 'in a row, with one missed day forgiven' : 'workouts in a row') : 'start one today'));
  if (runner) { k.push(kpi('Total miles', st.miles.toFixed(1), `${(st.miles / 26.2).toFixed(1)} marathons' worth, ${Math.round(st.miles * 1609 / 400)} track laps`)); ch.push(['Weekly running miles', chart(weekly(st.runs, l => l.date, l => l.dist), 'bar', 'mi')]); }
  if (gk.has('faster')) { const best = st.pace.length ? Math.min(...st.pace.map(x => x.v)) : 0; k.push(kpi('Fastest pace', best ? fmtPace(best) + '/mi' : 'n/a', best ? `${Math.round((st.pace[0].v - best) * 60)} sec/mi faster than your first timed run` : 'log a run with time')); ch.push(['Pace (min per mile)', chart(st.pace.slice(-12).map(x => ({l:x.d.slice(5), v:+x.v.toFixed(2)})), 'line', 'min/mi')]); }
  if (gk.has('distance')) { const tg = DISTMI[p.intake?.dDist] || 0; k.push(kpi('Longest run', st.longest.toFixed(1) + ' mi', tg ? `${Math.round(st.longest / tg * 100)}% of your ${p.intake.dDist}` : '', tg ? st.longest / tg * 100 : null)); }
  if (gk.has('strength')) { k.push(kpi('Sets crushed', st.sets, `about ${st.sets * 8} reps moved`)); ch.push(['Sets completed per week', chart(weekly(st.ws.filter(w => w.type === 'strength'), w => w.date, w => (w.parts || []).reduce((b, x) => b + x.c.filter(Boolean).length, 0)), 'bar', 'sets')]); }
  if (gk.has('flex') || gk.has('yoga')) { k.push(kpi('Mat minutes', st.mat, `${(st.mat / 22).toFixed(1)} sitcom episodes of stretching`)); ch.push(['Mobility and yoga minutes per week', chart(weekly(S.logs.filter(l => l.type === 'mobility' || l.type === 'yoga'), l => l.date, l => l.mins || 20), 'bar', 'min')]); }
  if (gk.has('loss')) { const w = st.wts, f = w[0]?.weight, l = w[w.length - 1]?.weight, goal = parseFloat(p.intake?.lGoal), ch1 = w.length > 1 ? l - f : 0; k.push(kpi('Weight change', w.length > 1 ? (ch1 <= 0 ? '-' : '+') + Math.abs(ch1).toFixed(1) : 'n/a', w.length > 1 ? `${w.length} weigh-ins` : 'log body weight to track', goal && w.length > 1 && f !== goal ? (f - l) / (f - goal) * 100 : null)); ch.push(['Body weight', chart(w.slice(-12).map(x => ({l:x.date.slice(5), v:x.weight})), 'line', '')]); }
  if (gk.has('eat')) { const hd = Object.keys(S.hydration).filter(d => S.hydration[d] >= hydTarget(d)).length, hb = Object.values(S.habits).reduce((a, o) => a + Object.values(o).filter(Boolean).length, 0); k.push(kpi('Hydration wins', hd, 'days at your water target'), kpi('Habit checks', hb, 'good choices ticked off')); ch.push(['Water, last 7 days (oz)', chart([6, 5, 4, 3, 2, 1, 0].map(i => ({l:add(today(), -i).slice(5), v:S.hydration[add(today(), -i)] || 0})), 'bar', 'oz')]); }
  k.push(kpi('Journal streak', st.js, st.js ? 'days of showing up on paper' : 'five minutes, any day'));
  const wk = {}; st.due.forEach(w => { const m = monday(w.date); wk[m] = wk[m] || [0, 0]; wk[m][1]++; if (w.done) wk[m][0]++; });
  ch.push(['Completion by week (%)', chart(Object.keys(wk).sort().slice(-12).map(m => ({l:m.slice(5), v:Math.round(wk[m][0] / wk[m][1] * 100)})), 'bar', '%')]);
  const q = [pick(!st.due.length ? Q.none : st.rate < 40 ? Q.low : st.rate < 70 ? Q.mid : Q.high, seed)];
  if (st.streak >= 5) q.push(`A streak of ${st.streak}. Do not stop now, the calendar is watching with popcorn.`);
  if (st.miles >= 26.2) q.push('A marathon of miles logged. The medal is imaginary, the legs are real.');
  if (st.sets >= 50) q.push(`${st.sets} sets done. The weights are starting to recognize you.`);
  if (st.mat >= 60) q.push('Over an hour on the mat. Your hamstrings sent a thank-you card.');
  if (gk.has('loss') && st.wts.length > 1 && st.wts[st.wts.length - 1].weight < st.wts[0].weight) q.push('The scale is trending your way. It measures gravity, not worth.');
  return `<h2>Progress</h2><div class="quip">${q.slice(0, 3).map(esc).join('<br>')}</div><div class="kpis">${k.join('')}</div>${ch.map(([t, c]) => `<h3>${t}</h3>${c}`).join('')}${pbHtml(st)}${trophyHtml()}<button data-act="share">Share my week</button>`;
}
