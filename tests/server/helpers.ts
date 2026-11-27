import { loadConfig, setConfigForTests } from "@/server/config";
import { resetRateLimiterForTests } from "@/server/http/middleware";
import { setProvidersForTests, type Providers } from "@/server/providers/registry";
import type { Classifier, SpeechToText, TextToSpeech } from "@/server/providers/types";

export function useEnv(env: Record<string, string> = {}, providers: Partial<Providers> = {}): void {
  setConfigForTests(loadConfig({ LOG_LEVEL: "error", ...env }));
  resetRateLimiterForTests();
  setProvidersForTests({ stt: null, classifier: null, tts: null, ...providers });
}

export function jsonRequest(url: string, body: unknown, headers: Record<string, string> = {}): Request {
  return new Request(`http://localhost${url}`, {
    method: "POST",
    headers: { "content-type": "application/json", ...headers },
    body: JSON.stringify(body),
  });
}

export function audioRequest(url: string, headers: Record<string, string> = {}): Request {
  const form = new FormData();
  form.append("audio", new Blob([new Uint8Array(2000)], { type: "audio/wav" }), "a.wav");
  return new Request(`http://localhost${url}`, { method: "POST", headers, body: form });
}

export const mockStt = (text: string): SpeechToText => ({
  name: "mock-stt",
  transcribe: async () => ({ ok: true, value: { text } }),
});

export const mockTts: TextToSpeech = {
  name: "mock-tts",
  synthesize: async () => ({ ok: true, value: { bytes: new Uint8Array([1, 2, 3]), mime: "audio/wav" } }),
};

export function mockClassifier(result: Awaited<ReturnType<Classifier["classify"]>>): Classifier {
  return { name: "mock-llm", classify: async () => result };
}
