'use strict';
/* Intake wizard + AI coach calls. */
const GL = ['Run faster','Run a longer distance','Get stronger','Get more flexible','Yoga practice','Lose weight','Eat better / cleaner'];
const GK = {faster:GL[0], distance:GL[1], strength:GL[2], flex:GL[3], yoga:GL[4], loss:GL[5], eat:GL[6]};
const DIST = ['1 mile','5K','10K','15K','10 miles','Half marathon','Marathon','Ultra','Other'];
const YSTY = [['Vinyasa','Flowing sequences linked to the breath. Moderate to energetic; builds heat, mobility and stamina.'], ['Hatha','Slower pacing with poses held for several breaths. Great for learning alignment and building a foundation.'], ['Power','Vigorous, strength-focused vinyasa with more holds, core work and sweat.'], ['Yin','Passive floor poses held 3-5 minutes to release hips, hamstrings and deep connective tissue. Quiet and meditative.'], ['Restorative','Fully supported poses with props like pillows and blankets for deep rest, recovery and better sleep.'], ['Ashtanga','A set, athletic sequence of poses linked by breath. Demanding, structured and repetitive by design.']];
const EQG = [
  ['eqCardio','Cardio',['Treadmill','Incline treadmill','Track access','Outdoor trails','Hills nearby','Stationary bike','Spin bike','Outdoor bike','Elliptical','Rowing machine','Stair climber','Air bike','Ski erg','Pool','Open water']],
  ['eqMach','Strength machines',['Leg press','Hack squat','Lat pulldown','Cable machine','Smith machine','Chest press','Shoulder press machine','Leg curl','Leg extension','Hip abductor/adductor','Seated row machine','Assisted pull-up']],
  ['eqFree','Free weights',['Barbell and rack','Dumbbells','Adjustable dumbbells','Kettlebells','Bench','Pull-up bar','Trap bar','Weight plates','EZ bar']],
  ['eqSmall','Small equipment',['Resistance bands','TRX/suspension','Medicine ball','Stability ball','Foam roller','Massage gun','Yoga mat','Yoga blocks/strap','Jump rope','Ab wheel','Sliders','Plyo box']]
];
const A = () => ui.ans, g = k => (A().goals || []).includes(GK[k]);
const val = k => esc(A()[k] ?? '');
const T = (k, l, ph = '') => `<label>${l}</label><input type="text" name="${k}" value="${val(k)}" placeholder="${esc(ph)}">`;
const N = (k, l, ph = '') => `<label>${l}</label><input type="number" step="any" name="${k}" value="${val(k)}" placeholder="${esc(ph)}">`;
const DT = (k, l) => `<label>${l}</label><input type="date" name="${k}" value="${val(k)}">`;
const X = (k, l, ph = '') => `<label>${l}</label><textarea name="${k}" rows="3" placeholder="${esc(ph)}">${val(k)}</textarea>`;
const SEL = (k, l, o) => `<label>${l}</label><select name="${k}"><option value="">Select…</option>${o.map(x => `<option ${A()[k] === x ? 'selected' : ''}>${esc(x)}</option>`).join('')}</select>`;
const CK = (k, l, o, src = A()) => `<fieldset><legend>${l}</legend>${o.map(x => `<label class="c"><input type="checkbox" name="${k}" value="${esc(x)}" ${(src[k] || []).includes(x) ? 'checked' : ''}> ${esc(x)}</label>`).join('')}</fieldset>`;
const eqForm = src => EQG.map(([k, l, o]) => CK(k, l, o, src)).join('') + `<label>Weight limits (e.g. dumbbells up to 25 lb)</label><input type="text" name="eqLimits" value="${esc(src.eqLimits)}"><label>Other equipment or specific machines (comma separated)</label><input type="text" name="eqOther" value="${esc(src.eqOther)}">`;
const aiReady = () => !!(S.settings.key || S.settings.proxy);

