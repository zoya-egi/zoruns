# ZoRuns

Mobile-first training planner for running, strength, flexibility and weight loss. No account, no backend, no build step.

- **Storage:** all data is in your browser's `localStorage`. Closing the browser keeps your plan. Use **Plans > Export backup** because clearing site data erases it.
- **Plan generation:** built-in rule-based coach by default. Optionally paste an Anthropic API key under **Plans** to have an AI coach build the plan from the intake. The key stays in your browser and is sent only to api.anthropic.com.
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
- `views.js`: Profile (sub-tabs), Nutrition, Journal, Progress
- `delight.js`: holidays, personal bests, trophies, easter eggs, greetings
- `intake.js`: intake wizard and AI coach calls
- `worker/worker.js` and `AI_SETUP.md`: optional AI proxy and a step-by-step setup guide

## Known limits / next ideas

- Using an API key in a public static site means the key lives in the user's browser. Fine for personal use; for a public release, proxy requests through a small serverless function.
- Strength lists and the run-mileage progression are simple templates; extend `algoPlan` for periodization by race type.
- Data is per-browser/device. Sync across devices would need export/import or a backend.
