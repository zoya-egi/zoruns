'use strict';
/* PDF export: builds a print-ready plan document and opens the browser's print dialog ("Save as PDF"). No libraries or accounts needed. */
const TIPS = {
  easy:['Easy runs should feel conversational. If you cannot speak in full sentences, slow down.', 'Most of your running should be easy. It builds your base and lets you recover.'],
  long:['Start slower than you think you need to and keep a steady effort.', 'Practice your race-day fueling and hydration on long runs.', 'Cutback weeks are shorter on purpose. Enjoy them.'],
  quality:['Warm up fully before hard efforts. The hard parts should feel controlled, not all-out.', 'Keep easy days easy so you can hit quality days well.'],
  trail:['Run by effort, not pace, on hills and technical ground.', 'Walk the steep climbs and save your legs for the flats and downhills.'],
  strength:['Leave about 2 reps in reserve on every set. Quality movement beats heavy weight.', 'Add a little weight (or a rep) when every set feels smooth. The lbs boxes show suggested starting weights; adjust them to you.', 'Rest 60-120 seconds between sets for most lifts.'],
  mobility:['Move into each position gently. A stretch is fine, pain is a stop sign.', 'Breathe slowly and relax on the exhale.'],
  yoga:['Each flow is self-guided. Hold poses about 5 breaths unless noted.', 'Modify freely. Blocks, bent knees, and shorter ranges are all good practice.'],
  pilates:['Move slowly and exhale on the effort. Keep your ribs knit and your core engaged without gripping.'],
  swim:['Rest between sets as needed, and focus on smooth technique before speed.', 'Open water: never swim alone, and wear a bright cap or tow float.'],
  bike:['Keep a smooth cadence, and fuel and drink on rides over an hour.', 'Wear a helmet and use lights outdoors.'],
  hike:['Bring water, snacks, a map or app, and layers. Tell someone your route.'],
  cross:['Keep cross-training at a conversational effort. It builds fitness without extra pounding.']
};
const dstr = d => parse(d).toLocaleDateString('default', {month:'short', day:'numeric'});
function buildPrintDoc(p, o) {
  const I = p.intake || {}, t = today(), mon = monday(ui.sel), from = o.scope === 'week' ? mon : o.scope === 'month' ? ui.mon + '-01' : '0000', to = o.scope === 'week' ? add(mon, 6) : o.scope === 'month' ? ui.mon + '-31' : '9999';
  const ws = p.workouts.filter(w => w.date >= from && w.date <= to && w.type !== 'rest').sort((a, b) => a.date.localeCompare(b.date)), all = p.workouts.filter(w => w.type !== 'rest');
  const goals = (p.gk || []).map(k => GK[k]).filter(Boolean), end = add(p.start, p.weeks * 7 - 1), types = [...new Set(all.map(w => w.type))];
  const weeks = {}; ws.forEach(w => (weeks[Math.floor((parse(monday(w.date)) - parse(p.start)) / 6048e5)] = weeks[Math.floor((parse(monday(w.date)) - parse(p.start)) / 6048e5)] || []).push(w));
  const phase = i => { const f = i / p.weeks; return f < .25 ? 'Foundation' : f < .6 ? 'Build' : f < .85 ? 'Peak' : 'Taper / sharpen'; };
  let h = `<h1>${esc(p.name)}</h1><p><b>${dstr(p.start)} to ${dstr(end)}</b> · ${p.weeks} weeks · about ${p.days} days a week${S.settings.name ? ' · prepared for ' + esc(S.settings.name) : ''}</p>`;
  h += `<h2>Your goals</h2><ul>${goals.map(g => `<li>${esc(g)}</li>`).join('') || '<li>General fitness</li>'}</ul>${I.why ? `<p><i>Why: ${esc(I.why)}</i></p>` : ''}`;
  h += `<h2>How this plan works</h2><ul><li><b>Foundation</b> (first quarter): build the habit, learn the moves, keep effort easy.</li><li><b>Build</b>: distance, duration and weights step up gradually, with an easier cutback week about every fourth week.</li><li><b>Peak and taper</b>: your hardest work, then a lighter finish so you arrive fresh.</li><li>Move any workout to fit your life. Missing a day is normal; skip it and carry on, never double up.</li><li>Check off what you do, and add what you actually used (pace, reps, lbs). Empty boxes mean the suggestion was used.</li></ul>`;
  if (o.tips) {
    h += `<h2>Training tips</h2>` + types.filter(x => TIPS[x]).map(x => `<h3>${esc(tl(x))}</h3><ul>${TIPS[x].map(y => `<li>${esc(y)}</li>`).join('')}</ul>`).join('');
    h += `<h3>Stop and get help if</h3><ul><li>You feel sharp pain, chest pain, dizziness or unusual shortness of breath.</li><li>Pain gets worse as you move, or lasts more than a week.</li><li>You are sick with a fever or chest symptoms. Rest, then ease back in.</li></ul><p class="muted">This plan is general fitness guidance, not medical advice. Check with a clinician before starting if you have a health condition.</p>`;
  }
  h += `<h2 class="pg">${o.scope === 'week' ? 'This week' : o.scope === 'month' ? 'This month' : 'Week by week'}</h2>`;
  Object.keys(weeks).sort((a, b) => a - b).forEach(i => {
    const list = weeks[i], mi = list.reduce((a, w) => a + (RUN.includes(w.type) ? (w.dist || 0) : 0), 0), dl = list.some(w => w.meta?.deload);
    h += `<div class="wk"><h3>Week ${+i + 1}: ${dstr(add(p.start, i * 7))} · ${phase(+i)}${dl ? ' (easier cutback week)' : ''}${mi ? ` · about ${mi.toFixed(1)} mi running` : ''}</h3><table><tr><th style="width:16%">Day</th><th style="width:24%">Workout</th><th>Details</th></tr>`;
    list.forEach(w => {
      const parts = (w.parts || []).map(x => `<li><span class="box"></span>${esc(x.t)}${x.n > 1 ? ` <i>(${x.n} sets)</i>` : ''}${isWt(x.t) && w.type === 'strength' ? ` <i>${esc(recW(p, w, x).replace('lbs', ''))}</i>` : ''}</li>`).join('');
      h += `<tr><td>${DAYS[(parse(w.date).getDay() + 6) % 7]} ${dstr(w.date)}</td><td><b>${esc(w.title)}</b><br>${esc(tl(w.type))}${w.dist ? `<br>${w.dist} mi` : ''}${w.mins ? `<br>${w.mins} min` : ''}</td><td>${w.desc ? esc(w.desc) : ''}${parts ? `<ul style="margin:3pt 0;padding-left:14pt;list-style:none">${parts}</ul>` : ''}</td></tr>`;
    });
    h += `</table></div>`;
  });
  if (!ws.length) h += '<p>No workouts in this range.</p>';
  if (o.nutrition) h += `<h2 class="pg">Nutrition and hydration guide</h2>` + fuelGuide(p).map(([t, l]) => `<h3>${esc(t)}</h3><ul>${l.map(x => `<li>${esc(x)}</li>`).join('')}</ul>`).join('');
  if (o.meals) { const pool = mealPool(p); h += `<h2>Meal ideas</h2><p class="muted">Chosen for your goals and eating style${I.eRestrict ? ', skipping foods you avoid' : ''}.</p>` + MEAL_CATS.map(([k, l]) => `<h3>${l}</h3><ul>${pool.filter(x => x.m === k).sort((a, b) => b.score - a.score).slice(0, 8).map(x => `<li><b>${esc(x.n)}</b>: ${esc(x.d)}</li>`).join('')}</ul>`).join('') + ((S.favs || []).length ? `<h3>Your favorites</h3><ul>${S.favs.map(n => `<li>${esc(n)}</li>`).join('')}</ul>` : ''); }
  if (o.her && herOn(I) && S.settings.stage) h += `<h2 class="pg">Women's health notes</h2>` + GUIDE.map(([t, b]) => `<h3>${esc(t)}</h3><ul>${b.map(x => `<li>${esc(x)}</li>`).join('')}</ul>`).join('');
  const hs = S.health.filter(e => healthEnd(e) >= t && !e.end);
  if (hs.length) h += `<h2>Current health notes</h2><ul>${hs.map(e => `<li><b>${esc(KIND[e.kind])}${e.area ? ': ' + esc(e.area) : ''}</b> (${esc(SEVL[e.sev - 1])}) until about ${healthEnd(e)}. ${esc(ADVICE[e.kind])}</li>`).join('')}</ul>`;
  return h + `<p class="muted" style="margin-top:14pt">Generated ${t} by ZoRuns.</p>`;
}
actions.pdf = () => {
  const p = P(), g = id => $('#' + id), o = {scope:g('ps').value, tips:g('pt').checked, nutrition:g('pn').checked, meals:g('pm').checked, her:g('ph') ? g('ph').checked : false};
  S.settings.pdf = o; save();
  let d = $('#printdoc'); if (!d) { d = document.createElement('div'); d.id = 'printdoc'; document.body.appendChild(d); }
  d.innerHTML = buildPrintDoc(p, o); document.body.classList.add('printmode');
  const done = () => { document.body.classList.remove('printmode'); removeEventListener('afterprint', done); };
  addEventListener('afterprint', done); toast('In the print window, choose "Save as PDF".');
  setTimeout(() => { try { print(); } catch { done(); } }, 250); return true;
};
const pdfPanel = () => { const o = S.settings.pdf || {scope:'plan', tips:true, nutrition:true, meals:true, her:true}, p = P(), her = p && herOn(p.intake) && S.settings.stage;
  return `<details><summary>Save plan as PDF</summary><p class="muted">Makes a printable plan with every workout, tips, and your nutrition guide.</p><label>What to include</label><select id="ps">${[['plan', 'The whole plan'], ['month', "The month I'm viewing"], ['week', "The week I'm viewing"]].map(([v, l]) => `<option value="${v}" ${o.scope === v ? 'selected' : ''}>${l}</option>`).join('')}</select><label class="c"><input type="checkbox" id="pt" ${o.tips ? 'checked' : ''}> Training tips and safety</label><br><label class="c"><input type="checkbox" id="pn" ${o.nutrition ? 'checked' : ''}> Nutrition and hydration guide</label><br><label class="c"><input type="checkbox" id="pm" ${o.meals ? 'checked' : ''}> Meal ideas</label><br>${her ? `<label class="c"><input type="checkbox" id="ph" ${o.her ? 'checked' : ''}> Women's health notes</label><br>` : ''}<button data-act="pdf">Create PDF</button><p class="muted">A print window opens. Choose "Save as PDF" as the destination (on iPhone: Share, then Save to Files).</p></details>`; };
