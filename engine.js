'use strict';
/* Engine: exercise libraries, built-in plan generator, health/equipment adjustments, calendar export. */
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const rnd5 = x => Math.max(1, Math.round(x * 2) / 2);
const seasonOf = d => { const m = +d.slice(5, 7); return m >= 3 && m <= 5 ? 'spring' : m >= 6 && m <= 8 ? 'summer' : m >= 9 && m <= 11 ? 'autumn' : 'winter'; };
const eqList = p => p.intake?.equipmentList || [].concat(p.eq?.includes('gym') ? ['Barbell and rack', 'Cable machine'] : [], p.eq?.includes('db') ? ['Dumbbells'] : [], p.eq?.includes('bands') ? ['Resistance bands'] : [], p.eq?.includes('bike') ? ['Stationary bike'] : [], p.eq?.includes('pool') ? ['Pool'] : []);
const eqHas = (p, rx) => eqList(p).some(x => rx.test(x));
function eqCodes(list) { const h = r => list.some(x => r.test(x)), c = []; if (h(/barbell|leg press|cable|smith/i)) c.push('gym'); if (h(/dumbbell|kettlebell/i)) c.push('db'); if (h(/band|trx/i)) c.push('bands'); if (h(/bike|spin/i)) c.push('bike'); if (h(/pool/i)) c.push('pool'); return c; }

const MOB = {
  hips: ['90/90 hip switches, 8 per side', 'Couch stretch, {60}s per side', 'Pigeon pose, {60}s per side', 'Low lunge with overhead reach, {45}s per side', 'Frog stretch, {60}s', 'Cossack squats, 8 per side'],
  hamstrings: ['Leg swings front to back, 12 per side', 'Supine hamstring stretch with strap or towel, {60}s per side', 'Standing forward fold with soft knees, {60}s', 'Single-leg RDL reach, 8 per side', 'Seated pike stretch, {60}s'],
  quads: ['Standing quad stretch, {45}s per side', 'Prone quad stretch with strap, {45}s per side', 'Reverse lunge with back-arm reach, 8 per side', 'Half-kneeling quad stretch, {45}s per side'],
  calves: ['Wall calf stretch, straight knee, {45}s per side', 'Bent-knee soleus stretch, {45}s per side', 'Knee-to-wall ankle rocks, 10 per side', 'Ankle circles, 10 each direction per side', 'Downward dog pedal, 10 per side'],
  shoulders: ['Wall slides, 10 slow reps', 'Thread the needle, 8 per side', 'Doorway pec stretch, {45}s per side', 'Cross-body shoulder stretch, {30}s per side', 'Sleeper stretch, {45}s per side'],
  upback: ['Cat-cow, 10 slow reps', 'Open books (side-lying rotation), 8 per side', 'Thoracic extension over a rolled towel, 8 reps', "Child's pose with side reach, {45}s per side"],
  lowback: ['Cat-cow, 10 slow reps', 'Supine knee-to-chest, {45}s per side', 'Supine spinal twist, {60}s per side', 'Bird-dog, 8 per side', 'Dead bug, 8 per side'],
  splits: ["Half splits (runner's stretch), {60}s per side", 'Low lunge hold, {60}s per side', 'Wide-leg forward fold, {60}s', 'Frog stretch, {60}s', 'Supported front split on blocks or cushions, {45}s per side'],
  pelvic: ['Diaphragmatic breathing with gentle pelvic floor lift on the exhale and full release on the inhale, 10 breaths', 'Glute bridge, exhale to lift, 10 reps', 'Side-lying clamshell, 12 per side', 'Bird-dog, 8 per side', 'Happy baby, {60}s', 'Deep squat (malasana) with relaxed pelvic floor, {60}s'],
  full: ["World's greatest stretch, 5 per side", 'Down dog to cobra flow, 8 reps', 'Deep squat hold, {60}s', 'Cat-cow, 10 slow reps', 'Thread the needle, 8 per side']
};
const pelvicOn = p => /Sometimes|Often/.test(p.intake?.pelvic || '') || ['pregnant', 'postpartum'].includes(p.stage || stageKey(p.intake?.stage));
const AREAMAP = {'Pelvic floor':'pelvic', 'Hamstrings':'hamstrings','Hips':'hips','Quads':'quads','Calves/ankles':'calves','Shoulders':'shoulders','Upper back':'upback','Lower back':'lowback','Splits':'splits','Full body':'full'};
function mobParts(p, mi, wk, only) {
  const sel = only ? [only] : (p.intake?.fxAreas || []).map(a => AREAMAP[a]).filter(Boolean); let areas = sel.length ? sel : ['hips', 'hamstrings', 'calves', 'upback'];
  if (!only && pelvicOn(p) && !areas.includes('pelvic')) areas = [...areas, 'pelvic'];
  const bump = Math.min(30, Math.floor(wk / 3) * 10), out = [], seen = new Set();
  for (let k = 0; out.length < 6 && k < 30; k++) { const l = MOB[areas[k % areas.length]], t = l[(mi + Math.floor(k / areas.length)) % l.length]; if (!seen.has(t)) { seen.add(t); out.push(t); } }
  const parts = [{t:'Warm-up: 2 min easy march and arm circles'}].concat(out.map(t => ({t:t.replace(/\{(\d+)\}/g, (m, x) => +x + bump)})));
  if (eqHas(p, /foam/i) && !only) parts.push({t:'Foam roll quads, glutes, calves, 60 sec each'});
  parts.push({t:'Finish: 5 slow belly breaths on your back'});
  return parts;
}