const STEPS = [
 {t:'Your goals', h: () => CK('goals', 'What do you want to work on? Choose all that apply.', GL) + ((A().goals || []).length > 1 ? SEL('top', 'If goals compete, which matters most?', A().goals) : '') + T('why', 'Why now? What would success look like?')},
 {t:'About you', h: () => T('uname', 'First name (optional, for greetings)') + DT('bday', 'Birthday (optional, for a small surprise)') + N('age', 'Age') + SEL('sex', 'Sex', ['Female','Male','Non-binary','Prefer not to say']) + T('height', 'Height (e.g. 5\'6" or 168 cm)') + T('weight', 'Current weight (with unit)') + SEL('job', 'Daily activity outside training', ['Desk job','Mix of sitting and moving','On my feet most of the day','Physical labor']) + N('sleep', 'Typical sleep per night (hours)') + SEL('stress', 'Stress level', ['Low','Medium','High'])},
 {t:'Goal details', h: () => {
   let h = '';
   if (g('faster')) h += '<h3>Run faster</h3>' + SEL('fDist', 'Distance you want to get faster at', DIST) + T('fNow', 'Current time or pace at that distance', 'e.g. 28:30 5K, or 9:10/mi') + T('fGoal', 'Goal time or pace') + DT('fDate', 'Target race or test date (optional)') + SEL('fLimit', 'What limits your speed, as you see it?', ['Not sure','Endurance fades late','Low top speed','Pacing','Consistency','Frequent injuries']);
   if (g('distance')) h += '<h3>Run a longer distance</h3>' + SEL('dDist', 'Target distance', DIST) + T('dGoal', 'Goal: finish comfortably, or a target time?') + DT('dDate', 'Event date (optional)') + SEL('dTerrain', 'Terrain', ['Road','Trail','Track','Treadmill','Mixed']) + SEL('dRW', 'Are run/walk intervals okay?', ['Yes','No','Not sure']);
   if (g('strength')) h += '<h3>Get stronger</h3>' + CK('sFocus', 'Focus areas', ['Overall','Upper body','Lower body','Glutes','Core','Max strength','Muscle size','Strength for running']) + T('sLifts', 'Target lifts or outcomes', 'e.g. squat 1.5x bodyweight, 10 pull-ups') + SEL('sStyle', 'Preferred style', ['Heavy, low reps','Moderate reps','Circuits','Bodyweight','No preference']);
   if (g('flex')) h += '<h3>Get more flexible</h3>' + CK('fxAreas', 'Areas to improve', ['Hamstrings','Hips','Quads','Calves/ankles','Shoulders','Upper back','Lower back','Splits','Full body']) + T('fxTarget', 'Target measures', 'e.g. palms flat on floor, full split, 60s deep squat hold') + SEL('fxBase', 'Standing forward fold today', ['Cannot reach shins','Reach shins','Reach toes','Palms to floor']) + SEL('fxTime', 'Daily time for mobility', ['5-10 min','10-20 min','20-30 min','30+ min']);
   if (g('yoga')) h += '<h3>Yoga</h3><p class="muted">Yoga here is self-guided. For every session the coach writes a fresh, named flow shaped by your goals, level, the day of the week, the season, and where you are in your plan. No videos needed.</p>' + CK('yStyle', 'Styles to mix in (pick any, or leave blank and the coach chooses)', YSTY.map(x => x[0])) + '<ul class="muted">' + YSTY.map(([n, d]) => `<li><b>${n}:</b> ${d}</li>`).join('') + '</ul>' + SEL('yLevel', 'Your level', ['Brand new','Beginner','Intermediate','Advanced']) + CK('yWhy', 'What you want from it', ['Flexibility','Strength','Balance','Stress relief','Recovery','Sleep']) + SEL('ySess', 'Session length', ['10-15 min','20-30 min','45-60 min','60+ min']) + T('yPoses', 'Poses you love or want to avoid');
   if (g('loss')) h += '<h3>Lose weight</h3>' + T('lGoal', 'Goal weight (with unit)') + T('lBy', 'Target date or timeframe') + SEL('lPace', 'Comfortable pace', ['Slow and sustainable (~0.5 lb/wk)','Moderate (~1 lb/wk)','Faster (~1.5-2 lb/wk)','Let the coach decide']) + T('lHist', 'Past attempts: what worked, what did not') + T('lWaist', 'Optional measurements (waist, etc.)');
   if (g('eat')) h += '<h3>Eat better / cleaner</h3>' + CK('eFocus', 'What to improve', ['More whole foods','More protein','More vegetables','Less sugar','Less processed food','Less alcohol','Hydration','Fueling for training','Meal prep','Portions']) + SEL('eDiet', 'Eating style', ['Omnivore','Vegetarian','Vegan','Pescatarian','Keto/low carb','Other']) + T('eRestrict', 'Allergies or foods you avoid') + T('eLike', 'Foods you love and want kept in') + SEL('eMeals', 'Meals per day', ['2','3','3 plus snacks','Flexible/intermittent']) + SEL('eCook', 'Weekday cooking time', ['Under 15 min','15-30 min','30-60 min','I love to cook']) + SEL('eBudget', 'Food budget', ['Tight','Moderate','Flexible']) + CK('eStruggle', 'Biggest struggles', ['Snacking','Late-night eating','Sweets','Eating out','Skipping meals','Portions','Energy crashes','Alcohol']) + SEL('eTrack', 'Do you track food?', ['Never','Sometimes','Regularly']) + X('eDay', 'Describe a typical day of eating');
   return h;
 }},
 {t:'Current fitness', h: () => {
   let h = '';
   if (g('faster') || g('distance')) h += '<h3>Running</h3>' + N('miles', 'Weekly miles now') + N('rpw', 'Runs per week now') + N('longRun', 'Longest run in the last month (mi)') + T('easyPace', 'Typical easy pace') + T('race', 'Recent race results (distance, time, date)') + SEL('rHist', 'Running experience', ['New (under 3 months)','3-12 months','1-3 years','3+ years']) + SEL('rBreak', 'Break from running in last 6 months?', ['No','1-4 weeks','1-3 months','3+ months']) + T('hr', 'Heart rate (resting / max), if known');
   if (g('strength')) h += '<h3>Strength</h3>' + SEL('sExp', 'Lifting experience', ['New','Under 1 year','1-3 years','3+ years']) + N('sDays', 'Lifting days per week now') + X('sNow', 'Current lifts (exercise, weight x reps)');
   if (g('flex') || g('yoga')) h += '<h3>Mobility / yoga</h3>' + SEL('yFreq', 'Current stretching or yoga', ['Never','A few times a month','1-2x per week','3+ per week']);
   if (g('loss') || g('eat')) h += '<h3>General</h3>' + SEL('actNow', 'Exercise per week now', ['None','1-2 sessions','3-4 sessions','5+ sessions']);
   return h + T('otherAct', 'Other regular activity (sports, cycling, swimming, walking)');
 }},
 {t:'Schedule & plan length', h: () => `<label>Plan length</label><div class="row"><input type="number" name="len" value="${val('len') || 12}" min="1"><select name="lenUnit"><option>weeks</option><option ${A().lenUnit === 'months' ? 'selected' : ''}>months</option></select></div>` + DT('start', 'Start date') + SEL('days', 'Training days per week', ['2','3','4','5','6','7']) + SEL('timeWk', 'Time per weekday session', ['Under 30 min','30-45 min','45-60 min','60-90 min','90+ min']) + SEL('timeWe', 'Time per weekend session', ['Under 45 min','45-90 min','90-120 min','2+ hours']) + SEL('tod', 'Preferred time of day', ['Early morning','Midday','Evening','Varies']) + '<fieldset><legend>Preferred workout by weekday (auto lets the coach choose)</legend>' + DAYS.map((d, i) => `<label class="c">${d} <select name="d${i}">${['auto','rest',...Object.keys(TYPES).filter(k => k !== 'rest')].map(o => `<option ${A()['d' + i] === o ? 'selected' : ''}>${o}</option>`).join('')}</select></label>`).join('') + '</fieldset>'},
 {t:'Equipment', h: () => '<p class="muted">You can change this any time in Profile without redoing your plan.</p>' + eqForm(A()) + SEL('eqWhere', 'Where you train', ['Home','Commercial gym','Mix','Outdoors mostly'])},
 {t:'Health & injuries', h: () => T('injNow', 'Current injuries or pain') + T('injPast', 'Past injuries (what, when, resolved?)') + T('aches', 'Recurring aches or problem areas') + T('medical', 'Medical conditions that affect exercise') + T('meds', 'Medications that affect exercise') + T('avoid', 'Movements you cannot or should not do') + SEL('clear', 'Doctor clearance for exercise', ['Not needed / not applicable','Yes, cleared','Not yet','Prefer not to say']) + SEL('cycle', 'Want cycle-aware adjustments?', ['Yes','No','Not applicable']) + SEL('ed', 'Any history with disordered eating the coach should be mindful of?', ['No','Yes, please keep food guidance gentle','Prefer not to say'])},
 {t:'Preferences', h: () => T('enjoy', 'Workouts you enjoy') + T('dislike', 'Workouts you dislike or want to avoid') + SEL('variety', 'Variety or routine?', ['Lots of variety','A mix','Consistent routine']) + SEL('social', 'Group or solo', ['Solo','Group','Mix']) + SEL('strict', 'Plan style', ['Strict plan','Flexible options']) + SEL('alc', 'Alcohol', ['None','Occasional','Regular']) + X('extra', 'Anything else the coach should know?')},
 {t:'Review & build', h: () => T('name', 'Plan name', 'My plan') + (aiReady() ? `<label class="c"><input type="checkbox" name="ai" value="1" ${A().ai === undefined || A().ai.length ? 'checked' : ''}> Use the AI coach (otherwise the built-in generator is used)</label>` : '<p class="muted">AI is not connected yet (Profile, AI settings), so the built-in generator will be used.</p>') + `<h3>Summary</h3><p class="muted">Goals: ${esc((A().goals || []).join(', '))}</p>`}
];

