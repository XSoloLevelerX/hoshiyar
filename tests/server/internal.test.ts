import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { POST as classify } from "@/app/api/classify/route";
import { GET as status } from "@/app/api/status/route";
import { POST as transcribe } from "@/app/api/transcribe/route";
import { POST as tts } from "@/app/api/tts/route";
import { GET as health } from "@/app/api/v1/health/route";
import { GET as openapi } from "@/app/api/v1/openapi.json/route";
import { setConfigForTests } from "@/server/config";
import { setProvidersForTests } from "@/server/providers/registry";
import { CheckResponseSchema, HealthResponseSchema } from "@/server/schemas";
import { audioRequest, jsonRequest, mockStt, mockTts, useEnv } from "./helpers";

afterEach(() => {
  setConfigForTests(undefined);
  setProvidersForTests(undefined);
});

describe("internal routes without keys", () => {
  beforeEach(() => useEnv());

  it("/api/status reports all services as not set", async () => {
    expect(await (await status()).json()).toEqual({ stt: false, llm: false, tts: false });
  });

  it("/api/transcribe returns 501 KEY_NOT_SET", async () => {
    const res = await transcribe(audioRequest("/api/transcribe"));
    expect(res.status).toBe(501);
  });

  it("/api/tts returns 501 KEY_NOT_SET", async () => {
    const res = await tts(jsonRequest("/api/tts", { text: "hello", language: "en" }));
    expect(res.status).toBe(501);
  });

  it("/api/classify runs the keyword spotter and returns advice as a string", async () => {
    const res = await classify(jsonRequest("/api/classify", { transcript: "abhi apna OTP bataiye", language: "hi" }));
    const body = (await res.json()) as { risk: string; advice: string; source: string };
    expect(body.risk).toBe("high");
    expect(typeof body.advice).toBe("string");
    expect(body.source).toBe("keywords");
  });

  it("/api/classify marks low-quality input as at least amber", async () => {
    const res = await classify(jsonRequest("/api/classify", { transcript: "doctor appointment reminder at the clinic tomorrow", language: "en", lowQuality: true }));
    expect(((await res.json()) as { risk: string }).risk).toBe("medium");
  });

  it("/api/classify rejects an invalid body", async () => {
    expect((await classify(jsonRequest("/api/classify", { transcript: "" }))).status).toBe(400);
  });
});

describe("internal routes with keys", () => {
  it("/api/status reports configured services as booleans, never key values", async () => {
    useEnv({ SARVAM_API_KEY: "sk-secret" }, { stt: mockStt("x"), tts: mockTts });
    const body = (await (await status()).json()) as Record<string, boolean>;
    expect(body).toEqual({ stt: true, llm: false, tts: true });
    expect(JSON.stringify(body)).not.toContain("sk-secret");
  });

  it("/api/transcribe returns the transcript", async () => {
    useEnv({}, { stt: mockStt("namaste ji") });
    const body = (await (await transcribe(audioRequest("/api/transcribe"))).json()) as { transcript: string };
    expect(body.transcript).toBe("namaste ji");
  });

  it("/api/tts returns audio bytes", async () => {
    useEnv({}, { tts: mockTts });
    const res = await tts(jsonRequest("/api/tts", { text: "hello", language: "en" }));
    expect(res.status).toBe(200);
    expect(res.headers.get("content-type")).toBe("audio/wav");
    expect(new Uint8Array(await res.arrayBuffer())).toEqual(new Uint8Array([1, 2, 3]));
  });
});

describe("/api/v1/health and /api/v1/openapi.json", () => {
  beforeEach(() => useEnv());

  it("health returns ok with provider booleans", async () => {
    const res = await health(new Request("http://localhost/api/v1/health"));
    const body = HealthResponseSchema.parse(await res.json());
    expect(body.providers).toEqual({ stt: false, llm: false, tts: false });
  });

  it("serves an OpenAPI 3.1 document that describes /api/v1/check", async () => {
    const doc = (await (await openapi(new Request("http://localhost/api/v1/openapi.json"))).json()) as {
      openapi: string;
      paths: Record<string, unknown>;
      components: { schemas: Record<string, unknown> };
    };
    expect(doc.openapi).toBe("3.1.0");
    expect(Object.keys(doc.paths)).toEqual(expect.arrayContaining(["/api/v1/check", "/api/v1/health"]));
    expect(Object.keys(doc.components.schemas)).toEqual(expect.arrayContaining(["CheckRequest", "CheckResponse", "ErrorResponse"]));
  });

  it("documented example response validates against the response schema", () => {
    const example = {
      id: "7b0f6c7e-6a1e-4d57-9a3f-0f3c1d2b9a10",
      risk: "high",
      category: "digital_arrest",
      confidence: 0.93,
      redFlags: ["CBI", "digital arrest"],
      advice: { text: "Stop! This is a digital arrest scam. Hang up and call 1930.", language: "en" },
      actions: { helpline: "1930", reportUrl: "https://cybercrime.gov.in" },
      sources: ["keywords"],
      mode: "offline",
      version: "1",
    };
    expect(CheckResponseSchema.safeParse(example).success).toBe(true);
  });
});
