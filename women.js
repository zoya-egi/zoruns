'use strict';
/* Women's health and female athletes: life stage, cycle tracking, phase notes, pelvic floor, bone and energy safety. Not medical advice. */
const STAGES = ['Regular cycle', 'Irregular cycle', 'Hormonal contraception', 'Pregnant', 'Postpartum (under 12 months)', 'Recovering (pregnancy loss, surgery or a medical issue)', 'Perimenopause', 'Menopause', 'Not applicable / prefer not to say'];
const stageKey = s => ({'Regular cycle':'regular', 'Irregular cycle':'irregular', 'Hormonal contraception':'hormonal', 'Pregnant':'pregnant', 'Postpartum (under 12 months)':'postpartum', 'Recovering (pregnancy loss, surgery or a medical issue)':'recovering', 'Perimenopause':'peri', 'Menopause':'meno'}[s] || '');
const curStage = () => stageKey(S.settings.stage);
const hasCycleMode = () => ['regular', 'irregular'].includes(curStage());
const herOn = I => I?.herOpt ? /^Yes/.test(I.herOpt) : (I?.sex === 'Female' || !!stageKey(I?.stage));
const isFemaleish = I => herOn(I);
const WCOND = ['PCOS', 'Endometriosis', 'Heavy periods or fibroids', 'PMDD or severe PMS', 'Chronic pelvic pain', 'Diastasis recti (abdominal separation)', 'Pelvic organ prolapse', 'Gestational diabetes', 'Preeclampsia or high blood pressure in pregnancy', 'Thyroid condition'];
const hasWC = (I, rx) => (I?.wc || []).some(x => rx.test(x));
const noLossStage = I => { const k = stageKey(I?.stage); return k === 'pregnant' || k === 'recovering' || (k === 'postpartum' && I?.nursing === 'Yes'); };
const redsFlag = I => I?.missedPeriods === 'Yes' || I?.stressFx === 'Yes';

/* ---------- Cycle estimation from logged periods (health entries of kind "period") ---------- */
const periodStarts = () => S.health.filter(e => e.kind === 'period').map(e => e.start).sort();
function cycleLen() {
  const st = periodStarts(), gaps = []; for (let i = 1; i < st.length; i++) gaps.push(dayNum(st[i]) - dayNum(st[i - 1]));
  const ok = gaps.filter(g => g >= 18 && g <= 45).sort((a, b) => a - b); if (ok.length >= 2) return ok[Math.floor(ok.length / 2)]; return +S.settings.cycleLen || 28;
}
function periodLen() { const d = S.health.filter(e => e.kind === 'period' && e.days).map(e => +e.days); return d.length ? Math.round(d.reduce((a, b) => a + b, 0) / d.length) : 5; }
function cycleInfo(date) {
  if (!hasCycleMode()) return null; const st = periodStarts(); let base = null; for (const s of st) if (s <= date) base = s;
  if (!base && S.settings.lastPeriod && S.settings.lastPeriod <= date) base = S.settings.lastPeriod; if (!base) return null;
  const L = cycleLen(), pl = periodLen(); let diff = dayNum(date) - dayNum(base), proj = !st.includes(base);
  if (diff >= L) { if (diff > L * 3) return null; diff = diff % L; proj = true; }
  const day = diff + 1, ov = L - 14, phase = day <= pl ? 'menstrual' : day < ov - 1 ? 'follicular' : day <= ov + 1 ? 'ovulatory' : 'luteal';
  return {day, len:L, phase, est:proj || curStage() === 'irregular', period:day <= pl};
}
const PHASE_TIP = {
  menstrual:'Menstrual phase. Some people feel great and others need gentler days, so go by symptoms, not the calendar. Iron-rich foods help, and warmth, walking or mobility can ease cramps.',
  follicular:'Follicular phase. Energy often rises, which can be a good window for harder or heavier sessions if you feel good.',
  ovulatory:'Around ovulation. Many people feel strong. Some research suggests knee ligaments may be a bit more lax, so warm up well and keep landing and cutting movements controlled.',
  luteal:'Luteal phase. Body temperature and perceived effort can run higher, so hydrate, fuel enough, and expect hot or long sessions to feel harder. PMS symptoms are common late in this phase; be flexible.'
};
function cycleNote(date) {
  const c = cycleInfo(date); if (!c) return '';
  return `<div class="flag"><b>Cycle day ${c.day}${c.est ? ' (estimated)' : ''}</b><br>${PHASE_TIP[c.phase]}</div>`;
}
const nextPeriod = () => { const st = periodStarts(), base = st.length ? st[st.length - 1] : S.settings.lastPeriod; if (!base) return null; let d = add(base, cycleLen()); while (d < today()) d = add(d, cycleLen()); return d; };