function vNew() {
  ui.ans = ui.ans || {}; ui.step = ui.step || 0; const s = STEPS[ui.step];
  return `<p class="muted">Step ${ui.step + 1} of ${STEPS.length}</p><h2>${s.t}</h2><form id="wiz">${s.h()}<br>${ui.step ? '<button type="button" data-act="wback">Back</button> ' : ''}<button>${ui.step === STEPS.length - 1 ? 'Build my plan' : 'Next'}</button></form>`;
}
actions.newplan = () => { ui.ans = {...S.equip, start:today(), len:12}; ui.step = 0; ui.tab = 'new'; };
function collect() {
  const f = $('#wiz'); if (!f) return; const d = new FormData(f);
  new Set([...f.elements].map(e => e.name).filter(Boolean)).forEach(n => { const first = f.elements[n]; ui.ans[n] = (first.type === 'checkbox' || first[0]?.type === 'checkbox') ? d.getAll(n) : d.get(n); });
}
document.addEventListener('click', e => { if (e.target.dataset.act === 'wback') { collect(); ui.step--; render(); scrollTo(0, 0); } });
document.addEventListener('change', e => { if (ui.tab === 'new' && ui.step === 0 && e.target.name === 'goals') { collect(); render(); } });
document.addEventListener('submit', async e => {
  if (e.target.id !== 'wiz') return; e.preventDefault(); collect();
  if (ui.step === 0 && !(A().goals || []).length) return toast('Pick at least one goal.');
  if (ui.step < STEPS.length - 1) { ui.step++; render(); scrollTo(0, 0); return; }
  await build(e.submitter);
});

