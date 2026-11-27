# CLAUDE.md: Hoshiyar

Hoshiyar is "the scam-call guard that speaks your language". A user describes a suspicious call by voice, in Hindi, Hinglish, Marathi, Tamil, Bengali or English. Hoshiyar names the scam aloud in their language, alerts family on WhatsApp and points them to 1930. Other products (banks, UPI apps, telcos, family-safety apps) can also call the same engine through a public API, an embeddable widget or webhooks.

Read this file before any change. When this file and a task prompt disagree on engineering practice, this file wins. When they disagree on product behaviour, the prompt wins.

---

## 1. Rules that must never break

These are hackathon submission rules. Breaking one means the submission is rejected.

1. **`docker compose up` works from a fresh clone with no `.env` and no keys.** It serves the Hoshiyar home screen on http://localhost:3000. Check this after any change to the Dockerfile, compose file, config, dependencies or build.
2. **Every key is optional.** If a key is missing, the feature degrades (browser speech, keyword engine, templates) and shows a "key not set" badge. It never throws, crashes or blocks startup.
3. **No secrets in git**, including in history, tests, fixtures, screenshots, logs and docs. Only `.env.example` with empty placeholders.
4. **"Unsure" is never green.** If confidence is low, input is too short or noisy, or any provider failed, the minimum risk is amber. A keyword hit is never downgraded by the LLM.
5. **The no-key mode is a first-class product**, not a stub. The evaluators will judge it.

## 2. Commands

```bash
npm install            # install
npm run dev            # dev server on http://localhost:3000
npm run build          # production build (must pass)
npm run lint           # ESLint (must pass, zero warnings in src/)
npm run typecheck      # tsc --noEmit (must pass)
npm test               # Vitest unit + route tests (must pass)
npm run test:watch     # watch mode
npm run format         # Prettier write
docker compose up --build   # the evaluator path: always check before pushing
```

Run `npm run lint && npm run typecheck && npm test` before every commit.

## 3. Architecture

Ports and adapters. The detection engine is pure and has no framework code. Everything that talks to the outside world sits behind an interface.

```
src/
  core/                  # PURE engine. No Next.js, no fetch, no process.env, no DOM.
    index.ts             # Public API of the engine (the only import path others use)
    types.ts             # RiskLevel, ScamCategory, CheckResult, Language ...
    normalize.ts         # lowercasing, Devanagari/Tamil/Bengali digit + punctuation folding, transliteration helpers
    lexicon/             # one file per language + shared romanised (Hinglish) terms
    spotter.ts           # fuzzy multi-script keyword spotter (Levenshtein, n-grams)
    rules.ts             # boosts and combos (e.g. "police" + "video call" + "paise")
    merge.ts             # merge keyword + LLM results; enforces "unsure is never green"
    advice.ts            # advice templates per category per language
    noise.ts             # seeded noisy-transcript simulator for /demo and tests
  server/                # Server-only code (import "server-only")
    config.ts            # reads and validates ALL env vars once with zod; the only place process.env is read
    providers/
      types.ts           # SpeechToText, Classifier, TextToSpeech interfaces
      sarvam.ts          # Sarvam STT + TTS adapters
      anthropic.ts       # Anthropic classifier adapter
      openai.ts          # OpenAI-compatible classifier adapter
      registry.ts        # picks adapters from config; returns null when a key is missing
    http/
      errors.ts          # AppError + toErrorResponse()
      middleware.ts      # request id, API-key auth, rate limit, CORS, body-size limit
      rateLimit.ts       # in-memory token bucket (swap for Redis later behind the same interface)
    webhooks.ts          # signed outbound webhooks
    checkService.ts      # orchestrates one check: STT -> spotter || LLM -> merge -> advice -> webhook
  app/                   # Next.js App Router: UI pages + route handlers only (thin)
    api/
      status/            # internal UI endpoints
      transcribe/
      classify/
      tts/
      v1/                # PUBLIC, versioned integration API (see section 5)
        check/route.ts
        health/route.ts
        openapi.json/route.ts
    embed/               # minimal UI rendered inside the embeddable widget iframe
    developers/          # human-readable API docs page
    demo/
  components/            # UI components (presentational, no fetch inside leaf components)
  hooks/                 # useRecorder, useSpeechRecognition, useSpeak, useHistory
  i18n/                  # all user-facing strings: hi.ts, en.ts, mr.ts, ta.ts, bn.ts
  lib/                   # small shared browser utilities (wav encoder, wa.me link builder)
public/
  embed.js               # drop-in widget loader for third-party sites
tests/                   # mirrors src/ ; fixtures/ holds sample transcripts
docs/
  INTEGRATION.md         # API, widget, webhooks, core library: with curl, JS and Python examples
  ARCHITECTURE.md        # one diagram + the decisions below
```

Dependency direction: `app -> server -> core`, and `components/hooks -> core`. `core` imports nothing from the project outside `core`. A lint rule (`no-restricted-imports`) enforces this.

Route handlers stay thin: parse input with zod, call a service, map the result to a response. No business logic in `route.ts` or in components.

