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
function mealIdeas(p, seed) {
  const pool = mealPool(p), out = {};
  MEAL_CATS.forEach(([k], ci) => { const c = pool.filter(x => x.m === k).sort((a, b) => b.score - a.score || a.n.localeCompare(b.n)); const top = c.slice(0, Math.max(3, Math.ceil(c.length * .6))); out[k] = top.length ? top[(seed + ci * 3) % top.length] : null; });
  return out;
}
function mealHtml(p, d) {
  const seed = dayNum(d) + (ui.mealSeed || 0), idea = mealIdeas(p, seed), pool = mealPool(p);
  return `<h3>Meal ideas</h3><p class="muted">Picked for your goals and eating style${p?.intake?.eRestrict ? ' and skipping what you avoid' : ''}. Mix and match, and swap anything that doesn't suit you.</p>${MEAL_CATS.map(([k, l]) => idea[k] ? `<div class="card"><span class="muted">${l}</span><br><b>${esc(idea[k].n)}</b><br>${esc(idea[k].d)}</div>` : '').join('')}<button data-act="mealshuf">Shuffle ideas</button>
  <details><summary>Browse all ideas (${pool.length})</summary>${MEAL_CATS.map(([k, l]) => `<h4>${l}</h4><ul>${pool.filter(x => x.m === k).map(x => `<li><b>${esc(x.n)}</b>: ${esc(x.d)}</li>`).join('')}</ul>`).join('')}</details>`;
}
actions.mealshuf = () => { ui.mealSeed = (ui.mealSeed || 0) + 1; };