const YF = [
  {name:'Sun & Steady', styles:['Vinyasa','Power','Hatha'], tags:['Flexibility','Strength','Stress relief'], parts:['Centering: seated breath, 1 min','Cat-cow and thread the needle, 1 min','Downward dog, 5 breaths','Sun Salutation A, 3 rounds','Sun Salutation B, 2 rounds','Warrior II to reverse warrior, 5 breaths per side','Triangle pose, 5 breaths per side','Bridge pose, 3 slow rounds','Supine twist, 1 min per side','Savasana, 3 min']},
  {name:'Power Core Flow', styles:['Power','Vinyasa'], tags:['Strength'], parts:['Centering breath, 1 min','Sun Salutation A, 3 rounds','Chair pose with twist, 5 breaths per side','Plank to side plank flow, 3 per side','Boat pose, 3 rounds of 5 breaths','Warrior III, 5 breaths per side','Crescent lunge with twist, 5 breaths per side','Locust and bow pose, 3 rounds',"Happy baby, 1 min",'Savasana, 3 min']},
  {name:'Hips & Hamstrings Unwind', styles:['Hatha','Yin','Restorative'], tags:['Flexibility','Recovery'], parts:['Seated centering, 1 min','Supine hamstring stretch with strap, 1 min per side','Low lunge, 1 min per side','Half splits, 1 min per side','Pigeon pose, 90 sec per side','Butterfly pose, 2 min','Wide-leg forward fold, 1 min','Supine figure-4, 1 min per side','Legs up the wall, 3 min','Savasana, 3 min']},
  {name:'Slow Yin: Deep Release', styles:['Yin'], tags:['Flexibility','Stress relief','Sleep'], parts:['Seated breath awareness, 2 min','Butterfly, 3 min','Dragon pose (low lunge), 3 min per side','Sleeping swan, 3 min per side','Caterpillar fold, 3 min','Reclined twist, 2 min per side','Savasana, 4 min']},
  {name:'Evening Restore', styles:['Restorative','Yin'], tags:['Sleep','Stress relief','Recovery'], parts:["Supported child's pose, 4 min",'Supported bridge on a block or pillow, 4 min','Reclined bound angle with bolster, 4 min','Legs up the wall, 5 min','Supported twist, 2 min per side','Savasana with slow 4-6 breathing, 5 min']},
  {name:'Balance & Focus', styles:['Hatha','Vinyasa'], tags:['Balance','Stress relief'], parts:['Mountain pose and breath, 1 min','Tree pose, 5 breaths per side','Eagle pose, 5 breaths per side','Warrior III, 5 breaths per side','Half moon, 5 breaths per side','Chair to forward fold flow, 5 rounds','Dancer pose, 5 breaths per side','Seated forward fold, 1 min','Savasana, 3 min']},
  {name:"Runner's Recovery Flow", styles:['Hatha','Yin','Vinyasa'], tags:['Recovery','Flexibility'], parts:['Down dog with calf pedals, 1 min','Low lunge, 1 min per side',"Runner's lunge with hamstring stretch, 1 min per side",'Pigeon pose, 90 sec per side','Thread the needle, 45 sec per side','Supine figure-4, 1 min per side','Legs up the wall, 3 min','Savasana, 2 min']},
  {name:'Ashtanga-Inspired Warm Fire', styles:['Ashtanga','Power'], tags:['Strength','Flexibility'], parts:['Opening: 5 deep breaths','Sun Salutation A, 5 rounds','Sun Salutation B, 3 rounds','Standing sequence: fold, triangle, side angle, wide-leg fold, 5 breaths each','Seated sequence: staff pose and seated forward fold, 5 breaths each','Closing: bridge, legs up, fish pose, 5 breaths each','Savasana, 5 min']}
];
const SEAS = {winter:'Winter: warming and grounding, so move slowly and breathe deep.', spring:'Spring: opening and refreshing, so make space in the ribs and hips.', summer:'Summer: cooling and expansive, so keep the breath steady and spacious.', autumn:'Autumn: letting go, so favor twists and long exhales.'};
const DAYF = ['Monday: set an intention for the week.','Tuesday: keep the energy even.','Wednesday: check in with the halfway point.','Thursday: soften what you have been gripping.','Friday: release the week.','Saturday: play, and try one pose edge you usually skip.','Sunday: reset for tomorrow.'];
const TWISTS = ['pause 3 breaths at the top of every inhale.','close your eyes in one balance pose.','move one breath slower than feels natural.','smile in the hardest pose.','add a slow side stretch between sequences.','finish with 10 deep belly breaths.','hum on one long exhale.','pick one pose and hold it 3 breaths longer.'];
function yogaSession(p, yi, wk, date, deload) {
  const I = p.intake || {}, styles = I.yStyle || [], why = I.yWhy || [], sess = I.ySess || '20-30 min';
  let c = YF.filter(f => !styles.length || f.styles.some(s => styles.includes(s))); if (!c.length) c = YF;
  c = [...c].sort((a, b) => b.tags.filter(t => why.includes(t)).length - a.tags.filter(t => why.includes(t)).length).slice(0, 5);
  const f = c[yi % c.length], k = {'10-15 min':5, '20-30 min':7}[sess] || 99; let parts = f.parts;
  if (parts.length > k) { const mid = parts.slice(1, -1), need = k - 2, pk = []; for (let i = 0; i < need; i++) pk.push(mid[Math.floor(i * mid.length / need)]); parts = [parts[0], ...pk, parts[parts.length - 1]]; }
  const dow = (parse(date).getDay() + 6) % 7, tot = p.weeks || 12;
  const ph = deload ? 'Recovery week: soften every pose by about 20%.' : wk < tot * .33 ? 'Foundation phase: learn the shapes, no rushing.' : wk < tot * .75 ? 'Build phase: stay one extra breath in each pose.' : 'Integrate phase: flow with intention and make it your own.';
  return {title:`${f.name} (${sess})`, desc:`${SEAS[seasonOf(date)]} ${ph} ${DAYF[dow]} Twist: ${TWISTS[(yi * 3 + wk) % TWISTS.length]} Self-guided: breathe slowly and hold poses about 5 breaths unless noted.`, parts:parts.map(t => ({t}))};
}