/* ---------- Build the plan ---------- */
async function build(btn) {
  btn.disabled = true; const a = A(), n = +a.len || 12;
  const weeks = clamp(a.lenUnit === 'months' ? Math.round(n * 4.345) : n, 2, 52);
  const list = eqFlat(a), prefs = {}; for (let i = 0; i < 7; i++) prefs[i] = a['d' + i] || 'auto';
  const gk = Object.keys(GK).filter(k => g(k));
  const intake = Object.fromEntries(Object.entries(a).filter(([k, v]) => v && v.length && !/^(d\d|ai|name)$/.test(k)));
  const p = {name:a.name || 'My plan', gk, goals:gk.filter(k => ['faster', 'distance', 'strength', 'loss', 'flex'].includes(k)), weeks, start:monday(a.start || today()), days:+a.days || 4, miles:+a.miles || 0, longRun:+a.longRun || 0, eq:eqCodes(list), prefs, intake:{...intake, equipmentList:list, planWeeks:weeks}};
  S.equip = {eqLimits:a.eqLimits || '', eqOther:a.eqOther || ''}; EQG.forEach(([k]) => S.equip[k] = a[k] || []);
  if (a.uname) S.settings.name = a.uname; if (a.bday) S.settings.bday = a.bday;
  let ai = null;
  if (aiReady() && (a.ai === undefined || a.ai.length)) { try { ai = await aiPlan(p, t => btn.textContent = t); } catch (err) { toast('AI plan failed (' + err.message + '). Used the built-in generator.'); } }
  p.workouts = ai ? ai.workouts : algoPlan(p); p.summary = ai?.summary || ''; p.weekNotes = ai?.weekNotes || {};
  p.nutrition = ai?.nutrition?.length ? ai.nutrition : defaultNutrition(new Set(gk), (a.ed || '').startsWith('Yes'));
  p.id = uid(); p.created = today(); S.plans.push(p); S.active = p.id; focusNow(p); ui.tab = 'plan'; ui.ans = {}; ui.step = 0; save(); render();
}

