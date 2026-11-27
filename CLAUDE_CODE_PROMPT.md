# Paste everything below this line into Claude Code (run it inside an empty folder or your cloned `hoshiyar` repo)

---

You are building **Hoshiyar**, "the scam-call guard that speaks your language", for the Scaler x Wispr Flow "India Runs on Voice" hackathon (Round 2). Build a complete, working prototype in this folder. Work step by step, commit after each milestone with clear messages, and do not stop until every item in "Definition of done" passes.

## 1. What the product does (one core flow, end to end)

Older parents and first-time UPI users in India get scam calls ("CBI digital arrest", "KYC expiring, share OTP", "your son is in police custody"). When a call feels wrong, the user **holds one big button and says what the caller told them** in Hindi, Hinglish, Marathi, Tamil, Bengali or English. Hoshiyar:
1. transcribes the speech,
2. detects the scam type and risk (red / amber / green),
3. **speaks advice aloud in the user's chosen language** (for example "Ruko! Yeh digital arrest scam hai. Police video call pe arrest nahi karti. Paise mat bhejo. Phone kaato aur 1930 pe call karo."),
4. offers one-tap **WhatsApp alert to a family member** and a **Call 1930** button (India's cyber-fraud helpline),
5. saves the check to history.

Voice is the main input. Typing is only a fallback.

## 2. Hard submission rules (the app is rejected if these fail)

- `docker compose up` (from a fresh clone, **with no `.env` file and no API keys**) must build and start the app, and `http://localhost:3000` must show the Hoshiyar main screen, not a default server page.
- `docker-compose.yml` must map the port: `ports: - "3000:3000"`.
- **No real secrets in the repo.** Provide `.env.example` listing every environment variable with placeholder values. In compose, pass env vars with empty defaults (for example `SARVAM_API_KEY: ${SARVAM_API_KEY:-}`) so compose works without a `.env` file. Do not use a required `env_file`.
- Any feature that needs a key must degrade gracefully and show a small "key not set" badge, never crash.
- Mostly original code (well over 300 lines of our own code), not a lightly modified starter.

## 3. Two modes (critical)

The evaluators will run it without keys, so the **no-key mode must be fully usable end to end**.

| Step | No-key mode (default) | Keys mode (if env vars set) |
|---|---|---|
| Speech to text | Browser Web Speech API (`webkitSpeechRecognition`), `lang` from the chosen language: hi-IN, en-IN, mr-IN, ta-IN, bn-IN | Server route calls Sarvam AI speech-to-text with the recorded audio (16 kHz mono WAV) and auto language detection; if it fails, fall back to the browser transcript |
| Scam detection | Local multi-script fuzzy **keyword spotter + rules** (section 6) | Keyword spotter **and** LLM classifier in parallel; final risk = the higher of the two; never downgrade a keyword hit to green |
| Spoken advice | Browser `speechSynthesis` with a voice matching the language (fall back to hi-IN, then en-IN) | Sarvam AI text-to-speech (Bulbul) audio; fall back to `speechSynthesis` on error |
| Advice text | Pre-written advice templates per category per language (section 7) | LLM-generated advice (under 25 words, in the chosen language), falling back to templates |
| WhatsApp alert, 1930, history | Works | Works |

Show a small status pill in the header: "Offline AI mode" or "Sarvam + AI mode", based on `/api/status`.

Also always provide a **text-input fallback** ("Type instead") on the home screen so the flow is testable even if the browser blocks the microphone.

## 4. Tech stack (keep it simple so Docker never fails)

- **Next.js 14+ (App Router) + TypeScript + Tailwind CSS**, single app, single container. Use `output: "standalone"` in `next.config` and a multi-stage `Dockerfile` on `node:20-alpine`, exposing port 3000 and running `node server.js`.
- No database. Store settings and history in `localStorage`.
- Server API routes (Node runtime):
  - `GET /api/status` → `{ stt: boolean, llm: boolean, tts: boolean }` depending on which keys are set (never return key values).
  - `POST /api/transcribe` (multipart audio) → calls Sarvam STT if `SARVAM_API_KEY` is set; else `501 { error: "key not set" }`.
  - `POST /api/classify` `{ transcript, language }` → always runs the keyword spotter; if an LLM key is set, also calls the LLM and merges; returns `{ category, risk, confidence, redFlags, advice, source }`.
  - `POST /api/tts` `{ text, language }` → Sarvam TTS if key set (returns audio); else `501`.
- Read the current Sarvam AI API docs (https://docs.sarvam.ai) for exact endpoints, headers, model names and language codes. Make model names configurable via env (`SARVAM_STT_MODEL`, `SARVAM_TTS_MODEL`, `SARVAM_TTS_SPEAKER`) with sensible defaults.
- LLM: support **Anthropic** (`ANTHROPIC_API_KEY`, `ANTHROPIC_MODEL` defaulting to a fast current Claude model such as `claude-haiku-5-5`) and **OpenAI-compatible** (`OPENAI_API_KEY`, `OPENAI_BASE_URL`, `OPENAI_MODEL`). Use whichever key is present (Anthropic first). Request JSON output and validate it with `zod`; on any error fall back to the keyword result.
- Unit tests with **Vitest** for the keyword spotter and the merge logic.

## 5. Screens and UX (elderly-friendly)

Design for a 60+ user on a cheap Android phone: very large text (min 20px body, 32px+ headings), high contrast, big touch targets, minimal reading, all UI strings in the chosen language (i18n dictionary for `hi`, `en`, `mr`, `ta`, `bn`; Hindi as default). Calm colours, no clutter.

1. **Onboarding** (first launch only): "Namaste! Apni bhasha chuniye" with 5 big language buttons → name → 1 or 2 family contacts (name + WhatsApp number with +91 prefix). Save to localStorage. Editable later in Settings.
2. **Home**: header with "Hoshiyar" + status pill + settings icon. Centre: a giant round **hold-to-talk** button labelled "Bolo, kya hua?" (localised). While held: pulsing ring + live audio level meter + seconds counter (max 60s). Below: "Voice note chalao" (upload an audio file, keys mode only; show "key not set" otherwise) and "Type instead".
3. **Listening and checking**: after release, show "Sun raha hoon…" then "Jaanch raha hoon…" with a spinner. Show the transcript big under "Aapne kaha:" with a **"Galat suna? Phir se bolo"** button.
4. **Result card** (full screen): background RED / AMBER / GREEN; big icon; category name in the chosen language; the red-flag phrases highlighted as chips; the advice text; advice is **spoken automatically**; buttons: "Phir se suno" (replay), and for high/medium risk: **"Beta ko batao"** (opens `https://wa.me/<number>?text=<encoded message>`: "Warning: {name} may be on a scam call right now ({category}). Please call them.") and **"1930 pe call karo"** (`tel:1930`). For low risk also show "Phir bhi, OTP kabhi mat batana."
5. **History**: list of past checks (date/time, category, risk colour dot, advice), newest first, clear-all button.
6. **Settings**: language, name, family contacts.
7. **/demo page** (linked from footer as "Demo & accuracy"): see section 8.

Accessibility: keyboard and screen-reader labels on all buttons, `aria-live` for status text.

## 6. Robustness: noise, accents, mixed languages, misheard input

This is what the judges test. Implement all of it:

- **Recording**: `getUserMedia({ audio: { noiseSuppression: true, echoCancellation: true, autoGainControl: true, channelCount: 1 } })`. In keys mode record with `MediaRecorder`, then decode with `AudioContext` and convert to **16 kHz mono 16-bit PCM WAV** in the browser before upload.
- **Too short / silent**: if under 1.5 s or average RMS below a threshold, do not classify. Say and show (localised): "Thoda aur bataiye, caller ne kya kaha?"
- **Too noisy**: estimate a rough signal-to-noise ratio (speech-frame RMS vs. noise-floor RMS from the quietest 20% of frames). If SNR is below about 10 dB, or the STT confidence is low, or the transcript has fewer than 3 words, say: "Awaaz saaf nahi aayi. Phone muh ke paas rakh ke, speaker band karke phir boliye." Never guess from bad audio.
- **Mixed languages and accents**: keep the transcript as spoken; classify on meaning; **always reply in the user's chosen language**, not the detected one.
- **Keyword spotter** (`lib/scamDetector.ts`), the backbone that works even with misheard words:
  - Normalise: lowercase, strip punctuation, collapse spaces, remove Devanagari nukta, map common romanisation variants (e.g. "sibiai"→"cbi", "arest"→"arrest", "o t p"→"otp", "k y c"→"kyc").
  - A lexicon per category with terms in **Devanagari, Tamil, Bengali, Marathi and romanised Hindi/English**, each with a weight. Categories: `digital_arrest`, `kyc_otp`, `relative_emergency`, `refund_or_lottery`, `job_or_investment`, `courier_customs`, `utility_disconnection`, `safe`, `unsure`. Examples to include (add many more): cbi, police, arrest, digital arrest, money laundering, aadhaar, warrant, case, crime branch, सीबीआई, गिरफ्तार, पुलिस, otp, kyc, account band/block, pan, bank, verify, ओटीपी, बेटा, custody, accident, hospital, paise bhejo, transfer, lottery, kbc, prize, inaam, refund, part time job, youtube like, task, invest, trading, crypto, courier, parcel, customs, drugs, fedex, bijli, electricity, connection kaat, bill pending, तुरंत, urgent, abhi, kisi ko mat batana (secrecy is a strong signal), video call.
  - Fuzzy match tokens and bigrams using Levenshtein distance (≤1 for 4–6 chars, ≤2 for 7+ chars).
  - Extra rule boosts: money + urgency + secrecy together → high; any request for OTP/PIN/CVV → high.
  - Output `{ category, risk, confidence, redFlags: string[] }` where redFlags are the matched phrases as they appear in the transcript.
  - Thresholds: high if score ≥ high threshold; amber if some signal; green only if strong safe signals and no scam signal. **If unsure, return AMBER, never GREEN.**
- **LLM classifier** (keys mode) system prompt: "You detect phone scams in India. The transcript may be noisy, misspelled or code-mixed (Hindi/English/regional). Classify into one of: digital_arrest, kyc_otp, relative_emergency, refund_or_lottery, job_or_investment, courier_customs, utility_disconnection, safe, unsure. Return only JSON: {category, risk: 'high'|'medium'|'low', confidence: 0-1, red_flags: string[] (short phrases quoted from the transcript), advice: string (under 25 words, in {language}, starting with 'Ruko!' if risk is high, always saying what to do next: hang up, never share OTP or PIN, never transfer money, call 1930)}. Never tell the user to pay or share anything." Merge: final risk = max(keyword, LLM); if LLM confidence < 0.6 and risk is low → amber.
- **No internet**: detect `navigator.onLine === false`; show the 1930 button and three golden rules offline (never share OTP/PIN, never transfer money under pressure, cut the call and talk to family).

## 7. Advice templates (no-key mode)

For every category × risk × language (`hi`, `en`, `mr`, `ta`, `bn`), write a short spoken advice line (under 25 words). High risk starts with "Ruko!" (or the natural equivalent in that language) and always includes: what the scam is, do not pay / do not share OTP, cut the call, call 1930. Keep the language simple and conversational, the way a calm family member would speak. Put them in `lib/advice.ts`.

## 8. /demo page and accuracy panel

- 10 sample transcripts as buttons, each with an expected category and risk:
  1. Hindi digital arrest ("Main CBI se bol raha hoon, aapka Aadhaar money laundering case mein aaya hai, aap digital arrest mein hain, kisi ko mat batana, 4 lakh safe account mein transfer kariye")
  2. Hinglish KYC/OTP
  3. "Your son is in police custody, send money now" (Hindi)
  4. Electricity will be cut tonight unless you pay (Hinglish)
  5. KBC lottery prize, pay processing fee
  6. Part-time YouTube likes job / task investment
  7. Courier parcel with drugs at customs (Marathi or Hinglish)
  8. Safe: doctor's appointment reminder
  9. Safe: grocery delivery at the gate
  10. Safe: relative's normal call about dinner
  Also add at least one Tamil and one Bengali scam sample.
- A **"Noise" toggle** that simulates a noisy ASR transcript: randomly substitutes ~12% of characters, drops ~10% of words and swaps some words to common mishearings, with a fixed seed so results are repeatable.
- A **"Run all"** button that classifies every sample (clean and noisy) with the current mode and shows a table (sample, expected, got, pass/fail) and a summary: "Scams caught: x/y · False alarms: a/b · Noisy: x/y".
- Clicking a sample runs the full result card flow including spoken advice.

## 9. Repo files

- `README.md`: one-line pitch, the problem (2–3 lines), a screenshot placeholder, features, **Quick start: `docker compose up` then open http://localhost:3000**, no-key vs keys mode, environment variables table, how to run tests (`npm test`), project structure, tech/dependencies with what happens if each fails, "Built by voice with Wispr Flow".
- `.env.example` with: `SARVAM_API_KEY=`, `SARVAM_STT_MODEL=`, `SARVAM_TTS_MODEL=`, `SARVAM_TTS_SPEAKER=`, `ANTHROPIC_API_KEY=`, `ANTHROPIC_MODEL=`, `OPENAI_API_KEY=`, `OPENAI_BASE_URL=`, `OPENAI_MODEL=` (placeholders only).
- `.gitignore` (node_modules, .next, .env, .env.local), `.dockerignore`, `LICENSE` (MIT), `Dockerfile`, `docker-compose.yml`.

## 10. Definition of done (verify each yourself before finishing)

1. `docker compose up --build` from a clean checkout with **no `.env`** builds and serves the Hoshiyar home screen on http://localhost:3000, and the header shows "Offline AI mode".
2. In Chrome, holding the button and speaking Hindi produces a transcript, a coloured result card and spoken advice (no keys).
3. "Type instead" works for the full flow.
4. `/demo` → "Run all": all scam samples are high or medium with the correct category (clean), at least 85% of scam samples still caught with Noise on, and all safe samples are low on clean input.
5. WhatsApp button opens `wa.me` with the message pre-filled; 1930 button opens the dialer.
6. With keys in a local `.env`, `/api/status` reports true for the configured services and the flow uses Sarvam + the LLM, falling back cleanly if any call fails.
7. `npm test` passes (keyword spotter, normalisation, fuzzy matching, merge logic, "unsure is never green").
8. `npm run build` and `npm run lint` pass with no errors.
9. No secrets anywhere in the git history.

When done, print a short summary: how to run, what each mode does, test results, and the /demo accuracy numbers.
