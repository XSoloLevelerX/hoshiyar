# Release audit: web app

Date: 27 Nov 2026. Scope: the web app (`/`, `/demo`, `/developers`, `/embed`, all API routes). The mobile app is out of scope for now.

## Result: ready to deploy in offline mode; keys mode is wired and unit-tested but needs one live check with your keys

| Area | Status | Evidence |
|---|---|---|
| Build, lint, typecheck | ✅ | `npm run build`, `npm run lint` (0 warnings), `npm run typecheck` |
| Tests | ✅ | `npm test`: core, accuracy gate, routes, webhooks, providers (mocked, no network) |
| Accuracy (offline engine) | ✅ | `/demo`: scams caught 14/14, false alarms 0/4, noisy 14/14; recall 100% across 60 noise seeds |
| End-to-end in a phone viewport | ✅ | Onboarding → type → red/amber/green → WhatsApp/1930 → history → settings, zero console errors |
| Hold-to-talk, real microphone | ⚠️ needs a human | Tap/Space hold and quality gates verified; speaking into a mic must be tried by a person in Chrome |
| Keys mode (Sarvam, LLM) | ⚠️ needs your keys | Adapters match current Sarvam docs (saaras:v4, bulbul:v3); run `npm run verify:keys` |
| Clean-checkout CI | ✅ | GitHub Actions: install, lint, typecheck, test, build and `docker build` all pass |
| Dependencies | ✅ | `npm audit --omit=dev`: 0 vulnerabilities (postcss pinned via `overrides`) |
| Security headers | ✅ | nosniff, Referrer-Policy, Permissions-Policy, X-Frame-Options DENY (except `/embed`, which uses a CSP frame-ancestors list) |
| Secrets | ✅ | No keys in git history; `.env` ignored; keys never sent to the browser or logged |
| Privacy | ✅ | No server storage; logs carry only lengths, outcomes and request ids |
| Accessibility | ✅ | 48px+ targets, 224px talk button, keyboard hold, aria-live result, colour + icon + word, page `lang` follows the UI |
| Error pages | ✅ | Branded 404 and error screens, both with the 1930 button |
| Link previews | ✅ | Open Graph image + web manifest; set `SITE_URL` when deploying |

## QA pass: input validation and end-to-end tests (30 Nov 2026)

| Area | Before | Now |
|---|---|---|
| Phone number | Up to 20 characters, letters allowed, 11–15 digits accepted; an invalid contact was silently dropped on save | Digits only, never more than 10; pasted `+91`/`0` prefixes handled; must start 6–9; inline, screen-reader-announced errors; Save blocked until fixed |
| Pasting `+91 98765 43210` | Browser `maxlength` cut it to the wrong number | Cleaned to `9876543210` |
| Names | Any characters | Letters in any script plus `. ' -`, trimmed, 40 max; a contact needs both a name and a number |
| Old saved data | One bad contact could reset the whole profile | Repaired on load; only an unrepairable contact is dropped |
| Voice notes | "Something went wrong" for every failure | Specific messages for non-audio files and notes over 60 s; >25 MB refused before decoding |
| Typed check | Silent 2000-character cap | Characters-left counter near the limit |
| Accessibility | Talk button name differed from its visible label; code samples not keyboard-scrollable | Fixed (axe WCAG 2.1 AA: no serious or critical issues) |

Automated coverage now: 336 unit tests; 32 Playwright scenarios × phone and desktop (64 runs) covering forms, flows, history, offline, language switching, /demo, /developers, 404, the API contract, security headers and axe scans. CI runs all of it plus `npm audit` and a Docker build. `npm run test:e2e:prod` runs the same suite against https://hoshiyar.vercel.app (passed after the last deploy).

## Fixed during this audit
- LLM timeout 6 s with no retry on timeout; browser waits 15 s, so a slow LLM no longer silently falls back.
- The app's own routes get 5× the public API rate limit, so `/demo` "Run all" in keys mode is not throttled; it also runs 4 samples at a time with progress.
- `npm start` now runs the standalone build correctly (no `next start` warning).
- Mobile header: status pill moves to its own row instead of wrapping; voice-note badge no longer wraps.
- Green card no longer repeats the OTP reminder.
- `/demo` marks a safe call that turns amber under noise as "cautious", not "fail" (Hoshiyar asks rather than guesses).
- New: `npm run verify:keys`, `docs/DEPLOY.md`, real screenshots in `docs/screenshots/`.

## Known limits (by design or out of scope)
- Browser speech recognition needs Chrome or Edge and an internet connection; other browsers get "Type instead".
- Tamil and Bengali browser voices are often missing on desktop; the browser then falls back to Hindi or English voice (text is always shown). Sarvam TTS fixes this in keys mode.
- On Android, the level meter is skipped in offline mode, because a second mic stream can mute Chrome's speech recognition.
- Rate limiting is in memory, per instance.

## What's left (your actions)
1. **Keys**: copy `.env.example` to `.env`, paste `SARVAM_API_KEY` and one LLM key, run `npm run verify:keys`.
2. **Voice test**: in Chrome, hold the button and speak Hindi, Hinglish and one regional language, once with the TV on.
3. **GitHub**: done. Private repo `XSoloLevelerX/hoshiyar`, all commits pushed. **Make it public before you submit** (the hackathon requires a public repo): `gh repo edit --visibility public --accept-visibility-change-consequences`.
4. **Deploy**: follow `docs/DEPLOY.md` (Vercel), set the keys and `SITE_URL`, open `/api/v1/health`.
5. **Docker**: the image builds from a clean checkout. CI ran `npm ci`, lint, typecheck, tests, build and `docker build` on GitHub, and every step passed. The one step not yet run is starting the container and opening the page (`docker compose up`); do it once on any machine before you submit.
6. **Submission assets**: pitch deck drafted (private Claude artifact; fill the bracketed placeholders, then export PDF); demo video script in `docs/DEMO_SCRIPT.md`; record, upload unlisted, fill the form (see TODO.md).
