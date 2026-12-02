'use strict';
/* Delight layer: holidays, personal bests, trophies and hidden easter eggs, confetti, greetings. */
const nth = (y, m, dow, n) => iso(new Date(y, m, 1 + (dow - new Date(y, m, 1).getDay() + 7) % 7 + (n - 1) * 7));
const lastDow = (y, m, dow) => { const d = new Date(y, m + 1, 0); return iso(new Date(y, m, d.getDate() - ((d.getDay() - dow + 7) % 7))); };
function easter(y) { const a = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451), mo = Math.floor((h + l - 7 * m + 114) / 31), da = ((h + l - 7 * m + 114) % 31) + 1; return iso(new Date(y, mo - 1, da)); }
const HC = {};
function holidaysOf(y) {
  if (HC[y]) return HC[y]; const h = {}, s = (d, e, n, tip) => h[d] = {e, n, tip};
  s(`${y}-01-01`, '🎆', "New Year's Day", 'Fresh-start day. Any movement is a first step, so keep it easy.');
  s(nth(y, 0, 1, 3), '🕊️', 'MLK Day', 'A day of service. Take a walk and bring someone along.');
  s(`${y}-02-14`, '💝', "Valentine's Day", 'Move with someone you love, yourself included.');
  if (y % 4 === 0) s(`${y}-02-29`, '🐸', 'Leap Day', 'A bonus day! Add a few leap squats for fun.');
  s(`${y}-03-14`, '🥧', 'Pi Day', 'Run 3.14 miles for fun. Pie is optional, joy is not.');
  s(`${y}-03-17`, '☘️', "St. Patrick's Day", 'Wear green and run lucky.');
  s(easter(y), '🐣', 'Easter', 'Egg-hunt cardio: bend, squat, reach, repeat.');
  s(nth(y, 4, 0, 2), '💐', "Mother's Day", 'Walk with your mom, or call her after your cool-down.');
  s(lastDow(y, 4, 1), '🇺🇸', 'Memorial Day', 'A day of remembrance. Easy miles and a grateful heart.');
  s(nth(y, 5, 3, 1), '🌍', 'Global Running Day', 'The whole planet is lacing up. Join in for even one mile.');
  s(`${y}-06-19`, '🎉', 'Juneteenth', 'A day of celebration and reflection. Move joyfully.');
  s(`${y}-07-04`, '🎇', 'Independence Day', 'Firework-speed strides, then enjoy the show.');
  s(nth(y, 8, 1, 1), '🛠️', 'Labor Day', 'You work hard. Rest is part of the work.');
  s(`${y}-10-31`, '🎃', 'Halloween', 'Costume run: bonus points for a pumpkin hat.');
  s(nth(y, 10, 4, 4), '🦃', 'Thanksgiving', 'Turkey Trot energy: easy miles, big gratitude. Food is a joy, not a debt.');
  s(`${y}-12-24`, '🎄', 'Christmas Eve', 'A quick morning move, then a cozy evening.');
  s(`${y}-12-25`, '🎅', 'Christmas', 'Gift yourself ten minutes of stretching.');
  s(`${y}-12-31`, '🥂', "New Year's Eve", 'Victory lap: look back at everything your body did this year.');
  return HC[y] = h;
}
const isHol = d => !!holidaysOf(+d.slice(0, 4))[d];
function holidayOn(d) {
  const h = holidaysOf(+d.slice(0, 4))[d]; if (h) return h; const bd = S.settings.bday;
  if (bd && bd.slice(5) === d.slice(5)) return {e:'🎂', n:'Your birthday', tip:'Any movement today is a gift to yourself.'};
  if (parse(d).getDay() === 5 && d.slice(8) === '13') return {e:'👻', n:'Friday the 13th', tip:'Unlucky for some. Lucky for your legs.'};
  return null;
}