## 4. Coding standards

**TypeScript**
- `strict: true`, plus `noUncheckedIndexedAccess` and `noImplicitOverride`. No `any`; use `unknown` and narrow it. No non-null `!` assertions on external data.
- Validate every boundary with zod: request bodies, env vars, LLM JSON output, third-party API responses and localStorage reads. Infer types from schemas (`z.infer`) so types and validation can't drift.
- Named exports only, apart from Next.js pages and layouts. One concept per file. Functions do one thing. Prefer pure functions and return values over mutation.
- Use discriminated unions for results (`{ ok: true, value } | { ok: false, error }`) in provider calls. Don't throw for expected failures like a missing key, a timeout or a 4xx.
- No magic numbers. Thresholds such as SNR dB, minimum duration, risk cut-offs and timeouts live in named constants in `core/types.ts` or `server/config.ts`.

**Errors and resilience**
- Every outbound call has a timeout (default 8 s via `AbortSignal.timeout`), at most one retry on 5xx or network error, and a typed fallback.
- Errors use one response shape: `{ "error": { "code": "KEY_NOT_SET" | "INVALID_INPUT" | "RATE_LIMITED" | "UNAUTHORIZED" | "UPSTREAM_FAILED" | "INTERNAL", "message": string, "requestId": string } }`.
- Never show raw upstream errors or stack traces to users or API clients.

**Logging and privacy** (the input is sensitive: people describe calls about their money)
- Use structured JSON logs with `requestId`, route, latency, provider, outcome and risk level.
- **Never log transcripts, audio, phone numbers, names or keys.** Log lengths and hashes if you need them for debugging.
- The server stores nothing. History lives only in the user's browser (localStorage), with a "Clear history" button. Audio is processed in memory and discarded.
- Send the minimum to third parties: only the transcript to the LLM, and no device or user identifiers.

**UI and accessibility** (users are often 60+ and on low-end Android phones)
- Touch targets are at least 48 px, and the main talk button is at least 160 px. Base font is 18 px or more, and the layout works at 200% zoom.
- WCAG AA contrast. Colour is never the only signal: red, amber and green also carry an icon and a word.
- The result card uses `aria-live="assertive"`. Every control is reachable by keyboard and has a label.
- All user-facing strings come from `src/i18n/*`. No hard-coded copy in components.
- Keep the first load small: no heavy UI kits and no client-side LLM SDKs.

**Style**
- Use Prettier defaults and ESLint (`next/core-web-vitals` + `@typescript-eslint/recommended-type-checked`).
- Comments explain *why*, not *what*. Keep doc comments on every export from `core/index.ts` and on every public API handler.

## 5. Integration surfaces (so other systems can use Hoshiyar)

Treat these as public contracts. Changing them in a breaking way needs a new version (`/api/v2`), never an edit to v1.

**a) REST API v1**
- `POST /api/v1/check`
  - Body: either JSON `{ "text": string (1..2000 chars), "language"?: "hi"|"en"|"mr"|"ta"|"bn"|"auto", "speak"?: boolean }` or `multipart/form-data` with `audio` (wav/webm/ogg, ≤ 2 MB, ≤ 60 s) and an optional `language`.
  - Response 200: `{ "id", "risk": "high"|"medium"|"low", "category", "confidence": 0..1, "redFlags": string[], "advice": { "text", "language" }, "actions": { "helpline": "1930", "reportUrl": "https://cybercrime.gov.in" }, "sources": ["keywords","llm"], "mode": "offline"|"ai", "version": "1" }`
  - Audio without an STT key returns `501 KEY_NOT_SET`. Text always works.
- `GET /api/v1/health` returns `{ status: "ok", version, providers: { stt, llm, tts } }` (booleans only).
- `GET /api/v1/openapi.json` serves an OpenAPI 3.1 document **generated from the zod schemas** (`@asteasolutions/zod-to-openapi`), so the docs can't drift from the code.
- `/developers` is a readable docs page with copy-paste curl, JavaScript (`fetch`) and Python (`requests`) examples.
- Auth: if `HOSHIYAR_API_KEYS` (comma-separated) is set, v1 requires `Authorization: Bearer <key>`. If it's empty, v1 is open so the demo works, and the README says so.
- Every response carries `X-Request-Id` and `X-RateLimit-Remaining`. Requests are limited per key or IP by `RATE_LIMIT_PER_MIN` (default 60).
- CORS: allow the origins in `ALLOWED_ORIGINS` (default `*` for the demo).

**b) Embeddable widget**
- A partner adds one tag: `<script src="https://<host>/embed.js" data-language="hi" data-position="bottom-right" async></script>`.
- `embed.js` is plain JavaScript under 5 KB with no dependencies. It injects a floating "Hoshiyar" button, which opens an iframe to `/embed?language=hi`.
- The iframe talks to the host page only through `postMessage` with a fixed schema: `{ source: "hoshiyar", type: "check.completed", risk, category }`. It never sends the transcript to the host page.
- `/embed` sets `Content-Security-Policy: frame-ancestors` from `EMBED_ALLOWED_ORIGINS` (default `*`).