/* Each movement lists options best-first; an option shows up only if the athlete selected the equipment it needs (null = bodyweight). */
const STR = {
  squat: [['Back squat, 6 reps', [/barbell and rack/i]], ['Smith machine squat, 8 reps', [/smith/i]], ['Leg press, 10 reps', [/leg press/i]], ['Hack squat, 8 reps', [/hack squat/i]], ['Goblet squat, 10 reps', [/dumbbell|kettlebell/i]], ['Banded squat, 15 reps', [/band/i]], ['Bodyweight squat, 15 reps', null]],
  hinge: [['Romanian deadlift, 8 reps', [/barbell and rack/i]], ['Trap bar deadlift, 6 reps', [/trap bar/i]], ['Dumbbell Romanian deadlift, 10 reps', [/dumbbell|kettlebell/i]], ['Seated or lying leg curl, 10 reps', [/leg curl/i]], ['Banded good morning, 12 reps', [/band/i]], ['Single-leg glute bridge, 12 per leg', null]],
  single: [['Dumbbell split squat, 8 per leg', [/dumbbell|kettlebell/i]], ['Step-up onto a bench or plyo box, 8 per leg', [/bench|plyo/i]], ['Leg extension, 12 reps', [/leg extension/i]], ['Reverse lunge, 10 per leg', null]],
  calf: [['Single-leg calf raise, 12 per leg', null]],
  push: [['Bench press, 6 reps', [/barbell and rack/i, /bench/i]], ['Chest press machine, 10 reps', [/chest press/i]], ['Dumbbell bench press, 10 reps', [/dumbbell/i, /bench/i]], ['Dumbbell floor press, 10 reps', [/dumbbell/i]], ['Push-up, 10 reps', null]],
  row: [['Barbell row, 8 reps', [/barbell and rack/i]], ['Seated row, 10 reps', [/seated row|cable/i]], ['One-arm dumbbell row, 10 per arm', [/dumbbell/i]], ['Suspension (TRX) row, 10 reps', [/trx|suspension/i]], ['Banded row, 12 reps', [/band/i]], ['Superman hold, 20 sec', null]],
  over: [['Overhead press, 6 reps', [/barbell and rack/i]], ['Shoulder press machine, 10 reps', [/shoulder press/i]], ['Dumbbell overhead press, 8 reps', [/dumbbell|kettlebell/i]], ['Banded overhead press, 12 reps', [/band/i]], ['Pike push-up, 8 reps', null]],
  vpull: [['Pull-up, 5 reps', [/pull-up bar/i]], ['Assisted pull-up, 8 reps', [/assisted/i]], ['Lat pulldown, 10 reps', [/pulldown/i]], ['Banded pull-apart, 15 reps', [/band/i]], ['Dumbbell rear-delt raise, 12 reps', [/dumbbell/i]], ['Prone Y-T-W raise, 8 reps each', null]]
};
const strOk = (p, e) => !e || e.every(rx => eqHas(p, rx));
function strPick(p, key, si, offset) { const av = STR[key].filter(o => strOk(p, o[1])); return av[(Math.floor(si / 2) + (offset || 0)) % Math.min(2, av.length)][0]; }
function strengthParts(p, si, deload, wk) {
  const fr = wk == null ? .4 : wk / Math.max(1, p.weeks || 12), bump = fr < .25 ? -1 : fr >= .6 ? 1 : 0, repAdj = fr < .25 ? 2 : fr >= .6 ? -2 : 0;
  const pk = (k, n, o) => [strPick(p, k, si, o), n];
  const hasBand = eqHas(p, /band/i), fem = isFemaleish(p.intake);
  const core = [['Plank, 40 sec', 3], ['Dead bug, 8 per side', 3], ['Side plank, 30 sec per side', 2]][si % 3];
  const pre = fem ? [[hasBand ? 'Warm-up: lateral band walk, 10 each way' : 'Warm-up: side steps and glute bridges, 10 each', 1]] : [];
  const glute = fem && si % 2 === 0 ? [['Side-lying hip abduction, 12 per side', 2], ['Single-leg balance to soft landing, 5 per leg', 2]] : [];
  const body = si % 2 === 0 ? [pk('squat', 3), pk('hinge', 3, 1), pk('single', 2), pk('calf', 3)] : [pk('push', 3), pk('row', 3), pk('over', 3), pk('vpull', 2)];
  const rp = t => /\d+ reps/.test(t) && !/per|each/.test(t) ? t.replace(/(\d+) reps/, (m, a) => `${clamp(+a + repAdj, 4, 20)} reps`) : t;
  return pre.concat(body.map(([t, n]) => [rp(t), clamp(n + (n >= 3 ? bump : 0), 2, 5)]), glute, [core]).map(([t, n]) => ({t, n:deload ? Math.max(1, n - 1) : n}));
}
const strengthDesc = (d, p, wk) => { const fr = wk == null || !p ? .4 : wk / Math.max(1, p.weeks || 12), ph = fr < .25 ? 'Foundation phase: lighter loads, more reps, perfect form.' : fr < .6 ? 'Build phase: add a little weight whenever every set feels smooth.' : 'Strength phase: heavier loads and fewer reps. Leave about 2 reps in reserve.'; return ph + (d ? ' Deload week: one fewer set per exercise.' : ''); };
function crossFor(p, mins) {
  const act = eqHas(p, /bike|spin/i) ? 'Bike' : eqHas(p, /pool/i) ? 'Swim or pool run' : eqHas(p, /elliptical/i) ? 'Elliptical' : eqHas(p, /rowing/i) ? 'Rowing machine' : eqHas(p, /stair/i) ? 'Stair climber' : 'Brisk walk';
  return {title:`Cross-train: ${act}`, desc:'Low-impact aerobic work at a conversational effort.', parts:[{t:`${act}, ${mins} min steady`}]};
}
const WU = m => ({t:`Warm-up: ${m} min easy jog plus leg swings`}), CD = m => ({t:`Cool-down: ${m} min easy jog or walk`});
function qualityFor(wk) {
  const r = Math.min(10, 6 + Math.floor(wk / 3)), tm = Math.min(40, 16 + Math.round(wk * 1.5)), L = wk < 4 ? 400 : wk < 8 ? 600 : 800, ri = L === 400 ? r : Math.max(4, Math.round(r * (L === 600 ? .75 : .55)));
  return [
    {title:'Quality run: Intervals', parts:[WU(10), {t:`${ri} x ${L}m fast (about ${L === 800 ? '10K to 5K' : '5K'} effort), ${L === 400 ? '90 sec' : '2 min'} jog between`, n:ri}, CD(10)]},
    {title:'Quality run: Tempo', parts:[WU(10), {t:`Tempo: ${tm} min comfortably hard`}, CD(10)]},
    {title:'Quality run: Hills', parts:[WU(10), {t:`${r} x 45 sec hard uphill, jog down to recover`, n:r}, CD(10)]},
    {title:'Quality run: Fartlek', parts:[WU(10), {t:`${r} x (1 min fast, 1 min easy)`, n:r}, CD(10)]}][wk % 4];
}
const SLOTS = {2:[1,5],3:[1,3,5],4:[1,2,4,5],5:[0,1,3,4,5],6:[0,1,2,3,4,5],7:[0,1,2,3,4,5,6]};
const SEQ = {2:['quality','long'],3:['quality','strength','long'],4:['quality','easy','strength','long'],5:['easy','quality','strength','easy','long'],6:['easy','quality','strength','easy','mobility','long'],7:['easy','quality','strength','easy','mobility','long','cross']};
function mixWeek(G, n, sp = []) {
  const w = {strength:G.has('strength') ? 3 : G.has('loss') ? 2 : 1, cross:G.has('loss') ? 3 : 1, yoga:G.has('yoga') ? 2 : 0, mobility:G.has('flex') ? 2 : 0}; sp.forEach(t => w[t] = 2); const left = {...w}, out = [];
  while (out.length < n) {
    if (Object.values(left).every(v => v <= 0)) Object.assign(left, w);
    let ks = Object.keys(left).filter(k => left[k] > 0 && k !== out[out.length - 1]); if (!ks.length) ks = Object.keys(left).filter(k => left[k] > 0);
    const k = ks.sort((a, b) => left[b] - left[a])[0]; out.push(k); left[k]--;
  }
  return out;
}
function defaultNutrition(G, ed, stage, fem) {
  const b = ['Build most meals around a protein, a plant (vegetables or fruit), and a smart carbohydrate.', 'Drink water steadily through the day; pale-yellow urine is a good sign.', 'After harder sessions, eat carbohydrate plus protein within about 2 hours.'];
  if (ed) return b.slice(0, 2).concat(['Food guidance stays gentle: focus on fueling your training and enjoying a variety of foods, not numbers.']);
  if (fem) b.push('Female athletes are more prone to low iron: if you feel unusually tired, ask a clinician about checking ferritin, and pair iron-rich foods with vitamin C.');
  if (stage === 'regular' || stage === 'irregular') b.push('Appetite often rises in the luteal phase. That is normal, so eat enough to fuel training.');
  if (stage === 'pregnant') b.push("Your body is doing important work. Eat regularly and enough, and expect needs for protein, iron, folate, calcium and fluids to rise. Follow your provider's guidance on weight, food safety (such as avoiding raw or undercooked foods and unpasteurized dairy) and caffeine.");
  if (stage === 'recovering') b.push('Eat regularly and enough to support healing. There are no food targets here; ask your care team if you have questions.');
  if (stage === 'postpartum') b.push('Fuel generously while recovering, especially if breastfeeding, and keep water within reach. There is no deadline for your body to "get back" to anything.');
  if (stage === 'peri' || stage === 'meno') b.push('Prioritize protein, calcium and vitamin D to support muscle and bone.');
  if (G.has('loss')) b.push('Aim for a modest, sustainable energy deficit; slow change protects muscle and training energy.');
  if (G.has('distance')) b.push('On runs over about 75 minutes, practice 30-60 g of carbohydrate per hour plus fluids.');
  if (G.has('strength')) b.push('Spread protein through the day, roughly 20-40 g per meal.');
  if (G.has('eat')) b.push('Change one food habit at a time and keep it for two weeks before adding another.');
  return b;
}
function algoPlan(p) {
  const n = clamp(p.days || 4, 2, 7), G = new Set(p.gk?.length ? p.gk : (p.goals || [])), runner = G.has('faster') || G.has('distance') || G.size === 0, sched = {};
  const stg = p.stage || stageKey(p.intake?.stage); if (stg === 'peri' || stg === 'meno') G.add('strength'); if (pelvicOn(p) && n >= 3) G.add('flex');
  const sportTypes = (p.intake?.sports || []).map(x => SPORTS[x]).filter(Boolean).slice(0, 3);
  if (runner) {
    const seq = [...SEQ[n]], swap = t => { const i = seq.indexOf('easy'); if (i >= 0) seq[i] = t; };
    if (G.has('strength') && n >= 4) swap('strength'); if (G.has('flex') && n >= 3) swap('mobility'); if (G.has('yoga') && n >= 3) swap('yoga');
    SLOTS[n].forEach((d, i) => sched[d] = seq[i]);
  } else { const mix = mixWeek(G, n, sportTypes); SLOTS[n].forEach((d, i) => sched[d] = mix[i]); }
  for (let d = 0; d < 7; d++) { const x = p.prefs?.[d]; if (x === 'rest') delete sched[d]; else if (x && x !== 'auto' && TYPES[x]) sched[d] = x; }
  [['yoga', 'yoga'], ['flex', 'mobility']].forEach(([g, t]) => {
    if (G.has(g) && !Object.values(sched).includes(t)) { const f = [0,1,2,3,4,5,6].filter(d => !sched[d] && p.prefs?.[d] !== 'rest'); if (f.length) sched[f[Math.floor(f.length / 2)]] = t; }
  });
  if (runner) sportTypes.forEach(t => { if (Object.values(sched).includes(t)) return; const f = [0, 1, 2, 3, 4, 5, 6].filter(d => !sched[d] && p.prefs?.[d] !== 'rest'); if (f.length) sched[f[Math.floor(f.length / 2)]] = t; else { const d = Object.keys(sched).find(k => sched[k] === 'cross') ?? Object.keys(sched).reverse().find(k => sched[k] === 'easy'); if (d !== undefined) sched[d] = t; } });
  const base = p.miles || 12, I0 = p.intake || {}, tgtD = (typeof DISTMI !== 'undefined' && (DISTMI[I0.dDist] || DISTMI[I0.fDist])) || 0, dlk = p.flags?.reds ? 3 : 4;
  const LP = [[3.1, 4.5], [6.2, 8], [9.3, 10], [10, 11], [13.1, 12.5], [26.2, 20], [31, 26]], longs = [];
  if (tgtD && runner) {
    let peak = (LP.find(x => tgtD <= x[0]) || LP[LP.length - 1])[1]; if (!G.has('distance')) peak = Math.min(peak, 10);
    const startL = Math.max(1.5, p.longRun || base * .3); peak = Math.max(peak, startL * 1.1);
    const tw = G.has('distance') ? (tgtD >= 13 ? 2 : 1) : 0, B = Math.max(1, p.weeks - tw), nd = [...Array(B).keys()].filter(x => x % dlk !== dlk - 1).length, step = (peak - startL) / Math.max(1, nd - 1);
    let L = startL, first = true; for (let x = 0; x < B; x++) { if (x % dlk === dlk - 1) longs.push(L * .75); else { if (!first) L = Math.min(peak, L + Math.min(step, Math.max(1, L * .12))); first = false; longs.push(L); } }
    for (let t = 0; t < tw; t++) longs.push(peak * (tw === 2 ? (t === 0 ? .7 : .5) : .5));
  }
  const easyN = Object.values(sched).filter(t => t === 'easy').length || 1, out = [];
  let si = 0, yi = 0, mi = 0;
  for (let w = 0; w < p.weeks; w++) {
    const dl = p.flags?.reds ? 3 : 4, up = p.flags?.reds ? 1.05 : 1.07, deload = w % dl === dl - 1, taper = w === p.weeks - 1 && G.has('distance') ? .6 : 1, m = base * Math.min(1.6, up ** w) * (deload ? .75 : 1) * taper;
    for (const [ds, t] of Object.entries(sched)) {
      const date = add(p.start, w * 7 + +ds), o = {id:uid(), date, type:t, done:false, parts:[], meta:{w, deload}}, Lw = longs[w] || 0, mw = Lw ? Math.max(m, Lw / .35 * (deload ? .85 : 1)) : m, cap = Lw ? Lw * .8 : 99;
      if (t === 'long') { o.dist = rnd5(Lw || m * .35); const race = G.has('distance') && w === p.weeks - 1; o.title = `${race ? 'Race week run' : 'Long run'} ${o.dist} mi`; o.desc = race ? 'Race week: keep it short and relaxed, then rest up and trust your training.' : `Conversational pace. Practice fuel and hydration.${Lw && !deload && w > 0 ? ' This is a step up from earlier weeks.' : ''}${deload ? ' Cutback week: easier on purpose so you absorb the work.' : ''}`; o.parts = [{t:`Run ${o.dist} mi at conversational pace`}, {t:'Fuel and water practice every 20-30 min'}, {t:'Cool-down: 5 min walk and light stretch'}]; }
      else if (t === 'quality') { const q = qualityFor(w); o.dist = rnd5(Math.min(mw * .22, cap)); o.title = q.title; o.desc = 'Warm up well; the hard parts should feel controlled, not all-out.'; o.parts = q.parts; }
      else if (t === 'easy') { o.dist = rnd5(Math.min(mw * .43 / easyN, cap)); o.title = `Easy run ${o.dist} mi`; o.desc = 'Easy, conversational effort.'; o.parts = [{t:`Easy run ${o.dist} mi, conversational`}]; if (G.has('faster')) o.parts.push({t:'Strides: 4 x 20 sec relaxed fast, walk back', n:4}); }
      else if (t === 'strength') { o.meta.si = si; o.title = si % 2 === 0 ? 'Strength A: lower body' : 'Strength B: upper body'; o.desc = strengthDesc(deload, p, w); o.parts = strengthParts(p, si, deload, w); si++; }
      else if (t === 'mobility') { o.meta.mi = mi; o.title = 'Mobility'; o.desc = 'Move gently into each position; no pain, just a stretch.' + (w >= 3 ? ' Holds are longer than earlier weeks.' : ''); o.parts = mobParts(p, mi++, w); }
      else if (t === 'yoga') { o.meta.yi = yi; Object.assign(o, yogaSession(p, yi++, w, date, deload)); }
      else if (t === 'cross') { Object.assign(o, crossFor(p, G.has('loss') ? 45 : 40)); }
      else if (SDEF[t]) { const sm = Math.round(SDEF[t] * (1 + Math.min(.3, w * .03)) * (deload ? .8 : 1) / 5) * 5; Object.assign(o, sportBuild(t, sm)); o.meta.sm = sm; }
      else { o.title = tl(t); o.desc = ''; }
      o.parts = normParts(o.parts); out.push(o);
    }
  }
  return out;
}

