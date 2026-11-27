import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { POST } from "@/app/api/v1/check/route";
import { setConfigForTests } from "@/server/config";
import { setProvidersForTests } from "@/server/providers/registry";
import { CheckResponseSchema } from "@/server/schemas";
import { audioRequest, jsonRequest, mockClassifier, mockStt, useEnv } from "./helpers";

const SCAM = "Main CBI se bol raha hoon, aap digital arrest mein hain, kisi ko mat batana, paise transfer kariye";
const SAFE = "Reminder: doctor appointment tomorrow at the clinic, please bring your report";

afterEach(() => {
  setConfigForTests(undefined);
  setProvidersForTests(undefined);
});

describe("POST /api/v1/check (no keys)", () => {
  beforeEach(() => useEnv());

  it("returns 200 with a valid verdict for text input", async () => {
    const res = await POST(jsonRequest("/api/v1/check", { text: SCAM, language: "hi" }));
    expect(res.status).toBe(200);
    const body = CheckResponseSchema.parse(await res.json());
    expect(body.risk).toBe("high");
    expect(body.category).toBe("digital_arrest");
    expect(body.sources).toEqual(["keywords"]);
    expect(body.mode).toBe("offline");
    expect(body.actions.helpline).toBe("1930");
    expect(body.advice.language).toBe("hi");
    expect(res.headers.get("x-request-id")).toBeTruthy();
    expect(res.headers.get("x-ratelimit-remaining")).toBeTruthy();
  });

  it("replies in the chosen language, not the detected one", async () => {
    const res = await POST(jsonRequest("/api/v1/check", { text: SCAM, language: "ta" }));
    const body = CheckResponseSchema.parse(await res.json());
    expect(body.advice.language).toBe("ta");
    expect(body.advice.text).toMatch(/[஀-௿]/);
  });

  it("picks the language from the script when set to auto", async () => {
    const res = await POST(jsonRequest("/api/v1/check", { text: "আমি সিবিআই অফিসার, আপনি ডিজিটাল অ্যারেস্টে আছেন", language: "auto" }));
    expect(CheckResponseSchema.parse(await res.json()).advice.language).toBe("bn");
  });

  it("returns green only for a clearly safe call", async () => {
    const res = await POST(jsonRequest("/api/v1/check", { text: SAFE, language: "en" }));
    expect(CheckResponseSchema.parse(await res.json()).risk).toBe("low");
  });

  it.each([
    ["empty text", { text: "" }],
    ["missing text", {}],
    ["unknown language", { text: "hello there friend", language: "fr" }],
    ["text over 2000 characters", { text: "a".repeat(2001) }],
  ])("returns 400 for %s", async (_name, body) => {
    const res = await POST(jsonRequest("/api/v1/check", body));
    expect(res.status).toBe(400);
    const json = (await res.json()) as { error: { code: string; requestId: string } };
    expect(json.error.code).toBe("INVALID_INPUT");
    expect(json.error.requestId).toBeTruthy();
  });

  it("returns 501 KEY_NOT_SET for audio with no STT key", async () => {
    const res = await POST(audioRequest("/api/v1/check"));
    expect(res.status).toBe(501);
    expect(((await res.json()) as { error: { code: string } }).error.code).toBe("KEY_NOT_SET");
  });
});

describe("POST /api/v1/check (auth and rate limit)", () => {
  it("returns 401 when API keys are configured and the bearer is missing or wrong", async () => {
    useEnv({ HOSHIYAR_API_KEYS: "secret-one,secret-two" });
    expect((await POST(jsonRequest("/api/v1/check", { text: SCAM }))).status).toBe(401);
    expect((await POST(jsonRequest("/api/v1/check", { text: SCAM }, { authorization: "Bearer nope" }))).status).toBe(401);
  });

  it("accepts a configured key", async () => {
    useEnv({ HOSHIYAR_API_KEYS: "secret-one,secret-two" });
    const res = await POST(jsonRequest("/api/v1/check", { text: SCAM }, { authorization: "Bearer secret-two" }));
    expect(res.status).toBe(200);
  });

  it("is open when no API keys are configured", async () => {
    useEnv({ HOSHIYAR_API_KEYS: "" });
    expect((await POST(jsonRequest("/api/v1/check", { text: SCAM }))).status).toBe(200);
  });

  it("returns 429 once the per-minute limit is exceeded", async () => {
    useEnv({ RATE_LIMIT_PER_MIN: "2" });
    const call = () => POST(jsonRequest("/api/v1/check", { text: SCAM }));
    expect((await call()).status).toBe(200);
    expect((await call()).status).toBe(200);
    const limited = await call();
    expect(limited.status).toBe(429);
    expect(((await limited.json()) as { error: { code: string } }).error.code).toBe("RATE_LIMITED");
    expect(limited.headers.get("x-ratelimit-remaining")).toBe("0");
  });
});

describe("POST /api/v1/check (providers mocked)", () => {
  it("transcribes audio with the speech provider, then checks the transcript", async () => {
    useEnv({}, { stt: mockStt(SCAM) });
    const res = await POST(audioRequest("/api/v1/check"));
    expect(res.status).toBe(200);
    expect(CheckResponseSchema.parse(await res.json()).category).toBe("digital_arrest");
  });

  it("never lets the LLM downgrade a keyword hit to green", async () => {
    useEnv({}, { classifier: mockClassifier({ ok: true, value: { category: "safe", risk: "low", confidence: 0.99, redFlags: [], advice: "All fine." } }) });
    const body = CheckResponseSchema.parse(await (await POST(jsonRequest("/api/v1/check", { text: SCAM, language: "en" }))).json());
    expect(body.risk).toBe("high");
    expect(body.sources).toEqual(["keywords", "llm"]);
    expect(body.advice.text).not.toBe("All fine.");
  });

  it("raises the risk when the LLM sees more than the keywords", async () => {
    useEnv({}, { classifier: mockClassifier({ ok: true, value: { category: "relative_emergency", risk: "high", confidence: 0.9, redFlags: ["send money"], advice: "Stop! Call your family. Hang up. Call 1930." } }) });
    const body = CheckResponseSchema.parse(await (await POST(jsonRequest("/api/v1/check", { text: "bhaiya please send some money to this number i am in trouble", language: "en" }))).json());
    expect(body.risk).toBe("high");
    expect(body.mode).toBe("ai");
    expect(body.advice.text).toBe("Stop! Call your family. Hang up. Call 1930.");
  });

  it("falls back to keywords and says so when the LLM fails, and never goes green", async () => {
    useEnv({}, { classifier: mockClassifier({ ok: false, error: { code: "TIMEOUT", message: "slow" } }) });
    const body = CheckResponseSchema.parse(await (await POST(jsonRequest("/api/v1/check", { text: SAFE, language: "en" }))).json());
    expect(body.risk).toBe("medium");
    expect(body.warnings).toContain("llm_failed");
    expect(body.sources).toEqual(["keywords"]);
  });
});
