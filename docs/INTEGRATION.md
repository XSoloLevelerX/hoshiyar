# Integrating Hoshiyar

Four surfaces. Live docs with examples: `/developers`. OpenAPI 3.1: `/api/v1/openapi.json`.

## 1. REST API v1
```bash
curl -X POST http://localhost:3000/api/v1/check -H "Content-Type: application/json" \
  -d '{"text":"Main CBI se bol raha hoon, aap digital arrest mein hain","language":"hi"}'
```
```js
const r = await fetch("/api/v1/check", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ text, language: "en" }) });
```
```python
requests.post("http://localhost:3000/api/v1/check", json={"text": "...", "language": "hi"}, timeout=15).json()
```
- Body: JSON `{ text (1..2000), language?: hi|en|mr|ta|bn|auto }` or multipart `audio` (wav/webm/ogg, ≤2 MB, ≤60 s). Audio without a Sarvam key returns `501 KEY_NOT_SET`.
- 200: `{ id, risk, category, confidence, redFlags, advice:{text,language}, actions:{helpline,reportUrl}, sources, mode, version, warnings? }`.
- Auth: set `HOSHIYAR_API_KEYS` (comma-separated) to require `Authorization: Bearer <key>`. **Empty = open** (demo mode).
- Limits: `RATE_LIMIT_PER_MIN` (default 60) per key or IP; headers `X-Request-Id`, `X-RateLimit-Remaining`. CORS: `ALLOWED_ORIGINS` (default `*`).
- `GET /api/v1/health` → `{ status, version, providers:{stt,llm,tts} }`.

## 2. Widget
`<script src="https://HOST/embed.js" data-language="hi" data-position="bottom-right" async></script>`
Listen with `window.addEventListener("hoshiyar:check", e => e.detail)` → `{ risk, category }`. The iframe posts `{ source:"hoshiyar", type:"check.completed", risk, category }`; never the transcript. Framing is restricted by `EMBED_ALLOWED_ORIGINS`.

## 3. Webhooks
Set `WEBHOOK_URL` + `WEBHOOK_SECRET`. High/medium checks POST `{ event, id, risk, category, language, createdAt }` with `X-Hoshiyar-Signature: sha256=<hex HMAC-SHA256(rawBody, secret)>` and `X-Hoshiyar-Timestamp`. 5 s timeout, fire-and-forget.
```python
expected = "sha256=" + hmac.new(secret.encode(), raw_body, hashlib.sha256).hexdigest()
ok = hmac.compare_digest(expected, header)
```

## 4. Core library
`src/core` exports `detectScam`, `mergeResults`, `getAdvice`, `simulateNoise` and types. Pure TS, depends only on zod.
