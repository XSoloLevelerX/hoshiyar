# Deploying Hoshiyar

The app is one Next.js service with no database. Microphone access needs **HTTPS** (both hosts below provide it).

## Before you deploy: check your keys
```bash
cp .env.example .env      # paste your keys into .env (never commit it)
npm run verify:keys       # one tiny real request per provider; prints ok / failed
npm run build && npm start   # http://localhost:3000, header should say "Sarvam + AI mode"
```

## Option A: Vercel (recommended, free tier)
1. Push the repo to GitHub, then **Add New → Project** on vercel.com and import it. Framework: Next.js (auto-detected). No build settings to change.
2. **Settings → Environment Variables**: add the keys you have (all optional):
   `SARVAM_API_KEY`, `ANTHROPIC_API_KEY` (or `OPENAI_API_KEY`), and `SITE_URL` = your Vercel URL, e.g. `https://hoshiyar.vercel.app`.
   Set `SITE_URL` before the first build: link previews are generated at build time. If you leave it empty on Vercel, the project's production URL is used.
3. Deploy. Check `https://<your-app>/api/v1/health`: providers should show `true` for the keys you set.

## Option B: Render (Node web service)
- Build command: `npm ci && npm run build`
- Start command: `npm start`
- Environment: the same variables as above. Health check path: `/api/v1/health`.

## Notes
- The in-memory rate limiter is per instance. That is fine for a demo; put a shared store behind `RateLimiter` for real traffic.
- To lock the public API, set `HOSHIYAR_API_KEYS`. To restrict who can embed the widget, set `EMBED_ALLOWED_ORIGINS`.
- Keys stay on the server: the browser only ever sees `/api/status` booleans.
