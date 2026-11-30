# Hoshiyar

**The scam-call guard that speaks your language.** Hold one button, say what the caller told you, and Hoshiyar names the scam aloud in your language, alerts family on WhatsApp and points you to 1930.

Older parents and first-time UPI users in India get "CBI digital arrest", "KYC expiring, share OTP" and "your son is in custody" calls. They need an answer in seconds, in their own language, without reading.

<p>
  <img src="docs/screenshots/2-home.png" width="200" alt="Home screen with the hold-to-talk button">
  <img src="docs/screenshots/2b-listening.png" width="200" alt="Listening: the flow bar with a live waveform and the words streaming in">
  <img src="docs/screenshots/3-result-danger.png" width="200" alt="Red result: digital arrest scam">
  <img src="docs/screenshots/4-result-careful.png" width="200" alt="Amber result: suspicious call">
  <img src="docs/screenshots/5-result-safe.png" width="200" alt="Green result: safe call">
</p>

## Features
- Hold-to-talk, dictation style: the mic turns into a flow bar with a live waveform and your words stream in as you speak; hold Space anywhere on a keyboard
- Speaks Hindi, Hinglish, Marathi, Tamil, Bengali, English; "Type instead" fallback; voice-note upload (keys mode)
- Red / amber / green verdict with icon + word, red-flag phrases, advice **spoken automatically** in your language
- One-tap WhatsApp alert (`wa.me`) and Call 1930; history in your browser only
- Robust to noise and misheard words: fuzzy multi-script keyword spotter, SNR and confidence gates; "unsure" is never green
- Works offline: 1930 button and three golden rules
- Tap the status pill to see which services are on; every missing key shows a "key not set" badge
- History: tap a past check to hear its advice again, delete one or clear all
- `/demo` accuracy page with a seeded noise simulator
- `/developers`: live "Try it" box for the REST API and a live widget demo; webhooks and the core library documented

## Quick start
```bash
docker compose up
# open http://localhost:3000
```
No `.env` and no keys needed. Without Docker: `npm install && npm run build && npm start`.

With keys: `cp .env.example .env`, paste them, then `npm run verify:keys`. Deploying: see [docs/DEPLOY.md](docs/DEPLOY.md). Release audit: [docs/AUDIT.md](docs/AUDIT.md).

## Install as an app (iPhone, Mac, Android, Windows)
Hoshiyar is an installable web app, so there is no App Store review, code signing or Gatekeeper warning, and voice input keeps working.
- **iPhone or iPad (Safari):** Share → **Add to Home Screen**. It opens full screen, clear of the notch and home indicator.
- **Mac (Safari, macOS Sonoma or later):** File → **Add to Dock**.
- **Mac or Windows (Chrome or Edge):** click the install icon in the address bar, or **Settings → Install app** inside Hoshiyar.
- **Android (Chrome):** **Settings → Install app**, or the browser menu → Install app.

Installing needs the app to be served over HTTPS (any deployment) or from `localhost`.

## Two modes
| Step | No keys (default) | Keys set |
|---|---|---|
| Speech to text | Browser Web Speech API | Sarvam STT (16 kHz mono WAV), falls back to browser |
| Detection | Local keyword spotter + rules | Keywords **and** LLM in parallel; higher risk wins, a keyword hit is never downgraded |
| Spoken advice | Browser speechSynthesis | Sarvam Bulbul TTS, falls back to browser |
| Advice text | Templates (5 languages) | LLM advice when it agrees, else templates |

The header pill shows "Offline AI mode" or "Sarvam + AI mode". Missing keys show a "key not set" badge, never an error.

## Environment variables (all optional)
| Variable | Purpose |
|---|---|
| `SARVAM_API_KEY`, `SARVAM_STT_MODEL` (saaras:v4), `SARVAM_TTS_MODEL` (bulbul:v3), `SARVAM_TTS_SPEAKER` (shubh) | Sarvam speech |
| `ANTHROPIC_API_KEY`, `ANTHROPIC_MODEL` (claude-haiku-5-5) | LLM classifier (used first) |
| `OPENAI_API_KEY`, `OPENAI_BASE_URL`, `OPENAI_MODEL` | OpenAI-compatible classifier |
| `HOSHIYAR_API_KEYS` | Bearer keys for `/api/v1`. **Empty = API is open** |
| `RATE_LIMIT_PER_MIN`, `ALLOWED_ORIGINS`, `EMBED_ALLOWED_ORIGINS` | API limits, CORS, iframe framing |
| `WEBHOOK_URL`, `WEBHOOK_SECRET` | Signed webhooks |
| `LOG_LEVEL` | debug / info / warn / error |
| `SITE_URL` | Public URL for link previews, e.g. `https://hoshiyar.vercel.app` (on Vercel it defaults to the project URL) |

## Tests
- `npm test`: Vitest unit tests (engine, accuracy gate, API routes, webhooks, input validation).
- `npm run test:e2e`: Playwright end-to-end tests on a phone and a desktop viewport, including input-validation flows, the API contract, security headers and an axe WCAG 2.1 AA scan (needs `npm run build` first; uses your installed Chrome locally).
- `npm run check`: lint, typecheck, unit tests, build and end-to-end tests in one go. CI runs all of this plus a dependency audit and a Docker build on every push.

## Structure
`src/core` pure engine · `src/server` providers, API plumbing · `src/app` pages and routes · `src/components`, `src/hooks`, `src/i18n`, `src/lib` UI · `public/embed.js` widget · `docs/` integration and architecture.

## Dependencies and failure behaviour
| Dependency | If it fails |
|---|---|
| Web Speech API | Use Type instead |
| Sarvam STT / TTS | Browser transcript / browser voice |
| LLM | Keyword result, floored at amber, `llm_failed` warning |
| Network | Local engine, 1930 and golden rules |

Privacy: nothing is stored server-side; transcripts, names and numbers are never logged.

Built by voice with Wispr Flow.
