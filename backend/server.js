import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { createAnalyzer } from './analyze.js';

const PORT = process.env.PORT || 3001;
const MAX_CHARS = 5000;
const apiKey = process.env.GEMINI_API_KEY?.trim();
const models = [process.env.GEMINI_MODEL || 'gemini-3.8-flash', process.env.GEMINI_FALLBACK_MODEL || 'gemini-3.5-flash-lite'];
const origins = (process.env.FRONTEND_ORIGIN || 'http://localhost:5173,http://localhost:4173').split(',').map((s) => s.trim());
const analyze = apiKey ? createAnalyzer({ apiKey, models, baseUrl: process.env.GEMINI_BASE_URL }) : null;

const app = express();
app.use(cors({ origin: origins }));
app.use(express.json({ limit: '50kb' }));

const fail = (res, status, code, message) => res.status(status).json({ error: { code, message } });

app.get('/api/health', (req, res) => res.json({ ok: true, keyConfigured: Boolean(apiKey), model: models[0] }));

app.post('/api/analyze', async (req, res) => {
  const text = req.body?.text;
  if (typeof text !== 'string') return fail(res, 400, 'INVALID_INPUT', 'Send JSON like {"text": "client request"}.');
  if (!text.trim()) return fail(res, 400, 'EMPTY_INPUT', 'Please enter a client request.');
  if (text.length > MAX_CHARS) return fail(res, 413, 'INPUT_TOO_LONG', `Keep the request under ${MAX_CHARS} characters.`);
  if (!analyze) return fail(res, 503, 'MISSING_API_KEY', 'The server has no Gemini API key. Add it to .env and restart.');

  try {
    res.json(await analyze(text));
  } catch (error) {
    const status = error.status;
    // Log details on the server only; the browser gets a safe message.
    console.error('Gemini error:', status ?? error.name, String(error.message).replaceAll(apiKey, '[key]'));
    if (status === 401 || status === 403 || /api[ _]key/i.test(error.message))
      return fail(res, 502, 'INVALID_API_KEY', 'Gemini rejected the API key. Check it in .env and restart.');
    if (status === 429) return fail(res, 429, 'RATE_LIMITED', 'Gemini usage limit reached. Wait a minute and try again.');
    return fail(res, 502, 'AI_ERROR', 'The AI could not analyze this request. Please try again.');
  }
});

app.use((req, res) => fail(res, 404, 'NOT_FOUND', 'Unknown endpoint.'));
app.use((error, req, res, next) => {
  if (error.type === 'entity.parse.failed') return fail(res, 400, 'INVALID_JSON', 'The request body is not valid JSON.');
  if (error.type === 'entity.too.large') return fail(res, 413, 'INPUT_TOO_LONG', 'The request is too large.');
  console.error(error.message);
  fail(res, 500, 'SERVER_ERROR', 'Something went wrong on the server.');
});

app.listen(PORT, () => console.log(`BriefReady API on http://localhost:${PORT} (key ${apiKey ? 'loaded' : 'MISSING'})`));
