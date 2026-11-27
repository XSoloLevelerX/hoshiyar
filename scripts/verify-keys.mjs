#!/usr/bin/env node
// Checks every key in .env with one tiny real request each, so you know keys mode works
// before you deploy. Prints only ok/failed and HTTP status codes, never the keys.
// Usage: npm run verify:keys
import { existsSync } from "node:fs";

if (existsSync(".env") && typeof process.loadEnvFile === "function") process.loadEnvFile(".env");
const env = (k) => (process.env[k] ?? "").trim();
const TIMEOUT = 15000;
const results = [];

async function check(name, run) {
  try {
    const detail = await run();
    results.push([name, "ok", detail]);
  } catch (err) {
    results.push([name, "FAILED", err instanceof Error ? err.message : String(err)]);
  }
}

async function call(url, init) {
  const res = await fetch(url, { ...init, signal: AbortSignal.timeout(TIMEOUT) });
  if (!res.ok) throw new Error(`HTTP ${res.status}: ${(await res.text()).slice(0, 160)}`);
  return res;
}

const sarvam = env("SARVAM_API_KEY");
if (sarvam) {
  let wav;
  await check("Sarvam text-to-speech", async () => {
    const res = await call("https://api.sarvam.ai/text-to-speech", {
      method: "POST",
      headers: { "api-subscription-key": sarvam, "content-type": "application/json" },
      body: JSON.stringify({ text: "नमस्ते, मैं होशियार हूं।", language_code: "hi-IN", model: env("SARVAM_TTS_MODEL") || "bulbul:v3", speaker: env("SARVAM_TTS_SPEAKER") || "shubh" }),
    });
    const body = await res.json();
    if (!body.audios?.[0]) throw new Error("no audio in response");
    wav = Buffer.from(body.audios[0], "base64");
    return `${wav.length} bytes of audio`;
  });
  await check("Sarvam speech-to-text", async () => {
    if (!wav) throw new Error("skipped: needs the TTS audio as a test clip");
    const form = new FormData();
    form.append("file", new Blob([wav], { type: "audio/wav" }), "test.wav");
    form.append("model", env("SARVAM_STT_MODEL") || "saaras:v4");
    form.append("language_code", "unknown");
    const body = await (await call("https://api.sarvam.ai/speech-to-text", { method: "POST", headers: { "api-subscription-key": sarvam }, body: form })).json();
    return `heard: "${body.transcript}"`;
  });
} else results.push(["Sarvam", "not set", "browser speech is used"]);

const prompt = 'Reply with only this JSON: {"category":"kyc_otp","risk":"high","confidence":0.9,"red_flags":["otp"],"advice":"Stop!"}';
if (env("ANTHROPIC_API_KEY")) {
  await check("Anthropic classifier", async () => {
    const body = await (await call("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: { "x-api-key": env("ANTHROPIC_API_KEY"), "anthropic-version": "2023-06-01", "content-type": "application/json" },
      body: JSON.stringify({ model: env("ANTHROPIC_MODEL") || "claude-haiku-5-5", max_tokens: 100, messages: [{ role: "user", content: prompt }] }),
    })).json();
    return `model replied: ${JSON.stringify(body.content?.[0]?.text ?? "").slice(0, 80)}`;
  });
} else if (env("OPENAI_API_KEY")) {
  await check("OpenAI-compatible classifier", async () => {
    const base = (env("OPENAI_BASE_URL") || "https://api.openai.com/v1").replace(/\/+$/, "");
    const body = await (await call(`${base}/chat/completions`, {
      method: "POST",
      headers: { authorization: `Bearer ${env("OPENAI_API_KEY")}`, "content-type": "application/json" },
      body: JSON.stringify({ model: env("OPENAI_MODEL") || "gpt-4o-mini", max_tokens: 100, messages: [{ role: "user", content: prompt }] }),
    })).json();
    return `model replied: ${JSON.stringify(body.choices?.[0]?.message?.content ?? "").slice(0, 80)}`;
  });
} else results.push(["LLM", "not set", "keyword engine only"]);

for (const [name, status, detail] of results) console.log(`${status === "ok" ? "✔" : status === "not set" ? "·" : "✘"} ${name.padEnd(30)} ${status.padEnd(8)} ${detail}`);
process.exit(results.some(([, s]) => s === "FAILED") ? 1 : 0);
