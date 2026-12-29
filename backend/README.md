# BriefReady backend
Requires Node.js 20+.

1. `npm install`
2. Copy `.env.example` to `.env` and set `GEMINI_API_KEY` (from https://aistudio.google.com/apikey).
3. `npm test` (uses a fake Gemini, no key needed)
4. `npm start` (http://localhost:3001)

## API
- `GET /api/health`
- `POST /api/analyze` with `{"text": "..."}` (max 5000 characters) returns `{originalText, items, questions}` as in the frontend's `src/types.ts`.
- Errors: `{"error": {"code", "message"}}`

The server discards any "Confirmed" or "Unclear" item whose quote is not in the request.

## Frontend
Run `npm run dev` in the frontend. To use another backend URL, set `VITE_API_URL`.
