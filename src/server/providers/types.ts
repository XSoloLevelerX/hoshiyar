import type { DetectionResult, Language } from "@/core";

export type ProviderError = {
  code: "KEY_NOT_SET" | "UPSTREAM_FAILED" | "TIMEOUT" | "BAD_RESPONSE";
  message: string;
};

/** Expected failures are values, not exceptions. */
export type ProviderResult<T> = { ok: true; value: T } | { ok: false; error: ProviderError };

export interface Transcription {
  text: string;
  /** BCP-47 code the provider detected, e.g. "hi-IN". */
  languageCode?: string | undefined;
  /** 0..1 when the provider reports one. */
  confidence?: number | undefined;
}

export interface SpeechToText {
  readonly name: string;
  transcribe(audio: Blob, language: Language | "auto"): Promise<ProviderResult<Transcription>>;
}

export interface LlmClassification extends DetectionResult {
  advice?: string | undefined;
}

export interface Classifier {
  readonly name: string;
  classify(transcript: string, language: Language): Promise<ProviderResult<LlmClassification>>;
}

export interface SynthesizedAudio {
  bytes: Uint8Array;
  mime: string;
}

export interface TextToSpeech {
  readonly name: string;
  synthesize(text: string, language: Language): Promise<ProviderResult<SynthesizedAudio>>;
}
