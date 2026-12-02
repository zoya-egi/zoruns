'use strict';
/* Plan calendar, workout cards, pop-up sheets (add workout, log entry, injury), and log history. */
const WITTY = [
  'No plan yet. Bold strategy: hoping fitness arrives by osmosis. Let us build one instead.',
  'Your future self left a note: "please make a plan." They were very polite about it.',
  'This calendar is emptier than a gym on Super Bowl Sunday. Let us put some sneakers on it.',
  'Running without a plan is just chasing buses with extra steps.',
  'A goal without a plan is a wish wearing good shoes. Time to lace up.',
  'Your couch has had a great run. Time to give it some competition.'
];
function weekStrip(p) {
  const m = monday(today()), ws = p.workouts.filter(w => w.date >= m && w.date <= add(m, 6) && w.type !== 'rest'), done = ws.filter(w => w.done).length;
  return `<div class="strip"><b>This week: ${done} of ${ws.length} done</b>${ws.length && done < ws.length ? ` · ${ws.length - done} to go` : ws.length ? ' · all done, nicely played' : ''}<progress value="${done}" max="${ws.length || 1}"></progress>${nextTrophy()}${S.settings.cue ? `<small>Your cue: ${esc(S.settings.cue)}</small>` : ''}</div>`;
}
function vPlan() {
  const p = P();
  if (!p) return `<h2>Current plan</h2><div class="quip">${pick(WITTY, dayNum(today()))}</div><button data-act="newplan">Create my plan</button>`;
  let h = `<h2>${esc(p.name)}</h2>${weekStrip(p)}${stageBanner()}<div class="row"><button data-act="addform">+ Workout</button><button data-act="healthform">Report injury / illness</button>${hasCycleMode() ? '<button data-act="periodstart">Period started</button>' : ''}</div>`;
  h += `<div class="row seg"><button class="${ui.view === 'month' ? 'on' : ''}" data-act="view" data-v="month">Month</button><button class="${ui.view === 'week' ? 'on' : ''}" data-act="view" data-v="week">Week</button><button data-act="today">Today</button></div><p class="muted">Tip: drag a workout's ⠿ handle (or a letter in the calendar) onto another day to move it, or onto another workout to swap.</p>`;
  if (ui.view === 'month') {
    const label = parse(ui.mon + '-01').toLocaleString('default', {month:'long', year:'numeric'}), idx = {};
    p.workouts.forEach(w => (idx[w.date] = idx[w.date] || []).push(w));
    const first = monday(ui.mon + '-01'), lead = (parse(ui.mon + '-01').getDay() + 6) % 7, dim = new Date(+ui.mon.slice(0, 4), +ui.mon.slice(5, 7), 0).getDate(), rows = Math.ceil((lead + dim) / 7);
    h += `<div class="row"><button data-act="mon" data-d="-1">◀</button><b>${label}</b><button data-act="mon" data-d="1">▶</button></div><div class="cal">${DAYS.map(d => `<div class="h">${d}</div>`).join('')}`;
    for (let i = 0; i < rows * 7; i++) {
      const d = add(first, i), ws = idx[d] || [], hol = holidayOn(d);
      h += `<button class="cell ${d.slice(0, 7) === ui.mon ? '' : 'out'} ${d === today() ? 'today' : ''} ${d === ui.sel ? 'sel' : ''}" data-act="sel" data-date="${d}" data-drop="${d}"><span class="d">${+d.slice(8)}${hol ? ' ' + hol.e : ''}${cycleInfo(d)?.period ? ' <span class="per">●</span>' : ''}</span><span class="tags">${ws.map(w => `<span class="chip ${w.done ? 'ok' : ''}" data-drag="${w.id}" data-drop-w="${w.id}">${CODE[w.type]}${w.done ? '✓' : ''}</span>`).join('')}</span>${healthOn(d).length ? '<i>!</i>' : ''}</button>`;
    }
    h += `</div><details><summary>Legend</summary><p class="muted">${Object.entries(CODE).filter(([k]) => k !== 'rest').map(([k, c]) => `${c} ${TYPES[k]}`).join(', ')}, ✓ done, ! health note, ● period (estimated)</p></details>` + dayHtml(p, ui.sel);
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
actions.ics = () => {
  const p = P(), sc = $('#xs').value, tm = $('#xt').value; S.settings.exportTime = tm; save();
  const mon = monday(ui.sel), ws = p.workouts.filter(w => sc === 'plan' || (sc === 'week' ? w.date >= mon && w.date <= add(mon, 6) : w.date.slice(0, 7) === ui.mon));
  if (!ws.filter(w => w.type !== 'rest').length) { toast('Nothing to export for that range.'); return true; }
  download(`zoruns-${sc}.ics`, icsFor(p, ws, tm), 'text/calendar'); toast(`Exported ${ws.length} workouts. Open the file to add them to your calendar.`); return true;
};
function dayHtml(p, date) {
  const ws = p.workouts.filter(w => w.date === date), hol = holidayOn(date);
  return `<section class="day ${date === today() ? 'today' : ''}" data-drop="${date}"><b>${DAYS[(parse(date).getDay() + 6) % 7]} ${date.slice(5)}</b>${hol ? `<div class="flag">${hol.e} <b>${esc(hol.n)}</b>: ${esc(hol.tip)}</div>` : ''}${cycleNote(date)}${healthOn(date).map(healthFlag).join('')}${ws.map(wHtml).join('') || '<p class="muted">Nothing planned</p>'}</section>`;
}
function partsHtml(w) {
  const p = P(), lab = w.type === 'strength' ? 'Set' : 'Rep';
  const inw = (x, i, s) => isWt(x.t) ? `<input class="wt" type="text" inputmode="decimal" data-act="pw" data-id="${w.id}" data-p="${i}" data-s="${s}" placeholder="lbs" value="${esc((x.w || [])[s])}">` : '';
  const inp = (x, i, s, ph) => ph ? `<input class="act" type="text" data-act="pv" data-id="${w.id}" data-p="${i}" data-s="${s}" placeholder="${esc(ph)}" value="${esc(x.v[s])}">` : '';
  const cb = (x, i, s) => `<input type="checkbox" data-act="part" data-id="${w.id}" data-p="${i}" data-s="${s}" ${x.c[s] ? 'checked' : ''}>`;
  return (w.parts || []).length ? `<div class="parts">${w.parts.map((x, i) => { const ph = partPh(p, w, x);
    if (x.n === 1) return `<div class="pt"><label class="pl">${cb(x, i, 0)}<span>${esc(x.t)}</span></label>${inp(x, i, 0, ph)}${inw(x, i, 0)}</div>`;
    return `<div class="pt"><div class="pn">${esc(x.t)}</div>${x.c.map((c, s) => `<div class="set"><label class="pl">${cb(x, i, s)}<span>${lab} ${s + 1}</span></label>${inp(x, i, s, ph)}${inw(x, i, s)}</div>`).join('')}</div>`; }).join('')}</div>` : '';
}
function wHtml(w) {
  const mon = monday(w.date), opts = DAYS.map((d, i) => `<option value="${add(mon, i)}">${d} ${add(mon, i).slice(5)}</option>`).join('');
  const feel = w.done ? `<div class="row feel"><span class="muted">How did it feel?</span>${[['😣', 'rough'], ['😐', 'ok'], ['🙂', 'good'], ['😄', 'great']].map(([e, v]) => `<button data-act="feel" data-id="${w.id}" data-v="${v}" class="${w.feel === v ? 'on' : ''}">${e}</button>`).join('')}</div>` : '';
  return `<div class="card ${w.done ? 'done' : ''}" data-drop-w="${w.id}"><div class="row"><b>${w.done ? '✓ ' : ''}${esc(w.title)}</b><span class="grip" data-drag="${w.id}" title="Drag to move">⠿</span></div><span class="muted">${tl(w.type)}</span>${w.note ? `<div class="flag">${esc(w.note)}</div>` : ''}<p>${esc(w.desc)}</p>${partsHtml(w)}${feel}
  <div class="row"><button data-act="done" data-id="${w.id}">${w.done ? 'Undo' : 'Finish workout'}</button>${!w.done && (w.parts || []).length ? `<button data-act="checkall" data-id="${w.id}">Check all</button>` : ''}${w.type === 'yoga' ? `<button data-act="fresh" data-id="${w.id}">Fresh flow</button>` : ''}<button data-act="del" data-id="${w.id}">Delete</button></div>
  <select data-act="move" data-id="${w.id}"><option value="">Move or swap to…</option>${opts}<option value="+7">Next week, same day</option><option value="-7">Previous week, same day</option></select></div>`;
}

/* ---------- Pop-up sheets ---------- */
function sheetHtml() {
  const body = ui.form === 'add' ? addForm() : ui.form === 'health' ? healthForm() : ui.form === 'log' ? logForm(ui.logEdit === 'new' ? {date:today(), type:'easy'} : S.logs.find(l => l.id === ui.logEdit) || {date:today(), type:'easy'}) : '';
  return `<div class="bg" data-act="cancel"></div><div class="sheet" role="dialog"><div class="row"><span class="grab"></span><button data-act="cancel" class="x">Close</button></div>${body}</div>`;
}
const addForm = () => `<form data-form="add"><h3>Add a workout</h3><label>Type</label><select name="type" data-act="typesel">${Object.keys(TYPES).map(k => `<option value="${k}">${TYPES[k]}</option>`).join('')}</select><label>Date</label><input type="date" name="date" value="${ui.sel}"><label>Title (optional)</label><input type="text" name="title" placeholder="e.g. Morning shakeout">
<div data-for="easy,quality,long,trail"><label>Distance (miles)</label><input type="number" step="0.1" name="dist"><label>Target pace (optional, min/mi)</label><input type="text" name="pace" placeholder="9:30"></div>
<div data-for="strength"><label>Exercises, one per line (end with " x3" for 3 sets). Leave blank to auto-fill.</label><textarea name="ex" rows="5" placeholder="Goblet squat, 10 reps x3&#10;Push-ups, 12 reps x3"></textarea></div>
<div data-for="mobility"><label>Focus area</label><select name="area">${Object.keys(AREAMAP).map(a => `<option>${a}</option>`).join('')}</select></div>
<div data-for="yoga"><label>Style</label><select name="ystyle">${YSTY.map(x => `<option>${x[0]}</option>`).join('')}</select><label>Length</label><select name="ylen"><option>10-15 min</option><option selected>20-30 min</option><option>45-60 min</option><option>60+ min</option></select></div>
<div data-for="cross"><label>Activity</label><input type="text" name="act" placeholder="Bike, swim, hike…"><label>Minutes</label><input type="number" name="mins" value="30"></div>
<div data-for="${Object.keys(SDEF).join(',')}"><label>Duration (minutes, optional)</label><input type="number" name="mins2" placeholder="Leave blank for a typical length"></div>
<div data-for="hike,bike,walk"><label>Distance (miles, optional)</label><input type="number" step="0.1" name="dist2"></div>
<div data-for="racquet,team,sport"><label>Which sport or activity?</label><input type="text" name="act2" placeholder="Soccer, tennis, rock climbing…"></div>
<label>Notes (optional)</label><textarea name="desc" rows="2"></textarea><button>Add workout</button></form>`;
forms.add = (f, d) => {
  const p = P(), type = d.get('type'), date = d.get('date'), I = p.intake || {}; let title = d.get('title'), desc = d.get('desc') || '', dist = 0, parts = [], mins = 0;
  if (SDEF[type]) { const sb = sportBuild(type, +d.get('mins2') || 0, d.get('act2')); title = title || sb.title; desc = desc || sb.desc; parts = sb.parts; mins = sb.mins; dist = +d.get('dist2') || +d.get('dist') || 0; }
  else if (RUN.includes(type)) { dist = +d.get('dist') || 0; const pace = d.get('pace'); title = title || `${tl(type)}${dist ? ' ' + dist + ' mi' : ''}`; parts = [{t:`${type === 'easy' ? 'Easy run' : 'Run'}${dist ? ', ' + dist + ' mi' : ''}`, ph:pace ? `pace, ${pace}/mi` : 'pace (min/mi)'}]; }
  else if (type === 'strength') {
    parts = d.get('ex').split('\n').map(s => s.trim()).filter(Boolean).map(s => { const m = s.match(/^(.*?)\s+[x×]\s*(\d{1,2})$/i); return m ? {t:m[1], n:+m[2]} : {t:s}; });
    if (!parts.length) parts = strengthParts(p, 0, false); title = title || 'Strength';
  } else if (type === 'mobility') { const a = d.get('area'); parts = mobParts(p, 0, 0, AREAMAP[a]); title = title || 'Mobility: ' + a; }
  else if (type === 'yoga') { const q = {...p, intake:{...I, yStyle:[d.get('ystyle')], ySess:d.get('ylen')}}, y = yogaSession(q, Math.floor(Math.random() * 8), 0, date, false); title = title || y.title; desc = desc || y.desc; parts = y.parts; }
  else if (type === 'cross') { const a = d.get('act') || 'Cross-train'; title = title || a; parts = [{t:`${a}, ${+d.get('mins') || 30} min`}]; }
  else title = title || 'Rest';
  p.workouts.push({id:uid(), date, type, title, desc, dist, mins, done:false, parts:normParts(parts), meta:{}}); ui.sel = date; ui.mon = date.slice(0, 7); ui.form = null;
};

/* ---------- Log (history) ---------- */
function vLog() {
  const logs = [...S.logs].sort((a, b) => b.date.localeCompare(a.date));
  return `<h2>History</h2><button data-act="logform" data-id="new">+ Manual entry</button><p class="muted">Finished workouts land here automatically. Tap Edit to adjust time, effort or notes. You can also log a weight check-in.</p>` + (logs.map(l => `<div class="card"><b>${l.date}</b> ${l.type === 'weight' ? 'Weight check-in: ' + l.weight : esc(l.title || tl(l.type)) + ` <span class="muted">(${tl(l.type)})</span>`}<br>${l.type === 'weight' ? '' : [l.dist ? l.dist + ' mi' : '', l.mins ? l.mins + ' min' : '', l.rpe ? 'effort ' + l.rpe + '/10' : '', l.weight ? 'weight ' + l.weight : ''].filter(Boolean).join(' · ')}${l.notes ? '<br>' + esc(l.notes).replace(/\n/g, '<br>') : ''}${l.auto && !l.mins && RUN.includes(l.type) ? '<br><span class="muted">Add a pace in the workout for stats</span>' : ''}<br><button data-act="logform" data-id="${l.id}">Edit</button> <button data-act="dellog" data-id="${l.id}">Delete</button></div>`).join('') || '<p class="muted">Nothing logged yet.</p>');
}
const LT = () => Object.keys(TYPES).filter(k => k !== 'rest').concat('other').join(',');
const logForm = l => `<form data-form="log"><h3>${l.id ? 'Edit entry' : 'Manual entry'}</h3><input type="hidden" name="id" value="${esc(l.id)}"><label>What are you logging?</label><select name="type" data-act="typesel">${Object.keys(TYPES).filter(k => k !== 'rest').map(k => `<option value="${k}" ${k === l.type ? 'selected' : ''}>${TYPES[k]}</option>`).join('')}<option value="other" ${l.type === 'other' ? 'selected' : ''}>Other activity</option><option value="weight" ${l.type === 'weight' ? 'selected' : ''}>Weight check-in</option></select><label>Date</label><input type="date" name="date" value="${esc(l.date)}">
<div data-for="${LT()}"><label>Title</label><input type="text" name="title" value="${esc(l.title)}"></div>
<div data-for="easy,quality,long,trail,hike,bike,walk,row"><label>Distance (mi)</label><input type="number" step="0.01" name="dist" value="${l.dist || ''}"></div>
<div data-for="${LT()}"><label>Duration (min)</label><input type="number" step="0.1" name="mins" value="${l.mins || ''}"><label>Effort (1-10)</label><input type="number" min="1" max="10" name="rpe" value="${l.rpe || ''}"></div>
<div data-for="weight"><label>Weight</label><input type="number" step="0.1" name="weight" value="${l.weight || ''}"></div>
<label>Notes</label><textarea name="notes" rows="3">${esc(l.notes)}</textarea><button>Save</button></form>`;
forms.log = (f, d) => {
  const n = k => +d.get(k) || 0, type = d.get('type'), old = S.logs.find(l => l.id === d.get('id')), w = type === 'weight';
  const l = {...old, id:old?.id || uid(), date:d.get('date'), type, title:w ? 'Weight check-in' : d.get('title'), dist:w ? 0 : n('dist'), mins:w ? 0 : n('mins'), rpe:w ? 0 : n('rpe'), weight:w ? n('weight') : (old?.weight || 0), notes:d.get('notes'), edited:true};
  if (old) Object.assign(old, l); else S.logs.push(l); ui.form = null; ui.logEdit = null;
};