**c) Webhooks**
- If `WEBHOOK_URL` is set, each completed check with risk `high` or `medium` POSTs `{ "event": "check.completed", "id", "risk", "category", "language", "createdAt" }` with no transcript.
- Sign each webhook with `X-Hoshiyar-Signature: sha256=<hex HMAC of raw body with WEBHOOK_SECRET>` and `X-Hoshiyar-Timestamp`. Document how to verify it.
- Send webhooks fire-and-forget with a 5 s timeout. A webhook failure never fails the user's check.

**d) Core engine as a library**
- `src/core/index.ts` exports `detectScam(text, { language })`, `mergeResults`, `getAdvice`, `simulateNoise` and the types. It has zero runtime dependencies besides zod, so it can be published later as `@hoshiyar/core` or used offline on-device.

Document all four in `docs/INTEGRATION.md`.

## 6. Configuration

All configuration comes from environment variables, which `server/config.ts` reads once and validates. Every variable is optional, and every one is listed in `.env.example` and the README table.

`SARVAM_API_KEY`, `SARVAM_STT_MODEL`, `SARVAM_TTS_MODEL`, `SARVAM_TTS_SPEAKER`, `ANTHROPIC_API_KEY`, `ANTHROPIC_MODEL`, `OPENAI_API_KEY`, `OPENAI_BASE_URL`, `OPENAI_MODEL`, `HOSHIYAR_API_KEYS`, `RATE_LIMIT_PER_MIN`, `ALLOWED_ORIGINS`, `EMBED_ALLOWED_ORIGINS`, `WEBHOOK_URL`, `WEBHOOK_SECRET`, `LOG_LEVEL`.

In `docker-compose.yml`, pass each variable as `NAME: ${NAME:-}`. Never use a required `env_file`.

## 7. Testing

- **Core (most tests live here):** normalisation across scripts; spotter hits for every category in every language, in romanised and native script; fuzzy matches for common mishearings; rule boosts; merge logic; and "unsure is never green". Include a table-driven test over `tests/fixtures/samples.json`, the same samples `/demo` uses.
- **Accuracy gate:** a test asserts that scam recall is at least 95% on clean samples and at least 85% on seeded-noise samples, with zero false "high" results on safe samples. If a lexicon change drops accuracy, the build fails.
- **Routes:** `/api/v1/check` returns 200 for text input with no keys set, 400 for invalid input, 401 when `HOSHIYAR_API_KEYS` is set and the key is missing, 429 over the limit, and 501 for audio with no STT key. Mock providers through the `registry`. Tests never make real network calls.
- **Webhooks:** the signature verifies with the documented algorithm.
- **Contract:** the generated OpenAPI document parses, and the example responses validate against the response schema.
- Test names describe behaviour, for example `it("never returns low when the transcript is under 3 words")`.

## 8. Docker and CI

- Use a multi-stage Dockerfile on `node:20-alpine`: deps, then build, then runner. Output is `standalone`, and it runs as the non-root `node` user with `NODE_ENV=production` and `EXPOSE 3000`.
- Add a `HEALTHCHECK` that hits `/api/v1/health`. Compose maps `"3000:3000"` and sets `restart: unless-stopped`.
- `.dockerignore` excludes `node_modules`, `.next`, `.git`, `.env*` (but keeps `.env.example`) and `tests`.
- `.github/workflows/ci.yml` runs on push and PR: install with `npm ci`, then lint, typecheck, test, build, and `docker build`. Keep it green.
- Pin dependency versions with a committed `package-lock.json`. Don't add a dependency when about 30 lines of our own code would do.

## 9. Git workflow

- Make small, focused commits using Conventional Commits, for example `feat(core): add Tamil digital-arrest lexicon`, `fix(api): return 501 for audio without STT key` or `test(core): noisy recall gate`.
- Commit at each working milestone. Never commit a broken build, `.env`, keys, recordings or `.next/`.
- The README, `.env.example`, `docs/INTEGRATION.md` and the OpenAPI schemas are updated in the **same commit** as the code they describe.

## 10. Definition of done for any change

1. `npm run lint && npm run typecheck && npm test && npm run build` all pass.
2. `docker compose up --build` with no `.env` still serves the home screen, and `/api/v1/health` returns ok.
3. The no-key flow still works end to end, both voice and "Type instead".
4. New user-facing strings exist in all five i18n files.
5. Nothing sensitive is logged, and no secrets are added.
6. Docs and contracts are updated if behaviour changed.

## 11. Don'ts

- Don't call `process.env` outside `server/config.ts`, or `fetch` inside `core/`.
- Don't put provider SDKs or keys in client components.
- Don't let a provider failure turn a result green, or hide the failure from the result's `sources`.
- Don't break `/api/v1` response shapes. Add optional fields only.
- Don't replace the keyword engine with "just the LLM". Offline-first is the product's moat, and it's what the evaluators run.
- Don't add sign-up, accounts or a database for this round.