/* ---------- Stage-specific safety adjustments applied after any plan is generated ---------- */
const IMPACT_TYPES = ['hiit', 'boxing', 'team', 'racquet', 'climb', 'trail', 'dance'];
function lifeStageAdjust(p) {
  const I = p.intake || {}, k = p.stage || stageKey(I.stage), preg = k === 'pregnant', pp = k === 'postpartum' || k === 'recovering', cleared = /^Yes/.test(I.ppClear || ''), core = hasWC(I, /diastasis|prolapse/i), pain = hasWC(I, /endometriosis|pelvic pain/i);
  if (!preg && !pp && !core) return 0; let n = 0;
  const note = k === 'recovering' ? (cleared ? 'Recovery return: build back gently and stop for pain, bleeding or anything that feels wrong.' : 'Recovery mode: walking, breathing and gentle mobility until your provider clears more. There is no pace you need to hit.') : core && !preg && !pp ? 'Core-friendly session: exhale on effort, no breath-holding, and stop if you notice doming, heaviness or pain.' : preg ? "Pregnancy mode: use the talk test, skip anything that causes pain, dizziness, bleeding or fluid leaking, and follow your provider's guidance." : cleared ? 'Postpartum return: build back gradually and stop if you notice leaking, heaviness or pain.' : 'Postpartum return: gentle, pelvic-floor-friendly movement until your provider clears higher impact.';
  const walkIt = (w, why) => { permW(w, {type:'walk', title:`Walk (${why})`, desc:'Easy walk at a pace where you can chat.', dist:0, parts:[{t:'Easy walk, 30 min', ph:'time or distance'}]}); w.mins = 30; };
  const easy = (w, why) => { const m = rnd5(Math.min(w.dist || 3, 5) * .8); permW(w, {type:'easy', title:`Easy run ${m} mi (${why})`, dist:m, desc:'Talk-test pace only.', parts:[{t:`Easy run, ${m} mi, talk-test pace`, ph:'pace (min/mi)'}]}); };
  p.workouts.filter(w => !w.done && w.type !== 'rest').forEach(w => {
    const wk = Math.floor((parse(w.date) - parse(p.start)) / 6048e5), before = w.type;
    if (preg && /^Not/.test(I.ppClear || '') && RUN.includes(w.type)) walkIt(w, 'until your provider clears more');
    else if (preg) { if (['quality', 'long'].includes(w.type)) easy(w, 'talk test'); else if (IMPACT_TYPES.includes(w.type)) walkIt(w, 'pregnancy swap'); }
    if (core && !pp && !preg && IMPACT_TYPES.includes(w.type) && hasWC(I, /prolapse/i)) walkIt(w, 'low-impact for pelvic floor');
    if (pp && !cleared && (RUN.includes(w.type) || IMPACT_TYPES.includes(w.type))) walkIt(w, 'postpartum return');
    else if (pp && wk < 4 && ['quality', 'long'].includes(w.type)) easy(w, 'easing back');
    if (w.type === 'strength') w.parts = normParts([...(w.parts || []).filter(x => !/plank|dead bug|crunch|sit-up|superman|pike|jump|burpee/i.test(x.t)).map(x => ({t:x.t, n:x.n})), {t:'Bird dog, 8 per side', n:2}, {t:'Pelvic floor and breath: 5 slow breaths, gentle lift on the exhale, full release on the inhale'}]);
    if (preg && w.type === 'yoga') w.parts = normParts([...(w.parts || []).filter(x => !/twist|boat|locust|bow|bridge|supine|legs up|savasana|belly/i.test(x.t)).map(x => ({t:x.t, n:x.n})), {t:'Side-lying rest, 3 min'}]);
    if (!w.note && (preg || pp || core)) w.note = note; n++;
  });
  return n;
}
function stageBanner() {
  const k = curStage(), p = P(), bits = [];
  if (k === 'pregnant') bits.push('Pregnancy mode is on: hard runs and high-impact sessions are swapped for gentler ones. Always follow your provider\'s guidance and stop for pain, dizziness, bleeding or fluid leaking.');
  if (k === 'postpartum') bits.push('Postpartum mode is on: your plan builds back gradually and protects your pelvic floor. Get your provider\'s go-ahead before higher-impact work.');
  if (k === 'peri' || k === 'meno') bits.push('Your plan includes regular strength and balance work to support bones and muscle. Cooler workout times can help if you get hot flashes.');
  const I = p?.intake || {};
  if (k === 'recovering') bits.push('Recovery mode is on: gentle walking, breathing and mobility, with no pace or weight targets. Be as kind to yourself as you would be to a friend, and follow your care team.');
  if (hasWC(I, /PCOS/i)) bits.push('PCOS: strength training plus steady cardio helps many people; avoid crash diets and train by how you feel.');
  if (hasWC(I, /endometriosis|pelvic pain/i)) bits.push('Pelvic pain or endometriosis: on flare days, swap to walking, mobility or rest without guilt. Gentle movement often helps, pushing through pain does not.');
  if (hasWC(I, /PMDD/i)) bits.push('PMDD or severe PMS: your late-cycle days are flexible. Lighter sessions and extra rest count as training.');
  if (hasWC(I, /heavy|fibroid/i)) bits.push('Heavy periods: ask a clinician about iron, and ease sessions on the heaviest days.');
  if (hasWC(I, /diastasis|prolapse/i)) bits.push('Core and pelvic floor care: your strength work skips planks and crunches and focuses on breath-led core work. A pelvic-health physio can personalize this.');
  if (hasWC(I, /gestational|preeclampsia/i)) bits.push('Because of your pregnancy health history, keep intensity moderate and check exercise targets and warning signs with your provider.');
  if (redsFlag(p?.intake)) bits.push('You shared signs that can point to low energy availability (such as missed periods or a stress fracture). Please talk with a clinician; your plan avoids weight-loss pressure and adds extra recovery.');
  return bits.length ? `<div class="flag">${bits.map(esc).join('<br><br>')}<br><button data-act="ptab" data-k="her" data-go="profile">Women's health guide</button></div>` : '';
}

