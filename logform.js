'use strict';
/* Manual log entry: every activity asks its own relevant questions. "Run" is one choice with a follow-up for the kind of run. */
const RKIND = {'Easy run':'easy', 'Quality (tempo, intervals, hills)':'quality', 'Long run':'long', 'Race':'quality', 'Trail run':'trail'};
const rkindOf = l => l.x?.rkind || Object.keys(RKIND).find(k => RKIND[k] === l.type) || 'Easy run';
const typeOpts = (cur, forLog) => `<option value="run" ${RUN.includes(cur) || cur === 'run' ? 'selected' : ''}>Run</option>` + Object.keys(TYPES).filter(k => !RUN.includes(k) && (!forLog || k !== 'rest')).map(k => `<option value="${k}" ${k === cur ? 'selected' : ''}>${TYPES[k]}</option>`).join('');
const YOGA_NAMES = () => (typeof YSTY !== 'undefined' ? YSTY.map(x => x[0]) : ['Hatha', 'Vinyasa', 'Yin', 'Restorative', 'Ashtanga']);
// field: [name, label, kind (n number, t text, s select, a textarea), options or placeholder]
const LFG = [
 {id:'run', f:['run'], fields:[['rkind', 'What kind of run?', 's', Object.keys(RKIND)], ['dist', 'Distance (mi)', 'n'], ['mins', 'Time (min)', 'n'], ['terrain', 'Where?', 's', ['Road', 'Trail', 'Track', 'Treadmill']], ['elev', 'Elevation gain (ft, optional)', 'n'], ['detail', 'Splits or interval details (optional)', 'a', 'e.g. 6 x 800 m at 3:30, 2 min jog between'], ['rpe', 'Effort (1-10)', 'n']]},
 {id:'str', f:['strength'], fields:[['focus', 'Focus', 's', ['Full body', 'Lower body', 'Upper body', 'Core', 'Glutes']], ['lines', 'Exercises, one per line', 'a', 'Squat 3 x 8 @ 95 lb\nPush-ups 3 x 12'], ['mins', 'Duration (min)', 'n'], ['rpe', 'Effort (1-10)', 'n']]},
 {id:'yog', f:['yoga'], fields:[['ystyle', 'Style', 's', YOGA_NAMES()], ['lines', 'Flow, one pose or sequence per line', 'a', 'Sun salutation A x 5\nWarrior II, 5 breaths each side\nPigeon, 1 min each side'], ['mins', 'Duration (min)', 'n'], ['rpe', 'Effort (1-10)', 'n']]},
 {id:'mob', f:['mobility'], fields:[['area', 'Focus area', 's', ['Full body', 'Hips', 'Hamstrings', 'Shoulders', 'Back', 'Ankles and calves', 'Pelvic floor']], ['lines', 'Exercises, one per line', 'a', 'Hip 90/90, 1 min each side'], ['mins', 'Duration (min)', 'n']]},
 {id:'swm', f:['swim'], fields:[['senv', 'Where?', 's', ['Pool', 'Open water']], ['plen', 'Pool length (if pool)', 's', ['25 yd', '25 m', '50 m', 'Other']], ['sdist', 'Distance swum', 'n'], ['sunit', 'Unit', 's', ['yards', 'meters', 'miles']], ['stroke', 'Main stroke', 's', ['Freestyle', 'Mixed', 'Breaststroke', 'Backstroke', 'Butterfly', 'Drills']], ['detail', 'Sets (optional)', 'a', 'e.g. 4 x 100 free, 30 sec rest'], ['mins', 'Time (min)', 'n'], ['rpe', 'Effort (1-10)', 'n']]},
 {id:'bik', f:['bike'], fields:[['setting', 'Where?', 's', ['Outdoor', 'Indoor trainer', 'Spin class']], ['dist', 'Distance (mi)', 'n'], ['mins', 'Time (min)', 'n'], ['elev', 'Elevation gain (ft, optional)', 'n'], ['watts', 'Average watts (optional)', 'n'], ['rpe', 'Effort (1-10)', 'n']]},
 {id:'hik', f:['hike'], fields:[['trail', 'Trail or place', 't'], ['dist', 'Distance (mi)', 'n'], ['mins', 'Time (min)', 'n'], ['elev', 'Elevation gain (ft)', 'n'], ['pack', 'Carrying a pack?', 's', ['No', 'Light pack', 'Heavy pack']], ['rpe', 'Effort (1-10)', 'n']]},
 {id:'wlk', f:['walk'], fields:[['setting', 'Where?', 's', ['Outdoor', 'Treadmill', 'Indoor']], ['dist', 'Distance (mi)', 'n'], ['mins', 'Time (min)', 'n'], ['rpe', 'Effort (1-10)', 'n']]},
 {id:'row', f:['row'], fields:[['renv', 'Where?', 's', ['Rowing machine', 'On the water']], ['rdist', 'Distance (meters)', 'n'], ['split', 'Average split per 500 m (optional)', 't', '2:05'], ['mins', 'Time (min)', 'n'], ['rpe', 'Effort (1-10)', 'n']]},
 {id:'cls', f:['pilates', 'lagree', 'barre', 'hiit', 'dance', 'boxing'], fields:[['format', 'Format', 's', ['Studio class', 'Online or video', 'Self-guided']], ['lines', 'What you did, one exercise or round per line (optional)', 'a'], ['mins', 'Duration (min)', 'n'], ['rpe', 'Effort (1-10)', 'n']]},
 {id:'clm', f:['climb'], fields:[['setting', 'Where?', 's', ['Indoor gym', 'Outdoor']], ['style', 'Style', 's', ['Bouldering', 'Top rope', 'Lead', 'Mixed']], ['grade', 'Hardest grade sent', 't', 'V3, 5.10a'], ['routes', 'Number of routes or problems', 'n'], ['mins', 'Duration (min)', 'n'], ['rpe', 'Effort (1-10)', 'n']]},
 {id:'spt', f:['racquet', 'team', 'sport'], fields:[['sport', 'Which sport?', 't', 'Tennis, soccer, pickleball…'], ['result', 'Result or score (optional)', 't'], ['mins', 'Duration (min)', 'n'], ['rpe', 'Effort (1-10)', 'n']]},
 {id:'crs', f:['cross'], fields:[['activity', 'Activity', 't'], ['dist', 'Distance (mi, optional)', 'n'], ['mins', 'Duration (min)', 'n'], ['rpe', 'Effort (1-10)', 'n']]},
 {id:'oth', f:['other'], fields:[['activity', 'What did you do?', 't'], ['dist', 'Distance (mi, optional)', 'n'], ['mins', 'Duration (min)', 'n'], ['rpe', 'Effort (1-10)', 'n']]},
 {id:'wgt', f:['weight'], fields:[['weight', 'Weight', 'n']]}
];
const lfOf = t => LFG.find(g => g.f.includes(RUN.includes(t) ? 'run' : t));
function lfField(g, [n, l, k, o], x) {
  const nm = `${g.id}_${n}`, v = x[n] ?? '';
  if (k === 's') return `<label>${l}</label><select name="${nm}">${o.map(y => `<option ${v === y ? 'selected' : ''}>${esc(y)}</option>`).join('')}</select>`;
  if (k === 'a') return `<label>${l}</label><textarea name="${nm}" rows="4" placeholder="${esc(o || '')}">${esc(v)}</textarea>`;
  if (k === 'n') return `<label>${l}</label><input type="number" step="any" inputmode="decimal" name="${nm}" value="${esc(v)}">`;
  return `<label>${l}</label><input type="text" name="${nm}" value="${esc(v)}" placeholder="${esc(o || '')}">`;
}
const logForm = l => {
  const cur = RUN.includes(l.type) ? 'run' : l.type, g0 = lfOf(l.type), x = {...(l.x || {}), dist:l.dist || '', mins:l.mins || '', rpe:l.rpe || '', weight:l.weight || '', rkind:rkindOf(l)};
  return `<form data-form="log"><h3>${l.id ? 'Edit entry' : 'Manual entry'}</h3><input type="hidden" name="id" value="${esc(l.id)}"><label>What are you logging?</label><select name="type" data-act="typesel">${typeOpts(l.type, true)}<option value="other" ${l.type === 'other' ? 'selected' : ''}>Other activity</option><option value="weight" ${l.type === 'weight' ? 'selected' : ''}>Weight check-in</option></select><label>Date</label><input type="date" name="date" value="${esc(l.date)}">`
  + LFG.map(g => `<div data-for="${g.f.join(',')}">${g.fields.map(f => lfField(g, f, g === g0 ? x : {})).join('')}</div>`).join('')
  + `<label>Title (optional)</label><input type="text" name="title" value="${esc(l.title)}"><label>Notes</label><textarea name="notes" rows="3">${esc(l.un ?? l.notes)}</textarea><button>Save</button></form>`;
};
forms.log = (f, d) => {
  const old = S.logs.find(l => l.id === d.get('id')); let type = d.get('type');
  const g = lfOf(type), nm = k => `${g.id}_${k}`, x = {}; g.fields.forEach(([k]) => { const v = d.get(nm(k)); if (v) x[k] = v; });
  if (type === 'run') type = RKIND[x.rkind] || 'easy';
  const n = k => +x[k] || 0, w = type === 'weight'; let dist = n('dist');
  if (type === 'swim') dist = x.sdist ? +(+x.sdist / ({yards:1760, meters:1609.34, miles:1}[x.sunit] || 1)).toFixed(2) : 0;
  if (type === 'row') dist = x.rdist ? +(+x.rdist / 1609.34).toFixed(2) : 0;
  const skip = ['dist', 'mins', 'rpe', 'weight', 'rkind', 'sdist', 'sunit', 'rdist'], lab = Object.fromEntries(g.fields.map(f => [f[0], f[1]]));
  const det = [];
  if (type === 'swim' && x.sdist) det.push(`Swam ${x.sdist} ${x.sunit} (${x.senv}${x.senv === 'Pool' && x.plen ? ', ' + x.plen + ' pool' : ''})`);
  if (type === 'row' && x.rdist) det.push(`Rowed ${x.rdist} m (${x.renv})`);
  if (RUN.includes(type) || type === 'quality') det.push(x.rkind);
  Object.entries(x).filter(([k]) => !skip.includes(k) && !(type === 'swim' && ['senv', 'plen'].includes(k)) && !(type === 'row' && k === 'renv')).forEach(([k, v]) => det.push(/\n/.test(v) ? `${lab[k].replace(/ \(.*\)/, '')}:\n${v}` : `${lab[k].replace(/ \(.*\)/, '')}: ${v}`));
  const un = d.get('notes') || '', auto = w ? 'Weight check-in' : (d.get('title') || (type === 'swim' ? 'Swim' : tl(type)));
  const l = {...old, id:old?.id || uid(), date:d.get('date'), type, x, un, title:w ? 'Weight check-in' : auto, dist:w ? 0 : dist, mins:w ? 0 : n('mins'), rpe:w ? 0 : n('rpe'), weight:w ? n('weight') : (old?.weight || 0), notes:(w ? [] : det).concat(un ? [un] : []).join('\n'), edited:true};
  const p = P(), wt = old?.wid && p?.workouts.find(x => x.id === old.wid), wtype = TYPES[type] ? type : 'cross';
  if (p) {
    if (w) { if (wt?.meta?.manual) p.workouts = p.workouts.filter(x => x !== wt); delete l.wid; }
    else if (wt) { if (wt.meta?.manual) Object.assign(wt, {date:l.date, type:wtype, title:l.title, dist:l.dist, mins:l.mins}); else if (wt.date !== l.date) moveW(wt.id, l.date, false); }
    else { const nw = {id:uid(), date:l.date, type:wtype, title:l.title, desc:'Logged manually', dist:l.dist, mins:l.mins, done:true, doneAt:new Date().toISOString(), parts:[], meta:{manual:true}}; p.workouts.push(nw); l.wid = nw.id; ui.sel = l.date; ui.mon = l.date.slice(0, 7); }
  }
  if (old) Object.assign(old, l); else S.logs.push(l); ui.form = null; ui.logEdit = null;
};