/* ---------- Celebrations ---------- */
function confetti() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const c = document.createElement('canvas'); c.className = 'confetti'; c.width = innerWidth; c.height = innerHeight; document.body.appendChild(c); const x = c.getContext('2d');
  const ps = Array.from({length:90}, () => ({x:Math.random() * c.width, y:-20 - Math.random() * c.height * .3, vx:(Math.random() - .5) * 3, vy:2 + Math.random() * 4, s:4 + Math.random() * 6, r:Math.random() * 6, h:Math.floor(Math.random() * 360)})); let f = 0;
  (function tick() { x.clearRect(0, 0, c.width, c.height); ps.forEach(p => { p.x += p.vx; p.y += p.vy; p.r += .2; x.save(); x.translate(p.x, p.y); x.rotate(p.r); x.fillStyle = `hsl(${p.h},80%,55%)`; x.fillRect(-p.s / 2, -p.s / 2, p.s, p.s * .6); x.restore(); }); if (++f < 150) requestAnimationFrame(tick); else c.remove(); })();
}
const celebrate = (m, big) => { toast(m); if (big) confetti(); };
const PRAISE = [n => `Nice work. That is workout #${n} you've completed. Every one makes showing up easier.`, n => 'Done. Your future self just sent a thank-you note.', n => `Workout #${n} in the books. Momentum is real.`, n => 'The hardest part was starting, and you already did that.', n => `#${n}. You are building the kind of person who just does it.`, n => 'Look at that. Past you made a promise and present you kept it.'];
const FACTS = ['Fun fact: your muscles get stronger during recovery, not during the workout.', 'Fun fact: a short walk after a meal can help steady blood sugar.', 'Fun fact: regular exercise tends to improve sleep within a few weeks.', 'Fun fact: some studies suggest smiling during hard efforts makes them feel easier.', 'Fun fact: variety keeps your body adapting and your brain interested.'];
function praise(n) { const nm = S.settings.name ? S.settings.name + ', ' : '', h = holidayOn(today()); let m = pick(PRAISE, Math.floor(Math.random() * 99))(n); if (nm) m = nm + m.charAt(0).toLowerCase() + m.slice(1); if (h) m += ` ${h.e} Happy ${h.n}!`; if (Math.random() < .3) m += ' ' + pick(FACTS, Math.floor(Math.random() * 99)); return m; }