/* ---------- Women's health tab ---------- */
const SYMS = ['Cramps', 'Bloating', 'Headache', 'Fatigue', 'Breast tenderness', 'Low mood', 'Cravings', 'Spotting'];
const GUIDE = [
  ['Training with your cycle', ['Research on cycle-based training is still mixed, and people respond differently. Your own symptoms and energy are the best guide.', 'Many feel strongest in the follicular phase and around ovulation, and some find the late luteal phase harder. Consistency matters more than perfect timing.', 'Hormonal contraception changes the pattern for many people; track how you feel instead of expecting phases.', 'Track a few cycles here and the app will show your own patterns.']],
  ['Iron, fueling and hydration', ['Female athletes are more prone to low iron, especially with heavy periods. Unusual fatigue, dizziness or poor recovery are worth a conversation with a clinician about checking ferritin.', 'Eat enough to fuel training. Appetite often rises in the luteal phase, and that is normal.', 'Carbohydrate around training and protein across the day support recovery; vitamin C foods help absorb iron from plants.']],
  ['Pelvic floor', ['Leaking, heaviness or pelvic pain with running, jumping or lifting is common but not something you have to live with.', 'A pelvic floor physical therapist can help; ask for a referral if symptoms persist.', 'Breathing with a gentle lift on the exhale and full release on the inhale is the base of pelvic floor training. Your plan includes it when you flag symptoms.']],
  ['Bones, missed periods and low energy availability', ['Periods that stop or become irregular when training hard (and you are not pregnant or in menopause) can signal low energy availability, sometimes called RED-S or the female athlete triad.', 'It can raise the risk of stress fractures, illness and low bone density. Please see a clinician rather than waiting it out.', 'Eating enough for your training is part of the training. Strength training and impact (as tolerated) support bone health.']],
  ['Pregnancy', ['Exercise is generally encouraged in uncomplicated pregnancies, with your provider\'s approval.', 'Use the talk test, stay cool and hydrated, avoid contact or fall-risk activities, and skip lying flat on your back for long stretches later on.', 'Stop and call your provider for pain, dizziness, bleeding, fluid leaking, shortness of breath before exertion, or calf pain or swelling.']],
  ['Postpartum', ['Return gradually, and get clearance from your provider before running or high-impact work. Many people wait at least 12 weeks, and some need longer.', 'Rebuild with breathing, pelvic floor and deep core work, walking, then strength, and only then impact.', 'Leaking, heaviness, pain, or a visible ridge down the belly are signs to slow down and see a pelvic floor therapist.']],
  ['Perimenopause and menopause', ['Strength training twice or more a week supports muscle and bone, and balance work helps prevent falls.', 'Hot flashes and poor sleep can make recovery slower: add rest days when needed and train in cooler hours.', 'Protein, calcium and vitamin D matter more; ask a clinician about bone density screening.']],
  ['Gear and comfort', ['A well-fitted, high-support sports bra makes a big difference for running and jumping.', 'Replace shoes around every 300 to 500 miles, and try women-specific or smaller-size options if fit is a problem.', 'Pick period products you trust for long sessions, and carry a spare.']]
];
forms.her = (f, d) => { S.settings.herOpt = 'Yes'; S.settings.stage = d.get('stage'); S.settings.wc = d.getAll('wc'); const p = P(); if (p) { p.intake = {...p.intake, herOpt:'Yes', stage:S.settings.stage, wc:S.settings.wc}; p.stage = stageKey(S.settings.stage); lifeStageAdjust(p); } S.settings.cycleLen = +d.get('cycleLen') || ''; S.settings.lastPeriod = d.get('lastPeriod') || ''; toast('Saved.'); };
actions.periodstart = () => { S.health.push({id:uid(), kind:'period', area:'', sev:1, start:today(), days:periodLen(), notes:''}); toast('Logged. Train by how you feel; you can report heavy symptoms to ease the plan.'); };
function cycleInsights() {
  const by = {}; Object.keys(S.journal).forEach(d => { const e = +S.journal[d].energy, c = cycleInfo(d); if (e && c) { (by[c.phase] = by[c.phase] || []).push(e); } });
  const rows = Object.entries(by).filter(([, v]) => v.length >= 2).map(([k, v]) => [k, v.reduce((a, b) => a + b, 0) / v.length, v.length]);
  const sym = {}; Object.values(S.journal).forEach(j => (j.sym || []).forEach(x => sym[x] = (sym[x] || 0) + 1));
  const top = Object.entries(sym).sort((a, b) => b[1] - a[1]).slice(0, 3);
  return (rows.length ? `<p class="muted">Average energy (1-5) by phase from your journal:</p>${rows.map(([k, v, n]) => `<div class="row"><span>${k}</span><b>${v.toFixed(1)}</b><small>${n} days</small></div>`).join('')}` : '<p class="muted">Add energy ratings in the Journal for a few days and your personal patterns will show up here.</p>') + (top.length ? `<p class="muted">Most logged symptoms: ${top.map(([k, n]) => `${k} (${n})`).join(', ')}</p>` : '');
}
function vHer() {
  const opt = S.settings.herOpt;
  if (opt === 'No') return `<p>Women's health features are off. Turn them on to get cycle tracking, life-stage adjustments, and pelvic floor and bone health guidance.</p><button data-act="heron">Turn on women's health features</button>`;
  const guides = () => `<h3>Guides</h3><p class="muted">General information, not medical advice. A clinician can tailor it to you.</p>${GUIDE.map(([t, b]) => `<details><summary>${t}</summary><ul>${b.map(x => `<li>${esc(x)}</li>`).join('')}</ul></details>`).join('')}`;
  if (opt === 'Guide') return `<p>You chose to read the guide without changing your plan.</p><button data-act="heron">Tailor my plan too</button>${guides()}`;
  const k = curStage(), c = cycleInfo(today()), np = nextPeriod(), st = periodStarts().slice(-6).reverse();
  return `<form data-form="her"><label>Where are you right now?</label><select name="stage"><option value="">Select…</option>${STAGES.map(x => `<option ${S.settings.stage === x ? 'selected' : ''}>${x}</option>`).join('')}</select><fieldset><legend>Anything we should plan around? (optional)</legend>${WCOND.map(x => `<label class="c"><input type="checkbox" name="wc" value="${esc(x)}" ${(S.settings.wc || P()?.intake?.wc || []).includes(x) ? 'checked' : ''}> ${esc(x)}</label>`).join('')}</fieldset><label>Typical cycle length (days)</label><input type="number" name="cycleLen" min="18" max="60" value="${esc(S.settings.cycleLen)}" placeholder="28"><label>First day of your last period</label><input type="date" name="lastPeriod" value="${esc(S.settings.lastPeriod)}"><button>Save</button></form>
  ${hasCycleMode() ? `<h3>Your cycle</h3>${c ? `<div class="strip"><b>Cycle day ${c.day}${c.est ? ' (estimated)' : ''}</b><small>${c.phase} phase</small><small>Typical length: ${c.len} days${np ? ` · next period around ${np.slice(5)}` : ''}</small></div><p>${PHASE_TIP[c.phase]}</p>` : '<p class="muted">Add the first day of your last period to see your phase.</p>'}<button data-act="periodstart">Period started today</button>${st.length ? `<p class="muted">Recent starts: ${st.join(', ')}</p>` : ''}${cycleInsights()}` : ''}
  <h3>Guides</h3><p class="muted">General information, not medical advice. A clinician can tailor it to you.</p>${GUIDE.map(([t, b], i) => `<details ${(k === 'pregnant' && t === 'Pregnancy') || (k === 'postpartum' && t === 'Postpartum') || ((k === 'peri' || k === 'meno') && t.startsWith('Peri')) ? 'open' : ''}><summary>${t}</summary><ul>${b.map(x => `<li>${esc(x)}</li>`).join('')}</ul></details>`).join('')}`;
}

actions.heron = () => { S.settings.herOpt = 'Yes'; const p = P(); if (p) p.intake = {...p.intake, herOpt:'Yes'}; toast('Turned on. Add your details below.'); };
