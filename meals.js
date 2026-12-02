'use strict';
/* Meal ideas: breakfast, lunch, dinner, dessert, snack. Filtered by eating style, allergies and goals. All ideas are fully cooked/pasteurized-friendly, so they suit pregnancy too. General ideas, not a prescription. */
// [meal, name, description, diet(vegan|veg|pesc|omni), tags, allergens]
const MEALS = [
 ['breakfast','Overnight oats, your way','Oats soaked in milk or soy milk with chia, berries and a spoon of nut butter.','vegan','fuel carb fiber','nuts'],
 ['breakfast','Veggie scramble wrap','Eggs with spinach and peppers in a whole-grain wrap, salsa on top.','veg','protein iron quick','egg gluten'],
 ['breakfast','Greek yogurt power bowl','Thick yogurt, berries, pumpkin seeds and a drizzle of honey.','veg','protein bone light quick','dairy'],
 ['breakfast','Tofu scramble','Turmeric tofu with spinach and tomato on toast.','vegan','protein iron','soy gluten'],
 ['breakfast','Peanut butter banana toast','Whole-grain toast, nut butter, banana and cinnamon. A great pre-run fuel.','vegan','fuel carb quick','nuts gluten'],
 ['breakfast','Salmon avocado toast','Hot-cooked salmon flaked on avocado toast with lemon.','pesc','protein bone','fish gluten'],
 ['breakfast','Savory oatmeal','Oats cooked with broth, topped with a soft-cooked egg, greens and sesame.','veg','protein fiber light','egg'],
 ['breakfast','Chia berry pudding','Chia seeds in fortified plant milk, berries and a few crushed nuts.','vegan','fiber light bone','nuts'],
 ['breakfast','Egg muffin cups','Baked eggs with veggies and cheese. Make a batch for the week.','veg','protein lowcarb prep iron','egg dairy'],
 ['breakfast','Sweet potato breakfast hash','Roasted sweet potato, black beans, peppers and an egg.','veg','fuel iron fiber','egg'],
 ['lunch','Rainbow grain bowl','Quinoa, roasted veggies, chickpeas, greens and a lemon-tahini drizzle.','vegan','fuel fiber iron prep','sesame'],
 ['lunch','Chicken and avocado wrap','Grilled chicken, avocado, crunchy veg and yogurt-herb sauce in a whole-grain wrap.','omni','protein quick','gluten dairy'],
 ['lunch','Lentil soup and toast','Hearty red lentil soup with a squeeze of lemon, with whole-grain toast.','vegan','iron fiber prep light','gluten'],
 ['lunch','White bean salad','White beans, cucumber, tomato, parsley and olive oil, with feta if you like.','veg','fiber light quick','dairy'],
 ['lunch','Big power salad','Mixed greens, roasted chickpeas, seeds, grated carrot and a tangy dressing.','vegan','light fiber quick',''],
 ['lunch','Turkey and hummus pita','Cooked turkey, hummus, spinach and cucumber in a whole-wheat pita.','omni','protein quick','gluten sesame'],
 ['lunch','Cooked shrimp and rice bowl','Garlic shrimp, rice, edamame and shredded cabbage.','pesc','protein fuel','shellfish soy'],
 ['lunch','Egg-fried cauliflower rice','Cauliflower rice stir-fried with eggs, peas and scallions.','veg','lowcarb light protein','egg soy'],
 ['lunch','Black bean quesadilla','Beans, peppers and cheese in a crisp tortilla with salsa.','veg','fuel iron','dairy gluten'],
 ['lunch','Mediterranean mezze plate','Hummus, falafel, olives, tomato, cucumber and warm pita.','vegan','fiber fuel','gluten sesame'],
 ['dinner','Sheet-pan salmon and veggies','Salmon with broccoli and baby potatoes. One pan, little cleanup.','pesc','protein bone fuel','fish'],
 ['dinner','Chicken stir-fry','Chicken, mixed vegetables and ginger sauce over rice or noodles.','omni','protein fuel','soy'],
 ['dinner','Chickpea and spinach curry','Coconut-tomato curry with chickpeas and greens over rice. Great for iron.','vegan','iron fuel fiber prep',''],
 ['dinner','Turkey chili','Lean turkey, beans and tomatoes simmered low and slow. Freezes well.','omni','protein iron prep fuel',''],
 ['dinner','Tofu and veggie stir-fry','Crispy tofu, bok choy, peppers and a garlic-soy glaze.','vegan','protein iron quick','soy'],
 ['dinner','Whole-wheat pasta with lentil bolognese','Lentils, tomato and herbs over pasta. Carb-loading friendly before long runs.','vegan','fuel carb iron fiber','gluten'],
 ['dinner','Zucchini noodles with meatballs','Baked turkey or bean meatballs over zucchini noodles in marinara.','omni','light lowcarb protein','egg'],
 ['dinner','Stuffed bell peppers','Peppers filled with rice, beans, corn and cheese, baked until bubbly.','veg','fuel fiber','dairy'],
 ['dinner','Baked cod with lemon and greens','Flaky cod, garlic green beans and a small baked potato.','pesc','protein light','fish'],
 ['dinner','Steak and roasted veg','Lean steak, roasted broccoli and sweet potato wedges. Rich in iron.','omni','protein iron lowcarb','' ],
 ['dinner','Veggie-loaded fried rice','Brown rice, eggs or tofu, peas, carrots and scallions.','veg','fuel quick','egg soy'],
 ['dessert','Dark chocolate and berries','Two squares of dark chocolate with a handful of berries.','vegan','light quick',''],
 ['dessert','Baked cinnamon apple','Apple baked with cinnamon and oats until soft.','vegan','light fiber',''],
 ['dessert','Banana "nice cream"','Frozen banana blended creamy, with cocoa or peanut butter swirled in.','vegan','fuel quick','nuts'],
 ['dessert','Yogurt parfait','Layers of yogurt, fruit and crunchy granola.','veg','protein bone','dairy gluten'],
 ['dessert','Chocolate chia pudding','Chia, cocoa and a little maple syrup, chilled.','vegan','fiber light lowcarb',''],
 ['dessert','Warm rice pudding','Cooked rice simmered with milk, cinnamon and vanilla. A cozy recovery treat.','veg','fuel carb','dairy'],
 ['dessert','Stuffed dates','Dates with a bit of nut butter and a pinch of sea salt.','vegan','fuel quick','nuts'],
 ['dessert','Fruit-and-dark-chocolate skewers','Strawberries and banana, dipped in melted dark chocolate.','vegan','light quick',''],
 ['snack','Apple and nut butter','Crunch plus protein and healthy fats.','vegan','quick fuel','nuts'],
 ['snack','Hummus and veggie sticks','Carrots, cucumber and peppers for dipping.','vegan','light fiber quick','sesame'],
 ['snack','Cottage cheese and fruit','Protein-rich and filling.','veg','protein light bone','dairy'],
 ['snack','Roasted chickpeas','Crunchy, savory and portable.','vegan','fiber protein prep',''],
 ['snack','Trail mix','Nuts, seeds and a little dried fruit and dark chocolate.','vegan','fuel quick','nuts'],
 ['snack','Hard-boiled eggs','Make a batch and keep them in the fridge.','veg','protein lowcarb prep','egg'],
 ['snack','Edamame with sea salt','Steamed and ready in minutes.','vegan','protein iron light','soy'],
 ['snack','Banana and a handful of pretzels','Easy carbs before a run.','vegan','fuel carb quick','gluten'],
 ['snack','Cheese and whole-grain crackers','A calcium and protein pairing.','veg','bone protein','dairy gluten'],
 ['snack','Turkey roll-ups','Cooked turkey slices rolled around cucumber and cream cheese.','omni','protein lowcarb','dairy'],
 ['snack','Dried apricots and pumpkin seeds','A little iron and zinc in your pocket.','vegan','iron quick','']
];
const MEAL_CATS = [['breakfast', 'Breakfast'], ['lunch', 'Lunch'], ['dinner', 'Dinner'], ['dessert', 'Dessert'], ['snack', 'Snack']];
const ALLERGY_WORDS = {dairy:/dairy|milk|lactose|cheese/i, egg:/egg/i, nuts:/nut|almond|cashew|walnut|pecan/i, gluten:/gluten|wheat|celiac|coeliac/i, soy:/soy|tofu/i, fish:/\bfish|salmon|cod\b/i, shellfish:/shellfish|shrimp|prawn/i, sesame:/sesame|tahini/i};
function mealPool(p) {
  const I = p?.intake || {}, G = new Set(p?.gk || []), diet = I.eDiet || 'Omnivore', avoid = String(I.eRestrict || ''), gentle = (I.ed || '').startsWith('Yes') || p?.flags?.reds, st = p?.stage || '', fem = typeof isFemaleish === 'function' && isFemaleish(I);
  const rank = {vegan:0, veg:1, pesc:2, omni:3}, cap = {Vegan:0, Vegetarian:1, Pescatarian:2}[diet] ?? 3;
  const words = avoid.toLowerCase().split(/[,;\n]| and /).map(x => x.trim()).filter(x => x.length > 2);
  const want = []; if (G.has('strength') || G.has('eat')) want.push('protein'); if (G.has('faster') || G.has('distance')) want.push('fuel', 'carb'); if (G.has('loss') && !gentle) want.push('light', 'fiber'); if (G.has('flex') || G.has('yoga')) want.push('fiber'); if (fem) want.push('iron'); if (['peri', 'meno', 'pregnant', 'postpartum'].includes(st)) want.push('bone', 'protein', 'iron'); if (gentle) want.push('fuel', 'carb');
  return MEALS.map(([m, n, d, dt, tg, al]) => ({m, n, d, dt, tags:tg.split(' '), al:al.split(' ').filter(Boolean)})).filter(x => {
    if (rank[x.dt] > cap) return false;
    if (diet === 'Keto/low carb' && x.tags.includes('carb')) return false;
    if (x.al.some(a => ALLERGY_WORDS[a]?.test(avoid))) return false;
    if (words.some(w => (x.n + ' ' + x.d).toLowerCase().includes(w))) return false;
    return true;
  }).map(x => ({...x, score:x.tags.filter(t => want.includes(t)).length + (diet === 'Keto/low carb' && x.tags.includes('lowcarb') ? 2 : 0)}));
}
const mealByName = n => MEALS.find(x => x[1] === n);
function mealIdeas(p, date) {
  const pool = mealPool(p), out = {}, favs = S.favs || [], eat = (S.eaten || {})[date] || {};
  MEAL_CATS.forEach(([k], ci) => {
    if (eat[k]) { const m = mealByName(eat[k]); out[k] = m ? {m:k, n:m[1], d:m[2], ate:true} : {m:k, n:eat[k], d:'', ate:true}; return; }
    const c = pool.filter(x => x.m === k).sort((a, b) => b.score - a.score || a.n.localeCompare(b.n)), seed = dayNum(date) + ((ui.ms || {})[k] || 0) + ci * 3, top = c.slice(0, Math.max(3, Math.ceil(c.length * .6))), fv = c.filter(x => favs.includes(x.n));
    out[k] = fv.length && seed % 3 === 0 ? fv[Math.floor(seed / 3) % fv.length] : (top.length ? top[seed % top.length] : null);
  });
  return out;
}
const heart = n => `<button class="heart" data-act="mealfav" data-n="${esc(n)}" title="${(S.favs || []).includes(n) ? 'Remove from favorites' : 'Save to favorites'}">${(S.favs || []).includes(n) ? '♥' : '♡'}</button>`;
function mealHtml(p, d) {
  const idea = mealIdeas(p, d), pool = mealPool(p), favs = S.favs || [];
  const card = ([k, l]) => { const x = idea[k]; if (!x) return ''; return `<div class="card"><div class="row"><span class="muted">${l}${x.ate ? ' · ✓ eaten' : ''}</span><span>${heart(x.n)}${x.ate ? '' : `<button class="mini" data-act="mealshuf1" data-k="${k}" title="Show a different ${l.toLowerCase()} idea">🔀 Shuffle</button>`}</span></div><b>${esc(x.n)}</b><br>${esc(x.d)}<br><button class="mini" data-act="mealate" data-k="${k}" data-n="${esc(x.n)}">${x.ate ? 'Undo, I did not eat this' : 'I ate this'}</button></div>`; };
  const favList = favs.map(n => { const m = mealByName(n); return m ? `<li>${heart(n)}<b>${esc(n)}</b> <span class="muted">(${m[0]})</span></li>` : ''; }).join('');
  return `<h3>Meal ideas</h3><p class="muted">Picked for your goals and eating style${p?.intake?.eRestrict ? ' and skipping what you avoid' : ''}. Tap 🔀 to swap just one, ♡ to save a favorite (favorites show up more often), and "I ate this" to log it.</p>${MEAL_CATS.map(card).join('')}<button data-act="mealshuf">Shuffle all</button>
  <details ${favs.length ? 'open' : ''}><summary>♥ Your favorites (${favs.length})</summary>${favList ? '<ul>' + favList + '</ul>' : '<p class="muted">Tap ♡ on any idea to save it here.</p>'}</details>
  <details><summary>Browse all ideas (${pool.length})</summary>${MEAL_CATS.map(([k, l]) => `<h4>${l}</h4><ul>${pool.filter(x => x.m === k).map(x => `<li>${heart(x.n)}<b>${esc(x.n)}</b>: ${esc(x.d)}</li>`).join('')}</ul>`).join('')}</details>`;
}
actions.mealshuf = () => { ui.ms = {}; MEAL_CATS.forEach(([k]) => ui.ms[k] = ((ui.ms || {})[k] || 0) + 1 + Math.floor(Math.random() * 5)); };
actions.mealshuf1 = b => { ui.ms = ui.ms || {}; ui.ms[b.dataset.k] = (ui.ms[b.dataset.k] || 0) + 1; };
actions.mealfav = b => { S.favs = S.favs || []; const n = b.dataset.n, i = S.favs.indexOf(n); i >= 0 ? S.favs.splice(i, 1) : S.favs.push(n); };
actions.mealate = b => { const d = ui.nd || today(); S.eaten = S.eaten || {}; const e = S.eaten[d] = S.eaten[d] || {}; if (e[b.dataset.k] === b.dataset.n) delete e[b.dataset.k]; else { e[b.dataset.k] = b.dataset.n; toast('Logged. Nice.'); } };