/* ---------- Adjusting a plan in progress ---------- */
const AREAS = ['Foot / ankle','Shin / calf','Knee','Hip / glute','Hamstring / quad','Lower back','Upper back / neck','Shoulder / arm / wrist','Chest / ribs','Other'];
const areaClass = a => /foot|shin|knee|hip|hamstring/i.test(a) ? 'lower' : /back|neck/i.test(a) ? 'back' : /shoulder|chest/i.test(a) ? 'upper' : 'other';
function applyW(w, o, keep) {
  if (keep && !w.orig) w.orig = {type:w.type, title:w.title, desc:w.desc, dist:w.dist, parts:JSON.parse(JSON.stringify(w.parts || []))};
  if (o.type && TYPES[o.type]) w.type = o.type; if (o.title) w.title = o.title; if (o.desc != null) w.desc = o.desc;
  if (o.dist != null) w.dist = +o.dist || 0; if (o.parts) w.parts = normParts(o.parts);
}
const setW = (w, o) => applyW(w, o, true), permW = (w, o) => applyW(w, o, false);
function restoreW(w) { if (w.orig) { Object.assign(w, w.orig); delete w.orig; } delete w.adjBy; delete w.note; }
const restoreEntry = (p, e, from) => p.workouts.filter(w => w.adjBy === e.id && !w.done && w.date >= from).forEach(restoreW);

