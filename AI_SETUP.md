# Turning on the AI coach (about 10 minutes, no coding)

ZoRuns runs entirely in the browser, so it can't safely hold an API key. A tiny "proxy" on Cloudflare (free) holds the key and passes requests along. Your app talks to the proxy.

## 1. Get an Anthropic API key
1. Go to https://console.anthropic.com and sign in.
2. Add a small amount of credit under Billing, and set a monthly spend limit (for example $10).
3. Under API Keys, create a key and copy it. Treat it like a password.

## 2. Create the proxy on Cloudflare
1. Make a free account at https://dash.cloudflare.com.
2. Go to Workers & Pages, then Create, then Create Worker. Name it `zoruns-ai` and click Deploy.
3. Click Edit code, delete the sample code, paste in everything from `worker/worker.js` in this repo, and click Deploy.
4. Open the Worker's Settings, then Variables and Secrets:
   - Add a **Secret** named `ANTHROPIC_API_KEY` and paste your key.
   - (Optional) Add a variable `ALLOWED_ORIGIN` set to `https://zoya-egi.github.io` (this is already the default).
5. Copy the Worker's URL (it looks like `https://zoruns-ai.your-name.workers.dev`).

## 3. Connect the app
1. Open ZoRuns, go to Profile, then AI & data.
2. Paste the Worker URL into "AI proxy URL" and tap Save.
3. Tap Test connection. You should see "Connected".
4. Build a new plan. On the last step, leave "Use the AI coach" checked.

## Notes
- Only your GitHub Pages address can use the proxy, and only the approved model, with a token cap per request.
- Plans take a few minutes to write because the coach builds them 3 weeks at a time.
- If the AI is unavailable, the app falls back to its built-in generator.
- Rotate the API key in the Anthropic console if you ever think it leaked.
