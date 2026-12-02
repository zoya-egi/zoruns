# ZoRuns

Mobile-first training planner for running, strength, flexibility and weight loss. No account, no backend, no build step.

- **Storage:** all data is in your browser's `localStorage`. Closing the browser keeps your plan. Use **Profile > Backup > Export backup** because clearing site data erases it.
- **Plan generation:** a built-in, rule-based coach. It follows the equipment you select, adapts for injuries, illness, cycle and life stage (including pregnancy and postpartum), and needs no server or key.
- **Features:** intake form, weekly calendar, move/swap workouts, multiple plans, equipment and weekday preferences, sick/period flags with suggested adjustments, workout logging, progress charts (mileage, pace, weight, completion).

## Deploy to GitHub Pages

```bash
cd zoruns
git init
git add .
git commit -m "Initial ZoRuns app"
git branch -M main
git remote add origin https://github.com/zoya-egi/zoruns.git
git push -u origin main
```

Then in the repo: **Settings > Pages > Build and deployment > Deploy from a branch > main / (root)**.
The app will be at https://zoya-egi.github.io/zoruns/

## Run locally

Open `index.html` directly, or run `python3 -m http.server` in this folder.

## Files

- `index.html`: shell, bottom nav, pop-up sheet container
- `styles.css`: wireframe styles (mobile-first)
- `app.js`: state, events, drag and drop, workout completion
- `engine.js`: exercise libraries, built-in plan generator, adjustments, pace helpers, .ics export
- `plan.js`: calendar, workout cards, pop-up forms, history
- `logform.js`: manual log entry with activity-specific questions
- `pdf.js`: printable PDF plan (workouts, tips, nutrition guide, meal ideas)
- `views.js`: Profile (sub-tabs), Nutrition, Journal, Progress
- `delight.js`: holidays, personal bests, trophies, easter eggs, greetings
- `sports.js`: pilates, lagree, barre, hiking, trail running, swimming, biking, rowing, HIIT, dance, climbing, boxing, racquet/team sports
- `women.js`: life stages, cycle tracking and phase notes, pelvic floor, bone/energy (RED-S) safeguards, postpartum and menopause guardrails
- `meals.js`: breakfast, lunch, dinner, dessert and snack ideas filtered by goals, eating style and allergies
- `intake.js`: intake wizard and plan build

## Known limits / next ideas

- Strength lists and the run-mileage progression are template-based; extend `algoPlan` and `STR` in `engine.js` for more exercises or periodization.
- Data is per-browser/device. Use Export/Import backup to move it.
- Women's health guidance is general information, not medical advice.