function ruleAdjust(p, e, from) {
  const t = today(), f = from || (e.start > t ? e.start : t), end = healthEnd(e), last = e.kind === 'period' ? end : add(end, 7);
  const cls = areaClass(e.area || ''), sev = +e.sev || 1, lab = e.kind === 'injury' ? (e.area || 'injury').toLowerCase() : e.kind; let n = 0;
  p.workouts.filter(w => !w.done && w.type !== 'rest' && w.date >= f && w.date <= last).forEach(w => {
    const inR = w.date <= end, d = w.dist || 0, hard = w.type === 'quality' || w.type === 'long', run = RUN.includes(w.type);
    const red = () => (w.parts || []).map(x => ({t:x.t, n:Math.max(1, x.n - 1)}));
    const easyRun = (k, why) => { const m = rnd5(Math.max(1, d * k)); return {type:'easy', title:`Easy run ${m} mi (${why})`, dist:m, desc:'Easy effort only. Stop if symptoms return.', parts:[{t:`Easy run ${m} mi, conversational`}]}; };
    const rest = why => ({type:'rest', title:`Rest (${why})`, dist:0, desc:'Rest and recover. Your plan picks back up as you heal.', parts:[]});
    const cx = why => { const c = crossFor(p, clamp(Math.round(d * 10) || 30, 20, 60)); return {type:'cross', title:`${c.title} (${why})`, dist:0, desc:c.desc + ' Stop if anything hurts.', parts:c.parts}; };
    let o = null;
    if (e.kind === 'illness') {
      if (inR) o = sev >= 2 ? rest('illness') : (hard || w.type === 'strength') ? {type:'cross', title:'Easy walk (mild illness)', dist:0, desc:'20-30 min easy walk only if symptoms are above the neck and you feel OK. Otherwise rest.', parts:[{t:'Easy walk, 20-30 min'}]} : run ? easyRun(.6, 'mild illness') : null;
      else o = hard ? easyRun(.6, 'easing back') : run ? easyRun(.8, 'easing back') : w.type === 'strength' ? {parts:red()} : null;
    } else if (e.kind === 'period') {
      if (inR && sev >= 2) o = hard ? easyRun(.7, 'period') : w.type === 'strength' ? {desc:(w.desc || '') + ' Lighter day: reduce load as needed.', parts:red()} : null;
    } else if (cls === 'lower') {
      if (inR) o = (run || IMPACT_TYPES.includes(w.type)) ? (sev >= 3 ? rest('injury') : cx('low-impact swap')) : w.type === 'strength' ? {title:'Upper-body strength (lower-body injury)', desc:strengthDesc(), parts:strengthParts(p, 1, false)} : {desc:(w.desc || '') + ' Avoid painful ranges around the injured area.'};
      else o = hard ? easyRun(.6, 'return') : run ? easyRun(.75, 'return') : w.type === 'strength' ? {parts:red()} : null;
    } else if (cls === 'back') {
      if (inR) o = IMPACT_TYPES.includes(w.type) ? cx('back care') : run ? (sev >= 3 ? cx('back care') : easyRun(.6, 'back care')) : w.type === 'strength' ? {type:'mobility', title:'Gentle mobility and core (back care)', desc:'No loaded spinal work. Move gently within comfort.', parts:mobParts(p, 0, 0, 'lowback')} : {desc:(w.desc || '') + ' Stay gentle with the back.'};
      else o = hard ? easyRun(.7, 'return') : null;
    } else if (cls === 'upper') {
      if (inR) o = w.type === 'strength' ? (sev >= 3 ? {type:'mobility', title:'Gentle mobility (upper-body injury)', desc:'Lower-body mobility only. Keep the injured area still.', parts:mobParts(p, 0, 0, 'hips')} : {title:'Lower-body strength (upper-body injury)', desc:strengthDesc(), parts:strengthParts(p, 0, false)}) : w.type === 'yoga' ? {desc:(w.desc || '') + ' No weight on the arms; stay with standing and seated poses.'} : null;
    } else if (inR) o = hard ? easyRun(.7, 'easing off') : w.type === 'strength' ? {parts:red()} : null;
    if (o) { setW(w, o); w.adjBy = e.id; w.note = `Adjusted for ${lab}`; n++; }
  });
  return n;
}
function ruleEquipment(p) {
  const t = today(); let n = 0;
  p.workouts.filter(w => !w.done && w.date >= t && !w.adjBy).forEach(w => {
    const m = w.meta || {};
    if (w.type === 'strength') { permW(w, {parts:strengthParts(p, m.si || 0, !!m.deload, m.w), desc:strengthDesc(m.deload, p, m.w)}); n++; }
    else if (w.type === 'cross') { const c = crossFor(p, 40); permW(w, {title:c.title, desc:c.desc, parts:c.parts}); n++; }
    else if (w.type === 'mobility') { permW(w, {parts:mobParts(p, m.mi || 0, m.w || 0)}); n++; }
  });
  return n;
}