/* ---------- AI coach (direct with a key, or through your proxy so the key stays on a server) ---------- */
const SYS = `You are an elite running coach, strength and mobility coach, yoga teacher and sports nutritionist in one. Build a safe, progressive, personalized plan from the athlete JSON.
Rules: honor every goal, weighted by the stated priority ("top"). Use ONLY the listed equipment and its limits. Respect day preferences (prefs: weekday index 0=Mon; "auto" means you choose), session time limits, injuries, medical notes and "avoid" movements; when in doubt choose the conservative option. Progress gradually (about 5-10% weekly load increases), deload every 4th week, include benchmark sessions, and taper before a target event.
EVERY workout needs "parts": the sub-exercises the athlete ticks off. Each part is {"t":"text","sets":n} (sets defaults to 1). Intervals: warm-up, one part for the rep block with sets = number of reps, cool-down. Strength: one part per exercise with reps in the text and sets = number of sets. Mobility: specific named exercises with hold time or reps and sides, varied from session to session and progressing over the weeks; include foam rolling only if a foam roller is listed. Yoga is self-guided: write a fresh, named, creative flow for every session as an ordered list of poses with breaths or minutes, never repeating a flow, shaped by the athlete's goals, styles, level, session length, the weekday, the season and the phase of the plan (weeks come with start dates and seasons).
For weight loss use a slow, sustainable pace (no more than about 1% of body weight per week). If disordered-eating history is noted give no calorie or weight targets and keep food guidance gentle. For eating goals give practical habit-based guidance matched to diet style, restrictions, cooking time, budget and struggles, plus fueling and hydration around workouts. If cycle-aware adjustments are wanted, add notes on adjusting intensity. You are not a doctor: advise seeing one for medical concerns.
Return ONLY JSON: {"summary":"how you balanced the goals and what to expect","nutrition":["guidance bullet"],"weekNotes":[{"week":1,"note":"training and nutrition focus"}],"workouts":[{"week":1,"day":0,"type":"easy|quality|long|strength|mobility|yoga|cross|rest","title":"","desc":"","dist":0,"parts":[{"t":"","sets":1}]}]}. dist is miles for runs only. day 0=Monday. "summary" and "nutrition" only in the first chunk; later chunks return weekNotes and workouts only.`;
const SYS_ADJ = `You are the same elite coach. The athlete's plan is already in progress. Revise ONLY the upcoming workouts that must change because of the change described, keeping their ids and dates and keeping the plan's progression otherwise. Illness: rest through recovery, then a graded return (easy, reduced volume) over several days. Injury: remove or replace aggravating movements, keep training unaffected body parts, use low-impact cross-training of similar duration, then ramp back gradually; if severe, sharp, swollen, numb or persistent, say to see a clinician in "note". Period: optional lighter intensity. Equipment change: rewrite only workouts that use removed equipment or could use added equipment, keeping purpose, volume and progression. A request for a fresh yoga flow means a brand-new creative self-guided flow. Every workout keeps "parts" ({"t":"","sets":1}). Return ONLY JSON: {"note":"one short sentence","workouts":[{"id":"","type":"easy|quality|long|strength|mobility|yoga|cross|rest","title":"","desc":"","dist":0,"parts":[{"t":"","sets":1}]}]}.`;
async function callAI(body) {
  const s = S.settings, r = s.proxy
    ? await fetch(s.proxy, {method:'POST', headers:{'content-type':'application/json'}, body:JSON.stringify(body)})
    : await fetch('https://api.anthropic.com/v1/messages', {method:'POST', headers:{'content-type':'application/json', 'x-api-key':s.key, 'anthropic-version':'2023-06-01', 'anthropic-dangerous-direct-browser-access':'true'}, body:JSON.stringify(body)});
  const j = await r.json(); if (!r.ok) throw new Error(j.error?.message || r.status);
  const t = j.content.map(c => c.text || '').join(''); return JSON.parse(t.slice(t.indexOf('{'), t.lastIndexOf('}') + 1));
}
async function aiPlan(p, progress) {
  const out = {workouts:[], weekNotes:{}}; let prev = null, si = 0;
  for (let s = 1; s <= p.weeks; s += 3) {
    const e = Math.min(s + 2, p.weeks); progress(`Building weeks ${s}-${e} of ${p.weeks}…`);
    const weeks = []; for (let k = s; k <= e; k++) weeks.push({week:k, startDate:add(p.start, (k - 1) * 7), season:seasonOf(add(p.start, (k - 1) * 7)), deload:k % 4 === 0});
    const msg = {athlete:p.intake, prefs:p.prefs, trainingDaysPerWeek:p.days, totalWeeks:p.weeks, generateWeeks:weeks, previousWeek:prev, note:'Assume the northern hemisphere seasons given.'};
    const r = await callAI({model:'claude-sonnet-5-5', max_tokens:12000, system:SYS, messages:[{role:'user', content:JSON.stringify(msg)}]});
    if (s === 1) { out.summary = r.summary; out.nutrition = r.nutrition; }
    (r.weekNotes || []).forEach(w => out.weekNotes[w.week] = w.note);
    r.workouts.forEach(w => { const o = {id:uid(), date:add(p.start, (w.week - 1) * 7 + w.day), type:TYPES[w.type] ? w.type : 'easy', title:w.title, desc:w.desc, dist:w.dist, done:false, parts:normParts(w.parts), meta:{w:w.week - 1, deload:w.week % 4 === 0}}; if (o.type === 'strength') o.meta.si = si++; out.workouts.push(o); });
    prev = r.workouts.filter(w => w.week === e).map(w => `${w.day}:${w.type}:${w.title}`);
  }
  return out;
}
async function aiAdjust(p, ctx, targets, tag) {
  const msg = {athlete:p.intake, equipment:eqList(p), change:ctx, upcoming:targets.map(w => ({id:w.id, date:w.date, type:w.type, title:w.title, desc:w.desc, dist:w.dist, parts:(w.parts || []).map(x => ({t:x.t, sets:x.n}))}))};
  const r = await callAI({model:'claude-sonnet-5-5', max_tokens:12000, system:SYS_ADJ, messages:[{role:'user', content:JSON.stringify(msg)}]});
  let n = 0;
  (r.workouts || []).forEach(o => { const w = p.workouts.find(x => x.id === o.id); if (!w || w.done) return; if (tag) { setW(w, o); w.adjBy = tag; w.note = r.note || 'Adjusted by your coach'; } else permW(w, o); n++; });
  return n;
}
async function adjustEquipment(p, added, removed) {
  const t = today(), targets = p.workouts.filter(w => !w.done && w.date >= t && !w.adjBy && ['strength', 'cross', 'mobility', 'yoga'].includes(w.type)).slice(0, 40);
  if (aiReady() && targets.length) { try { return await aiAdjust(p, {reason:'equipment changed', added, removed}, targets, null); } catch (err) { toast('AI update failed (' + err.message + '). Used built-in rules.'); } }
  return ruleEquipment(p);
}
