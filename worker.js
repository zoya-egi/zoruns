// ZoRuns AI proxy (Cloudflare Worker). Keeps your Anthropic API key on the server, not in the browser.
// Setup: see AI_SETUP.md. Secret: ANTHROPIC_API_KEY. Optional variable: ALLOWED_ORIGIN (comma separated).
const MODELS = ['claude-sonnet-5-5'];
export default {
  async fetch(req, env) {
    const allowed = (env.ALLOWED_ORIGIN || 'https://zoya-egi.github.io').split(',').map(s => s.trim());
    const origin = req.headers.get('Origin') || '';
    const cors = {'Access-Control-Allow-Origin': allowed.includes(origin) ? origin : allowed[0], 'Access-Control-Allow-Methods': 'POST, OPTIONS', 'Access-Control-Allow-Headers': 'content-type', 'Vary': 'Origin'};
    const json = (obj, status) => new Response(JSON.stringify(obj), {status, headers: {...cors, 'content-type': 'application/json'}});
    if (req.method === 'OPTIONS') return new Response(null, {headers: cors});
    if (req.method !== 'POST') return json({error: {message: 'POST only'}}, 405);
    if (!allowed.includes(origin)) return json({error: {message: 'Origin not allowed'}}, 403);
    if (!env.ANTHROPIC_API_KEY) return json({error: {message: 'Server is missing ANTHROPIC_API_KEY'}}, 500);
    let body; try { body = await req.json(); } catch { return json({error: {message: 'Bad JSON'}}, 400); }
    if (!MODELS.includes(body.model)) return json({error: {message: 'Model not allowed'}}, 400);
    body.max_tokens = Math.min(+body.max_tokens || 4000, 12000); body.stream = false; delete body.tools;
    const r = await fetch('https://api.anthropic.com/v1/messages', {method: 'POST', headers: {'content-type': 'application/json', 'x-api-key': env.ANTHROPIC_API_KEY, 'anthropic-version': '2023-06-01'}, body: JSON.stringify(body)});
    return new Response(r.body, {status: r.status, headers: {...cors, 'content-type': 'application/json'}});
  }
};