/* ---------- Calendar export (.ics works with Google Calendar and Apple Calendar) ---------- */
const ie = s => String(s ?? '').replace(/\\/g, '\\\\').replace(/;/g, '\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n');
const fold = s => (s.match(/.{1,73}/g) || ['']).join('\r\n ');
function icsFor(p, ws, time) {
  const L = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//ZoRuns//EN', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH', 'X-WR-CALNAME:' + ie(p.name)], stamp = new Date().toISOString().replace(/[-:]/g, '').slice(0, 15) + 'Z';
  ws.filter(w => w.type !== 'rest').forEach(w => {
    const desc = [w.desc].concat((w.parts || []).map(x => '- ' + x.t + (x.n > 1 ? ` (x${x.n})` : ''))).filter(Boolean).join('\n');
    L.push('BEGIN:VEVENT', 'UID:' + w.id + '@zoruns', 'DTSTAMP:' + stamp);
    if (time) {
      const [h, m] = time.split(':'), e = parse(w.date); e.setHours(+h + 1, +m);
      L.push('DTSTART:' + w.date.replace(/-/g, '') + 'T' + h + m + '00', 'DTEND:' + iso(e).replace(/-/g, '') + 'T' + String(e.getHours()).padStart(2, '0') + String(e.getMinutes()).padStart(2, '0') + '00');
    } else L.push('DTSTART;VALUE=DATE:' + w.date.replace(/-/g, ''), 'DTEND;VALUE=DATE:' + add(w.date, 1).replace(/-/g, ''));
    L.push('SUMMARY:' + ie(w.title), 'DESCRIPTION:' + ie(desc), 'END:VEVENT');
  });
  L.push('END:VCALENDAR'); return L.map(fold).join('\r\n');
}
function download(name, text, type) { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], {type})); a.download = name; document.body.appendChild(a); a.click(); a.remove(); }