/* ---------- Trophies (some are hidden easter eggs) ---------- */
const hr = w => new Date(w.doneAt).getHours();
const mdOf = d => d.slice(5);
const BADGES = [
  {id:'start', e:'🌱', n:'Day One', d:'Create your plan', ok:c => !!c.p},
  {id:'first', e:'👟', n:'First Step', d:'Complete a workout', ok:c => c.done >= 1, prog:c => [c.done, 1]},
  {id:'w10', e:'🔟', n:'Double Digits', d:'Complete 10 workouts', ok:c => c.done >= 10, prog:c => [c.done, 10]},
  {id:'w50', e:'🏅', n:'Fifty Workouts', d:'Complete 50 workouts', ok:c => c.done >= 50, prog:c => [c.done, 50]},
  {id:'w100', e:'💯', n:'Century Club', d:'Complete 100 workouts', ok:c => c.done >= 100, prog:c => [c.done, 100]},
  {id:'s3', e:'🎩', n:'Hat Trick', d:'3 workouts in a row', ok:c => c.st.streak >= 3, prog:c => [c.st.streak, 3]},
  {id:'s7', e:'🔥', n:'Week Warrior', d:'7 workouts in a row', ok:c => c.st.streak >= 7, prog:c => [c.st.streak, 7]},
  {id:'s14', e:'⚡', n:'Fortnight', d:'14 workouts in a row', ok:c => c.st.streak >= 14, prog:c => [c.st.streak, 14]},
  {id:'s30', e:'🏔️', n:'Iron Habit', d:'30 workouts in a row', ok:c => c.st.streak >= 30, prog:c => [c.st.streak, 30]},
  {id:'m26', e:'🏃', n:'Marathon Miles', d:'Log 26.2 total miles', ok:c => c.st.miles >= 26.2, prog:c => [c.st.miles, 26.2]},
  {id:'m100', e:'🛣️', n:'Hundred Miler', d:'Log 100 total miles', ok:c => c.st.miles >= 100, prog:c => [c.st.miles, 100]},
  {id:'mat120', e:'🧘', n:'Mat Master', d:'120 mobility and yoga minutes', ok:c => c.st.mat >= 120, prog:c => [c.st.mat, 120]},
  {id:'sets100', e:'🏋️', n:'Set Collector', d:'Complete 100 strength sets', ok:c => c.st.sets >= 100, prog:c => [c.st.sets, 100]},
  {id:'j7', e:'📓', n:'Journal Jedi', d:'7 journal days in a row', ok:c => c.st.js >= 7, prog:c => [c.st.js, 7]},
  {id:'hyd5', e:'💧', n:'Hydration Hero', d:'Hit your water target on 5 days', ok:c => c.hyd >= 5, prog:c => [c.hyd, 5]},
  {id:'pb', e:'🏆', n:'Record Breaker', d:'Beat a personal best', ok:() => false},
  {id:'comeback', e:'🦅', n:'Comeback Kid', d:'Finish a workout after recovering from an injury or illness', ok:c => S.health.some(e => e.end && c.doneW.some(w => w.date > e.end))},
  {id:'e_logo', egg:1, e:'🪩', n:'Tap Dancer', d:'Tap the ZoRuns logo seven times', ok:() => false},
  {id:'e_pi', egg:1, e:'🥧', n:'Pi Runner', d:'Run 3.14+ miles on Pi Day', ok:() => S.logs.some(l => RUN.includes(l.type) && mdOf(l.date) === '03-14' && l.dist >= 3.14)},
  {id:'e_hol', egg:1, e:'🎁', n:'Holiday Hero', d:'Finish a workout on a holiday', ok:c => c.doneW.some(w => isHol(w.date))},
  {id:'e_bday', egg:1, e:'🎂', n:'Birthday Sprint', d:'Finish a workout on your birthday', ok:c => !!S.settings.bday && c.doneW.some(w => mdOf(w.date) === mdOf(S.settings.bday))},
  {id:'e_f13', egg:1, e:'👻', n:'Brave Soul', d:'Finish a workout on Friday the 13th', ok:c => c.doneW.some(w => parse(w.date).getDay() === 5 && w.date.slice(8) === '13')},
  {id:'e_leap', egg:1, e:'🐸', n:'Leap Day Legend', d:'Finish a workout on February 29', ok:c => c.doneW.some(w => mdOf(w.date) === '02-29')},
  {id:'e_night', egg:1, e:'🦉', n:'Night Owl', d:'Finish a workout after 9pm', ok:c => c.doneW.some(w => w.doneAt && (hr(w) >= 21 || hr(w) < 4))},
  {id:'e_early', egg:1, e:'🌅', n:'Early Bird', d:'Finish a workout before 7am', ok:c => c.doneW.some(w => w.doneAt && hr(w) >= 4 && hr(w) < 7)}
];
function trophyCtx() {
  const p = P(), st = stats(p), doneW = S.plans.flatMap(x => x.workouts).filter(w => w.done && w.type !== 'rest');
  return {p, st, done:doneW.length, doneW, hyd:Object.keys(S.hydration).filter(d => S.hydration[d] >= hydTarget(d)).length};
}
const earn = id => { if (S.badges[id]) return null; S.badges[id] = today(); return BADGES.find(b => b.id === id); };
function checkBadges() { const c = trophyCtx(), out = []; BADGES.forEach(b => { if (!S.badges[b.id] && b.ok(c)) out.push(earn(b.id)); }); return out; }
function nextTrophy() {
  const c = trophyCtx(); let best = null, r = -1;
  BADGES.forEach(b => { if (S.badges[b.id] || !b.prog) return; const [cur, t] = b.prog(c); if (cur >= t) return; if (cur / t > r) { r = cur / t; best = [b, t - cur]; } });
  return best ? `<small>Next trophy: ${best[0].e} ${best[0].n}, ${+best[1].toFixed(1)} to go</small>` : '';
}
function trophyHtml() {
  const eggs = BADGES.filter(b => b.egg), found = eggs.filter(b => S.badges[b.id]).length;
  return `<h3>Trophy case</h3><p class="muted">Hidden easter eggs found: ${found} of ${eggs.length}</p><div class="trophies">${BADGES.map(b => S.badges[b.id] ? `<div class="tr on"><span>${b.e}</span><b>${b.n}</b><small>${esc(b.d)}</small><small>${S.badges[b.id]}</small></div>` : b.egg ? `<div class="tr"><span>❓</span><b>Hidden egg</b><small>Something fun is hiding on the calendar…</small></div>` : `<div class="tr"><span>🔒</span><b>${b.n}</b><small>${esc(b.d)}</small></div>`).join('')}</div>`;
}
function pbHtml(st) {
  const s = S.snap || {}, k = (l, v, sub) => `<div class="kpi"><small>${l}</small><b>${v}</b><small>${sub}</small></div>`;
  return `<h3>Personal bests</h3><div class="kpis">${k('Longest run', s.longest ? s.longest.toFixed(1) + ' mi' : 'n/a', 'beat it for confetti')}${k('Fastest pace', s.pace ? fmtPace(s.pace) + '/mi' : 'n/a', 'on runs of 1 mi or more')}${k('Biggest week', s.wk ? s.wk.toFixed(1) + ' mi' : 'n/a', 'weekly running miles')}${k('Workouts done', s.done || 0, 'every session counts')}</div>`;
}

