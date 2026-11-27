import "server-only";
import { getConfig, type AppConfig } from "../config";
import { createAnthropicClassifier } from "./anthropic";
import { createOpenAiClassifier } from "./openai";
import { createSarvamStt, createSarvamTts } from "./sarvam";
import type { Classifier, SpeechToText, TextToSpeech } from "./types";

export interface Providers {
  stt: SpeechToText | null;
  classifier: Classifier | null;
  tts: TextToSpeech | null;
}

/** Build adapters from config. A missing key yields `null`, never an error. */
export function buildProviders(config: AppConfig): Providers {
  const { sarvam, anthropic, openai } = config;
  const sarvamSettings = sarvam.apiKey ? { ...sarvam, apiKey: sarvam.apiKey } : null;
  let classifier: Classifier | null = null;
  if (anthropic.apiKey) classifier = createAnthropicClassifier({ apiKey: anthropic.apiKey, model: anthropic.model });
  else if (openai.apiKey) classifier = createOpenAiClassifier({ apiKey: openai.apiKey, baseUrl: openai.baseUrl, model: openai.model });
  return {
    stt: sarvamSettings ? createSarvamStt(sarvamSettings) : null,
    tts: sarvamSettings ? createSarvamTts(sarvamSettings) : null,
    classifier,
  };
}

let override: Providers | undefined;

export function getProviders(): Providers {
  return override ?? buildProviders(getConfig());
}

/** Test hook: route tests inject mock providers here. Pass undefined to reset. */
export function setProvidersForTests(providers: Providers | undefined): void {
  override = providers;
}