/* ---------- Per-exercise recommendations and actual values ---------- */
function paceOf(s) {
  if (!s) return null; s = String(s).trim(); const t = s.match(/(\d{1,2}):(\d{2})(?::(\d{2}))?/); let mins;
  if (t) mins = t[3] ? +t[1] * 60 + +t[2] + +t[3] / 60 : +t[1] + +t[2] / 60; else { mins = parseFloat(s); if (!isFinite(mins)) return null; }
  const d = s.match(/(\d+(?:\.\d+)?)\s*(km|k\b|mi|mile)/i), key = /half/i.test(s) ? 13.1 : /marathon/i.test(s) ? 26.2 : null, dist = d ? (/^k/i.test(d[2]) ? +d[1] * .6214 : +d[1]) : key;
  if (/\/\s*(mi|mile)|per mile/i.test(s) || !dist) return mins >= 3 && mins <= 25 ? mins : null;
  return mins / dist;
}
function recPace(p, type) {
  const I = p?.intake || {}, easy = paceOf(I.easyPace), now = paceOf(I.fNow) || paceOf(I.race), goal = paceOf(I.fGoal);
  if (type === 'quality') return goal || now || null; return easy || (now ? now + 1.5 : null);
}
function partPh(p, w, x) {
  if (x.ph) return x.ph; const t = x.t;
  if (w.type === 'easy' || w.type === 'long') { if (/^(Easy run|Run )/i.test(t)) { const r = recPace(p, w.type); return r ? `pace, ${fmtPace(r)}/mi` : 'pace (min/mi)'; } return /stride/i.test(t) ? 'how did they feel?' : ''; }
  if (w.type === 'quality') { if (/\bx\b|tempo/i.test(t)) { const r = recPace(p, 'quality'); return r ? `pace, ${fmtPace(r)}/mi` : 'pace (min/mi)'; } return ''; }
  if (w.type === 'strength') { const m = t.match(/(\d+)\s*sec/i) || t.match(/(\d+)\s*(?:reps|per)/i); return /sec/i.test(t) ? `${m ? m[1] : 30} seconds` : `${m ? m[1] : 10} reps`; }
  if (w.type === 'cross') return 'minutes or distance';
  return '';
}
/* Suggested starting weight (lb) for a loaded exercise: your own logged lifts first, otherwise an estimate from body weight and experience. Always start lighter and adjust. */
const LIFT = [[/back squat|smith machine squat/i, .55, 0, 1], [/leg press/i, 1.0, 0, 1], [/hack squat/i, .6, 0, 1], [/goblet/i, .17, 1, 1], [/dumbbell romanian/i, .17, 1, 1], [/romanian deadlift/i, .55, 0, 1], [/trap bar/i, .8, 0, 1], [/leg curl/i, .27, 0, 1], [/leg extension/i, .3, 0, 1], [/dumbbell split|step-up/i, .1, 1, 1], [/bench press/i, .45, 0, 0], [/chest press/i, .38, 0, 0], [/dumbbell bench|floor press/i, .13, 1, 0], [/barbell row/i, .4, 0, 0], [/seated row/i, .38, 0, 0], [/one-arm|dumbbell row/i, .14, 1, 0], [/overhead press/i, .27, 0, 0], [/shoulder press machine/i, .24, 0, 0], [/dumbbell overhead/i, .09, 1, 0], [/lat pulldown/i, .4, 0, 0], [/rear-delt/i, .05, 1, 0]];
const LIFTKEY = [[/squat/i, /squat/i], [/bench|chest press|floor press/i, /bench|chest press|floor press/i], [/deadlift/i, /deadlift/i], [/row/i, /row/i], [/overhead|shoulder press|ohp/i, /overhead|shoulder press/i], [/pulldown|pull-down/i, /pulldown/i]];
function recWeight(p, w, x) {
  const L = LIFT.find(r => r[0].test(x.t)); if (!L) return null; const I = p?.intake || {}, bw = typeof wtLb === 'function' ? wtLb(p) : 160, fe = I.sex === 'Female';
  const em = {'New':.6, 'Under 1 year':.8, '1-3 years':1, '3+ years':1.25}[I.sExp] || .8, fr = (w.meta?.w ?? 4) / Math.max(1, p?.weeks || 12), ph = fr < .25 ? .85 : fr < .6 ? 1 + (fr - .25) * .3 : 1.12;
  const rm = (x.t.match(/(\d+) reps/) || [])[1], rep = rm ? +rm : 10, rf = rep <= 6 ? 1.2 : rep >= 12 ? .85 : 1;
  let base = null; const mine = String(I.sNow || '').split(/\n|;/).map(s => s.trim()).filter(Boolean);
  if (/^(Back squat|Romanian deadlift|Bench press|Barbell row|Overhead press)/i.test(x.t)) for (const [kn, kx] of LIFTKEY) if (kn.test(x.t)) { const line = mine.find(l => kx.test(l)); if (line) { const nums = (line.match(/\d+(\.\d+)?/g) || []).map(Number), wt = nums.find(n => n >= 10), r = nums.find(n => n >= 1 && n <= 20 && n !== wt) || 8; if (wt) base = wt * (1 + r / 30) / (1 + 8 / 30) * (/dumbbell|goblet|one-arm/i.test(x.t) && !/each|per hand|dumbbell/i.test(line) ? .4 : 1) * .9; } }
  let v = base != null ? base * ph * rf : bw * L[1] * em * (fe ? (L[3] ? .85 : .72) : 1) * ph * rf;
  if (p?.stage === 'pregnant') v *= .85; const lim = String(I.eqLimits || '').match(/(\d+)\s*(?:lb|lbs|pound)/i); if (L[2] && lim) v = Math.min(v, +lim[1]);
  if (v < 5) return null; v = v >= 25 ? Math.round(v / 5) * 5 : Math.round(v / 2.5) * 2.5; return {n:v, each:!!L[2]};
}
const recW = (p, w, x) => { const r = recWeight(p, w, x); return r ? `~${r.n} lb${r.each ? ' each' : ''}` : 'lbs'; };
const isWt = t => !/sec|bodyweight|push-up|pike|dead bug|band|abduction|balance|bridge|superman|Y-T-W|plank|suspension|pull-up|warm-up|cool-down/i.test(t);
function logInfo(w) {
  const p = P(), notes = []; let mins = 0;
  (w.parts || []).forEach(x => { const dn = x.c.filter(Boolean).length; if (!dn) return; const vs = x.c.map((c, i) => { if (!c) return ''; const rw = isWt(x.t) ? recWeight(p, w, x) : null, wv = (x.w || [])[i] ? x.w[i] + ' lb' : rw ? rw.n + ' lb' : ''; return [x.v[i], wv].filter(Boolean).join(' @ '); }).filter(Boolean); notes.push(`${x.t}: ${dn}/${x.c.length} done${vs.length ? ' (' + vs.join(' / ') + ')' : ''}`); });
  if ((w.type === 'easy' || w.type === 'long') && w.dist) { const m = (w.parts || [])[0], pace = paceOf(m?.v?.[0]) || paceOf(m?.ph?.match(/\d{1,2}:\d{2}/)?.[0]) || recPace(p, w.type); if (pace) mins = Math.round(pace * w.dist * 10) / 10; }
  else if (w.mins) mins = w.mins;
  else if (w.type === 'cross') { const m = (w.parts?.[0]?.t || '').match(/(\d+)\s*min/); if (m) mins = +m[1]; }
  return {mins, notes:notes.join('\n')};
}
function ensureParts(p) {
  let si = 0, mi = 0, yi = 0, changed = false;
  [...p.workouts].sort((a, b) => a.date.localeCompare(b.date)).forEach(w => {
    if ((w.parts || []).length || w.type === 'rest') { w.parts = normParts(w.parts); return; }
    const wk = Math.max(0, Math.floor((parse(w.date) - parse(p.start)) / 6048e5)), deload = wk % 4 === 3; let o = null;
    if (w.type === 'strength') { o = {title:si % 2 ? 'Strength B: upper body' : 'Strength A: lower body', desc:strengthDesc(deload), parts:strengthParts(p, si++, deload)}; }
    else if (w.type === 'mobility') o = {parts:mobParts(p, mi++, wk)};
    else if (w.type === 'yoga') o = yogaSession(p, yi++, wk, w.date, deload);
    else if (w.type === 'cross') o = crossFor(p, 40);
    else if (w.type === 'quality') { const q = qualityFor(wk); o = {title:q.title, desc:'Warm up well; the hard parts should feel controlled, not all-out.', parts:q.parts}; }
    else if (w.type === 'long') o = {parts:[{t:`Run ${w.dist || 5} mi at conversational pace`}, {t:'Fuel and water practice every 20-30 min'}, {t:'Cool-down: 5 min walk and light stretch'}]};
    else if (w.type === 'easy') o = {parts:[{t:`Easy run ${w.dist || 3} mi, conversational`}]};
    if (!o && SDEF[w.type]) { o = sportBuild(w.type, w.mins || SDEF[w.type]); w.mins = o.mins; }
    if (o) { changed = true; w.parts = normParts(o.parts); if (o.title && ['strength', 'quality'].includes(w.type)) w.title = o.title; if (o.desc && (['strength', 'quality'].includes(w.type) || !w.desc)) w.desc = o.desc; w.meta = w.meta || {w:wk, deload}; }
  });
  return changed;
}
