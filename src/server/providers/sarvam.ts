import "server-only";
import { z } from "zod";
import { LANGUAGE_BCP47, type Language } from "@/core";
import { MAX_TTS_CHARS } from "../config";
import { fetchWithRetry } from "./http";
import type { ProviderResult, SpeechToText, SynthesizedAudio, TextToSpeech, Transcription } from "./types";

const BASE_URL = "https://api.sarvam.ai";

export interface SarvamSettings {
  apiKey: string;
  sttModel: string;
  ttsModel: string;
  ttsSpeaker: string;
}

const SttResponse = z.object({
  transcript: z.string(),
  language_code: z.string().nullish(),
  language_probability: z.number().nullish(),
});

const TtsResponse = z.object({ audios: z.array(z.string()).min(1) });

/** Sarvam speech-to-text. Sends the recorded audio; language "auto" lets Sarvam detect it. */
export function createSarvamStt(settings: SarvamSettings): SpeechToText {
  return {
    name: "sarvam-stt",
    async transcribe(audio, language): Promise<ProviderResult<Transcription>> {
      const response = await fetchWithRetry(`${BASE_URL}/speech-to-text`, () => {
        const form = new FormData();
        form.append("file", audio, "speech.wav");
        form.append("model", settings.sttModel);
        form.append("mode", "transcribe");
        form.append("language_code", language === "auto" ? "unknown" : LANGUAGE_BCP47[language]);
        return { method: "POST", headers: { "api-subscription-key": settings.apiKey }, body: form };
      });
      if (!response.ok) return response;
      if (!response.value.ok) {
        return { ok: false, error: { code: "UPSTREAM_FAILED", message: `Speech service returned ${response.value.status}.` } };
      }
      const parsed = SttResponse.safeParse(await response.value.json().catch(() => null));
      if (!parsed.success) return { ok: false, error: { code: "BAD_RESPONSE", message: "Unexpected speech response." } };
      return {
        ok: true,
        value: {
          text: parsed.data.transcript.trim(),
          languageCode: parsed.data.language_code ?? undefined,
          confidence: parsed.data.language_probability ?? undefined,
        },
      };
    },
  };
}

/** Sarvam text-to-speech (Bulbul). Returns WAV bytes. */
export function createSarvamTts(settings: SarvamSettings): TextToSpeech {
  return {
    name: "sarvam-tts",
    async synthesize(text, language: Language): Promise<ProviderResult<SynthesizedAudio>> {
      const response = await fetchWithRetry(`${BASE_URL}/text-to-speech`, () => ({
        method: "POST",
        headers: { "api-subscription-key": settings.apiKey, "Content-Type": "application/json" },
        body: JSON.stringify({
          text: text.slice(0, MAX_TTS_CHARS),
          language_code: LANGUAGE_BCP47[language],
          speaker: settings.ttsSpeaker,
          model: settings.ttsModel,
        }),
      }));
      if (!response.ok) return response;
      if (!response.value.ok) {
        return { ok: false, error: { code: "UPSTREAM_FAILED", message: `Voice service returned ${response.value.status}.` } };
      }
      const parsed = TtsResponse.safeParse(await response.value.json().catch(() => null));
      const first = parsed.success ? parsed.data.audios[0] : undefined;
      if (!first) return { ok: false, error: { code: "BAD_RESPONSE", message: "Unexpected voice response." } };
      return { ok: true, value: { bytes: new Uint8Array(Buffer.from(first, "base64")), mime: "audio/wav" } };
    },
  };
}