/* ---------- After every change: detect wins, PBs and new trophies ---------- */
function afterChange() {
  const c = trophyCtx(), st = c.st, wkm = {}; st.runs.forEach(l => { const k = monday(l.date); wkm[k] = (wkm[k] || 0) + l.dist; });
  const paces = st.pace.filter(x => x.d && x.v > 0), cur = {done:c.done, longest:st.longest, pace:paces.length ? Math.min(...paces.map(x => x.v)) : 0, wk:Math.max(0, ...Object.values(wkm))};
  const snap = S.snap, msgs = []; let big = false;
  if (!snap) { S.snap = cur; checkBadges(); return; }
  if (cur.done > snap.done) msgs.push(praise(cur.done));
  let pb = false;
  if (snap.longest > 0 && cur.longest > snap.longest) { msgs.push(`New personal best: longest run, ${cur.longest.toFixed(1)} mi!`); pb = true; }
  if (snap.pace > 0 && cur.pace > 0 && cur.pace < snap.pace - .005) { msgs.push(`New personal best pace: ${fmtPace(cur.pace)}/mi!`); pb = true; }
  if (snap.wk > 0 && cur.wk > snap.wk) { msgs.push(`Biggest mileage week yet: ${cur.wk.toFixed(1)} mi!`); pb = true; }
  if (pb) { big = true; earn('pb'); }
  S.snap = {done:cur.done, longest:Math.max(cur.longest, snap.longest || 0), pace:snap.pace && cur.pace ? Math.min(cur.pace, snap.pace) : (cur.pace || snap.pace || 0), wk:Math.max(cur.wk, snap.wk || 0)};
  const nb = checkBadges(); nb.forEach(b => { msgs.push(`Trophy unlocked: ${b.e} ${b.n}${b.egg ? ' (hidden easter egg!)' : ''}`); big = true; });
  if (msgs.length) celebrate(msgs.join(' '), big);
}
function greet() {
  const t = today(); let first = true; try { first = sessionStorage['zoruns.w'] !== '1'; sessionStorage['zoruns.w'] = '1'; } catch {} const sameDay = S.settings.lastGreet === t; S.settings.lastGreet = t; if (!first && sameDay) return;
  const p = P(), nm = S.settings.name ? ', ' + S.settings.name : '', h = holidayOn(t), dow = (parse(t).getDay() + 6) % 7, hour = new Date().getHours(), part = hour < 12 ? 'morning' : hour < 18 ? 'afternoon' : 'evening'; let m;
  if (h) m = `${h.e} Happy ${h.n}${nm}! ${h.tip}`;
  else if (p) {
    const st = stats(p), last = p.workouts.filter(w => w.done).map(w => w.date).sort().pop(), gap = last ? dayNum(t) - dayNum(last) : 0;
    if (last && gap >= 3 && gap < 30) m = `Welcome back${nm}. Missed days happen to everyone, and your plan waits without judgment. Start with whatever feels doable today.`;
    else if (dow === 0) m = `Fresh week${nm}! A blank slate is a gift. What is one thing you want from this week?`;
    else if (t.slice(8) === '01') m = `New month, fresh start${nm}. Small steps count more than perfect ones.`;
    else if (st.streak >= 3) m = `${st.streak} in a row${nm}! Streaks are fun, and rest days are part of training too.`;
    else m = pick([`Good ${part}${nm}. Today's job: show up for ten minutes. Momentum does the rest.`, `Good ${part}${nm}. You do not have to feel ready, just start.`, `Hello ${part}${nm}. Tiny actions, repeated, win.`], dayNum(t));
  } else m = `Welcome${nm}. Make a plan and we will build momentum together.`;
  if (!first) { toast(m); return; }
  const hr = new Date().getHours(), em = h ? h.e : hr < 5 ? '🌙' : hr < 12 ? '🌅' : hr < 18 ? '☀️' : '🌙', nmx = S.settings.name ? ', ' + S.settings.name : '';
  const today1 = p && p.workouts.filter(w => w.date === t && w.type !== 'rest'), line = !p ? 'Ready to build your first plan?' : today1.length ? `Today: ${today1.map(w => w.title).slice(0, 2).join(' + ')}` : 'Today is a rest day. Recovery is training too.';
  const el = document.createElement('div'); el.id = 'welcome'; el.setAttribute('role', 'dialog');
  el.innerHTML = `<div class="big">${p ? em : '👟'}</div><h2>${p ? `Good ${hr < 12 ? 'morning' : hr < 18 ? 'afternoon' : 'evening'}${esc(nmx)}!` : 'Welcome to ZoRuns'}</h2><p>${esc(m)}</p><p class="muted">${esc(line)}</p><button id="wgo">${p ? "Let's go" : 'Build my plan'}</button><p class="muted">Your plan lives on this device. No account needed.</p>`;
  document.body.appendChild(el);
  $('#wgo').onclick = () => { el.remove(); if (!p) { actions.newplan(); render(); } };
}
let logoTaps = [];
document.addEventListener('click', e => {
  if (!e.target.closest('header h1')) return; const n = Date.now(); logoTaps = logoTaps.filter(x => n - x < 5000).concat(n);
  if (logoTaps.length >= 7) { logoTaps = []; const b = earn('e_logo'); if (b) { celebrate('You found a hidden easter egg: 🪩 Tap Dancer! More are hiding on the calendar.', true); save(); } else toast('Still sparkling. You already found this one.'); }
});
actions.share = () => {
  const p = P(), m = monday(today()), ws = p ? p.workouts.filter(w => w.date >= m && w.date <= add(m, 6) && w.type !== 'rest') : [], st = stats(p);
  const text = `My week on ZoRuns: ${ws.filter(w => w.done).length} of ${ws.length} workouts done, ${st.miles.toFixed(1)} miles total, a streak of ${st.streak}. Join me!`;
  if (navigator.share) navigator.share({text}).catch(() => {}); else if (navigator.clipboard) navigator.clipboard.writeText(text).then(() => toast('Copied. Paste it anywhere to share your week.')); else toast(text);
  return true;
};
