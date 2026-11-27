import { afterEach, describe, expect, it, vi } from "vitest";
import { loadConfig } from "@/server/config";
import { parseLlmReply } from "@/server/providers/llmPrompt";
import { buildProviders } from "@/server/providers/registry";
import { createSarvamStt, createSarvamTts } from "@/server/providers/sarvam";
import { createAnthropicClassifier } from "@/server/providers/anthropic";

afterEach(() => vi.restoreAllMocks());

describe("config", () => {
  it("treats blank values as unset and applies defaults", () => {
    const c = loadConfig({ SARVAM_API_KEY: "", ANTHROPIC_API_KEY: "  ", RATE_LIMIT_PER_MIN: "" });
    expect(c.sarvam.apiKey).toBeUndefined();
    expect(c.anthropic.apiKey).toBeUndefined();
    expect(c.rateLimitPerMin).toBe(60);
    expect(c.sarvam.ttsSpeaker).toBe("shubh");
    expect(c.allowedOrigins).toEqual(["*"]);
  });

  it("falls back to defaults for bad numbers instead of throwing", () => {
    expect(loadConfig({ RATE_LIMIT_PER_MIN: "abc" }).rateLimitPerMin).toBe(60);
  });
});

describe("registry", () => {
  it("returns null providers when no key is set", () => {
    expect(buildProviders(loadConfig({}))).toEqual({ stt: null, tts: null, classifier: null });
  });

  it("prefers Anthropic over OpenAI when both keys are set", () => {
    const p = buildProviders(loadConfig({ ANTHROPIC_API_KEY: "a", OPENAI_API_KEY: "o" }));
    expect(p.classifier?.name).toBe("anthropic");
  });

  it("uses OpenAI when only its key is set", () => {
    expect(buildProviders(loadConfig({ OPENAI_API_KEY: "o" })).classifier?.name).toBe("openai");
  });
});

describe("parseLlmReply", () => {
  it("accepts JSON wrapped in prose and clamps confidence", () => {
    const r = parseLlmReply('Sure! {"category":"kyc_otp","risk":"high","confidence":1.4,"red_flags":["otp"],"advice":"Stop!"} done');
    expect(r.ok && r.value.confidence).toBe(1);
    expect(r.ok && r.value.category).toBe("kyc_otp");
  });

  it.each(["no json here", '{"category":"nonsense","risk":"high","confidence":0.5}', "{broken"])("rejects %j", (reply) => {
    expect(parseLlmReply(reply).ok).toBe(false);
  });
});

describe("Sarvam adapters", () => {
  const settings = { apiKey: "k", sttModel: "saaras:v4", ttsModel: "bulbul:v3", ttsSpeaker: "shubh" };

  it("sends STT audio with the documented header and returns the transcript", async () => {
    const fetchMock = vi.spyOn(globalThis, "fetch").mockResolvedValue(Response.json({ transcript: " namaste ", language_code: "hi-IN" }));
    const r = await createSarvamStt(settings).transcribe(new Blob([new Uint8Array(10)]), "auto");
    expect(r.ok && r.value.text).toBe("namaste");
    const [url, init] = fetchMock.mock.calls[0] ?? [];
    expect(url).toBe("https://api.sarvam.ai/speech-to-text");
    expect((init?.headers as Record<string, string>)["api-subscription-key"]).toBe("k");
    expect((init?.body as FormData).get("language_code")).toBe("unknown");
  });

  it("returns a typed failure, not an exception, when STT errors", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(new Response("nope", { status: 403 }));
    const r = await createSarvamStt(settings).transcribe(new Blob([new Uint8Array(10)]), "hi");
    expect(r.ok).toBe(false);
  });

  it("decodes the base64 audio from TTS", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(Response.json({ audios: [Buffer.from([9, 8, 7]).toString("base64")] }));
    const r = await createSarvamTts(settings).synthesize("hello", "hi");
    expect(r.ok && Array.from(r.value.bytes)).toEqual([9, 8, 7]);
  });

  it("retries once on a 5xx and then gives up with a typed error", async () => {
    const fetchMock = vi.spyOn(globalThis, "fetch").mockResolvedValue(new Response("boom", { status: 503 }));
    const r = await createSarvamTts(settings).synthesize("hello", "en");
    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(r.ok).toBe(false);
  });
});

describe("Anthropic adapter", () => {
  it("parses a valid reply and sends the transcript only inside tags", async () => {
    const fetchMock = vi.spyOn(globalThis, "fetch").mockResolvedValue(
      Response.json({ content: [{ type: "text", text: '{"category":"digital_arrest","risk":"high","confidence":0.9,"red_flags":["cbi"],"advice":"Ruko!"}' }] }),
    );
    const r = await createAnthropicClassifier({ apiKey: "k", model: "claude-haiku-5-5" }).classify("CBI bol raha hoon", "hi");
    expect(r.ok && r.value.risk).toBe("high");
    const body = JSON.parse(String(fetchMock.mock.calls[0]?.[1]?.body)) as { messages: Array<{ content: string }>; system: string };
    expect(body.messages[0]?.content).toBe("<transcript>CBI bol raha hoon</transcript>");
    expect(body.system).toContain("Never tell the user to pay");
  });
});

describe("timeouts", () => {
  it("does not retry after a timeout, so the user is not kept waiting twice", async () => {
    const fetchMock = vi.spyOn(globalThis, "fetch").mockRejectedValue(Object.assign(new Error("slow"), { name: "TimeoutError" }));
    const r = await createAnthropicClassifier({ apiKey: "k", model: "m" }).classify("hello there friend", "en");
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(!r.ok && r.error.code).toBe("TIMEOUT");
  });

  it("retries once on a network error", async () => {
    const fetchMock = vi.spyOn(globalThis, "fetch").mockRejectedValue(new TypeError("fetch failed"));
    const r = await createAnthropicClassifier({ apiKey: "k", model: "m" }).classify("hello there friend", "en");
    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(!r.ok && r.error.code).toBe("UPSTREAM_FAILED");
  });
});