/* ---------- Fueling guide: one organized, personalized guide (used in Nutrition and the PDF) ---------- */
function fuelGuide(p) {
  const I = p?.intake || {}, G = new Set(p?.gk || []), st = p?.stage || '', gentle = (I.ed || '').startsWith('Yes') || p?.flags?.reds, careful = gentle || ['pregnant', 'recovering'].includes(st), hasW = /\d/.test(String(I.weight || '')), kg = wtLb(p) / 2.2046, out = [];
  const lo = G.has('strength') ? 1.6 : 1.2, hi = G.has('strength') ? 2.0 : 1.6, per = hasW ? Math.round(kg * lo / 4) : 20;
  const basics = ['Build most meals from a protein, a colorful plant (vegetables or fruit), a smart carbohydrate and a little healthy fat.', `Water: about ${hydTarget(today())} oz on a typical training day. The hydration tracker adjusts for workouts. Pale-yellow urine is a good sign.`, 'Eat every 3-4 hours while awake. Long gaps often lead to energy crashes and overeating later.', 'Fiber: 25-30 g a day from beans, whole grains, fruit, vegetables and seeds. Add it gradually and drink water.'];
  if (!careful) basics.splice(1, 0, hasW ? `Protein: roughly ${Math.round(kg * lo)}-${Math.round(kg * hi)} g a day, about ${per}-${per + 10} g per meal.` : 'Protein: about 20-30 g per meal. Add your weight in a new plan for a personalized daily number.');
  else basics.push('There are no numbers to hit here. Focus on regular, satisfying meals and a variety of foods.');
  out.push(['Daily basics', basics]);
  const hard = G.has('distance') || G.has('faster');
  out.push(['Around your workouts', [`Before (1-3 hours): carbohydrate with a little protein and little fat or fiber, such as toast with nut butter, oatmeal with fruit, or a banana and yogurt.`, `For a short or easy session, a small snack or just water is fine. Do not force food.`, hard ? 'During runs over about 75 minutes: 30-60 g of carbohydrate per hour (gels, chews, sports drink, or dates) plus fluids. Practice this on long runs, never on race day for the first time.' : 'During sessions under an hour, water is enough. For longer hikes or rides, bring snacks and sip steadily.', 'After (within about 2 hours): carbohydrate plus 20-30 g protein, such as a rice bowl with chicken or tofu, or chocolate milk and a banana. This refuels and repairs.', 'Hot or sweaty sessions: add electrolytes (sodium) to your fluids, and weigh in on how you feel rather than chasing a number.']]);
  const goal = [];
  if (G.has('distance')) goal.push('Distance: raise carbohydrates on the day before and the day of your longest runs, and eat a normal dinner the night before long efforts. Taper weeks are for resting, not for cutting food.');
  if (G.has('faster')) goal.push('Speed: carbohydrate fuels hard intervals and tempos. Eat a real meal 2-3 hours before quality days and recover with carbohydrate plus protein afterward.');
  if (G.has('strength')) goal.push('Strength: spread protein across the day and include some carbohydrate around lifting sessions. Sleep and consistent calories matter as much as supplements.');
  if (G.has('flex') || G.has('yoga')) goal.push('Flexibility and yoga: avoid heavy meals within 2 hours of a session, and drink water through the day, since hydrated tissues move more easily.');
  if (G.has('loss') && !careful) goal.push('Weight loss: slow and steady protects muscle and energy. A modest deficit, plenty of protein, vegetables, and fiber, and regular strength training work best. If your energy, mood, sleep or periods change, eat more and talk with a clinician.');
  if (G.has('eat')) goal.push('Eating better: change one habit at a time and keep it for two weeks before adding another. Your daily habits checklist helps.');
  if (goal.length) out.push(['For your goals', goal]);
  const you = [], str = I.eStruggle || [];
  if (str.includes('Snacking')) you.push('Snacking: plan two protein-plus-fiber snacks (see meal ideas) so hunger does not decide for you.');
  if (str.includes('Late-night eating')) you.push('Late-night eating: eat a real dinner with protein and carbohydrate, and pick a "kitchen closes" cue like brushing your teeth.');
  if (str.includes('Sweets')) you.push('Sweets: pair them with a meal rather than skipping meals, and enjoy a planned treat. Our dessert ideas are a start.');
  if (str.includes('Energy crashes') || str.includes('Skipping meals')) you.push('Energy crashes: do not skip meals. Pair carbohydrate with protein, and eat before long or hard sessions.');
  if (str.includes('Eating out')) you.push('Eating out: look for a protein, a vegetable and a smart carb on the menu, and share or box up extra portions.');
  if (str.includes('Alcohol')) you.push('Alcohol: it can disrupt sleep and recovery. Keep it modest, drink water alongside, and avoid it the night before key sessions.');
  if (st === 'pregnant') you.push("Pregnancy: your body is doing important work, so eat regularly and enough. Needs for protein, iron, folate, calcium and fluids rise. Follow your provider's guidance on weight, supplements, caffeine and food safety (such as avoiding raw or undercooked foods and unpasteurized dairy).");
  if (st === 'postpartum') you.push('Postpartum: fuel generously while recovering, especially if breastfeeding, and keep water within reach. There is no deadline for your body to "get back" to anything.');
  if (st === 'recovering') you.push('Recovery: eat regularly and enough to support healing. There are no food targets here; ask your care team if you have questions.');
  if (st === 'peri' || st === 'meno') you.push('Perimenopause and menopause: prioritize protein, calcium (dairy or fortified foods, leafy greens) and vitamin D to support muscle and bone.');
  if (isFemaleish(I) && !['pregnant', 'recovering'].includes(st)) you.push('Iron: women are more prone to low iron, especially with heavy periods or lots of running. Pair iron-rich foods (beans, lentils, red meat, spinach) with vitamin C. If you feel unusually tired, ask a clinician about checking ferritin before supplementing.');
  if (hasWC(I, /PCOS/i)) you.push('PCOS: meals built around protein, fiber and healthy fats help steady energy. Regular strength training also helps.');
  if (hasWC(I, /endometriosis|pelvic pain/i)) you.push('Endometriosis or pelvic pain: some people feel better with plenty of fiber, omega-3 fats (fish, flax, walnuts) and fewer ultra-processed foods. Notice what helps you.');
  if (p?.flags?.reds) you.push('Low-energy warning signs: eating enough is the priority. Avoid restricting, and see a clinician about your periods or bone health.');
  if (you.length) out.push(['For you', you]);
  out.push(['Good to know', ['Supplements are rarely needed with a varied diet. Check with a clinician before starting any, especially iron, during pregnancy or with a medical condition.', 'This guide is general information, not medical or dietetic advice.']]);
  return out;
}
const fuelHtml = p => fuelGuide(p).map(([t, l], i) => `<details ${i === 0 ? 'open' : ''}><summary><b>${t}</b></summary><ul>${l.map(x => `<li>${esc(x)}</li>`).join('')}</ul></details>`).join('');
