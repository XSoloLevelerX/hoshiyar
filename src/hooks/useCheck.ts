"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { z } from "zod";
import { MAX_DURATION_MS, MIN_STT_CONFIDENCE, MIN_WORDS, countWords, type Language } from "@/core";
import { MAX_NOTE_FILE_BYTES, judgeAudio, looksLikeAudio, wavDurationSeconds } from "@/lib/audioQuality";
import { classifyTranscript, type ClientResult } from "@/lib/classifyClient";
import { toWav16kMono } from "@/lib/wav";
import { isAndroid, useSpeechRecognition } from "./useSpeechRecognition";
import { useRecorder } from "./useRecorder";
import type { ServiceStatus } from "./useStatus";

export type Problem = "tooShort" | "tooNoisy" | "micDenied" | "unsupported" | "audioTooLong" | "audioInvalid" | "error";

export type Phase =
  | { kind: "idle" }
  | { kind: "recording" }
  | { kind: "working"; stage: "listening" | "checking"; transcript: string }
  | { kind: "result"; transcript: string; result: ClientResult }
  | { kind: "problem"; problem: Problem; transcript: string };

const TranscribeSchema = z.object({ transcript: z.string() });
const MAX_UPLOAD_BYTES = 2 * 1024 * 1024;
/** Brief pause so "Listening…" is readable before the verdict replaces it. */
const MIN_STAGE_MS = 450;

interface Options {
  language: Language;
  status: ServiceStatus;
  /** Called once per finished check, to save it to history. */
  onChecked?: (result: ClientResult, transcript: string) => void;
}

/**
 * The whole check flow: hold-to-talk capture, transcript, quality gates, classification.
 * Audio quality and transcript confidence can only make the outcome stricter, never greener.
 */
export function useCheck({ language, status, onChecked }: Options) {
  const [phase, setPhase] = useState<Phase>({ kind: "idle" });
  const recorder = useRecorder();
  const stt = useSpeechRecognition(language);
  const held = useRef(false);
  const busy = useRef(false);
  const latest = useRef({ language, status, onChecked });
  latest.current = { language, status, onChecked };

  const useBrowserSpeech = stt.supported && !(isAndroid() && status.stt);

  const finishWith = useCallback(async (text: string, lowQuality: boolean) => {
    const { language: lang, status: st, onChecked: cb } = latest.current;
    setPhase({ kind: "working", stage: "checking", transcript: text });
    const [result] = await Promise.all([
      classifyTranscript(text, lang, { llm: st.llm, lowQuality }),
      new Promise((r) => setTimeout(r, MIN_STAGE_MS)),
    ]);
    cb?.(result, text);
    setPhase({ kind: "result", transcript: text, result });
  }, []);

  const endHold = useCallback(async () => {
    if (!held.current || busy.current) return;
    held.current = false;
    busy.current = true;
    setPhase({ kind: "working", stage: "listening", transcript: "" });
    try {
      const spoken = useBrowserSpeech ? await stt.stop() : { transcript: "", confidence: null, error: null };
      const recording = await recorder.stop();
      const { status: st, language: lang } = latest.current;

      if (recording.micDenied || spoken.error === "not-allowed" || spoken.error === "service-not-allowed") {
        return setPhase({ kind: "problem", problem: "micDenied", transcript: "" });
      }
      const verdict = judgeAudio(recording.stats);
      if (verdict !== "ok") return setPhase({ kind: "problem", problem: verdict, transcript: spoken.transcript });

      let transcript = spoken.transcript;
      let confidence = spoken.confidence;
      if (st.stt && recording.wav) {
        try {
          const form = new FormData();
          form.append("audio", recording.wav, "speech.wav");
          form.append("language", lang);
          const res = await fetch("/api/transcribe", { method: "POST", body: form, signal: AbortSignal.timeout(12000) });
          const parsed = TranscribeSchema.safeParse(res.ok ? await res.json() : null);
          // Server STT wins when it works; otherwise we keep the browser transcript.
          if (parsed.success && parsed.data.transcript.trim()) {
            transcript = parsed.data.transcript.trim();
            confidence = null;
          }
        } catch {
          // keep the browser transcript
        }
      }

      if (!transcript) {
        const noEngine = !useBrowserSpeech && !(st.stt && recording.wav);
        return setPhase({ kind: "problem", problem: noEngine ? "unsupported" : spoken.error === "network" ? "unsupported" : "tooShort", transcript: "" });
      }
      if (countWords(transcript) < MIN_WORDS || (confidence !== null && confidence < MIN_STT_CONFIDENCE)) {
        return setPhase({ kind: "problem", problem: "tooNoisy", transcript });
      }
      await finishWith(transcript, false);
    } catch {
      setPhase({ kind: "problem", problem: "error", transcript: "" });
    } finally {
      busy.current = false;
    }
  }, [finishWith, recorder, stt, useBrowserSpeech]);

  const beginHold = useCallback(async () => {
    if (held.current || busy.current) return;
    held.current = true;
    const { status: st } = latest.current;
    if (!useBrowserSpeech && !st.stt) {
      held.current = false;
      return setPhase({ kind: "problem", problem: "unsupported", transcript: "" });
    }
    setPhase({ kind: "recording" });
    if (useBrowserSpeech) stt.start();
    await recorder.start({
      wantAudio: st.stt,
      measureLevels: !isAndroid() || st.stt,
      onLimit: () => void endHoldRef.current(),
    });
    // The finger may have lifted while the permission prompt was showing.
    if (!held.current) void endHoldRef.current();
  }, [recorder, stt, useBrowserSpeech]);

  const endHoldRef = useRef(endHold);
  useEffect(() => {
    endHoldRef.current = endHold;
  }, [endHold]);

  /** Typed text, or a transcript supplied by the demo page. */
  const submitText = useCallback(
    async (text: string) => {
      const trimmed = text.trim();
      if (!trimmed || busy.current) return;
      busy.current = true;
      try {
        await finishWith(trimmed, false);
      } catch {
        setPhase({ kind: "problem", problem: "error", transcript: trimmed });
      } finally {
        busy.current = false;
      }
    },
    [finishWith],
  );

  /** A recorded voice note (keys mode only). */
  const submitAudioFile = useCallback(
    async (file: File) => {
      if (busy.current || !latest.current.status.stt) return;
      if (!looksLikeAudio(file) || file.size === 0) return setPhase({ kind: "problem", problem: "audioInvalid", transcript: "" });
      if (file.size > MAX_NOTE_FILE_BYTES) return setPhase({ kind: "problem", problem: "audioTooLong", transcript: "" });
      busy.current = true;
      setPhase({ kind: "working", stage: "listening", transcript: "" });
      try {
        let wav: Blob;
        try {
          wav = await toWav16kMono(file);
        } catch {
          return setPhase({ kind: "problem", problem: "audioInvalid", transcript: "" });
        }
        if (wavDurationSeconds(wav.size) > MAX_DURATION_MS / 1000 || wav.size > MAX_UPLOAD_BYTES) {
          return setPhase({ kind: "problem", problem: "audioTooLong", transcript: "" });
        }
        const form = new FormData();
        form.append("audio", wav, "voice-note.wav");
        form.append("language", latest.current.language);
        const res = await fetch("/api/transcribe", { method: "POST", body: form, signal: AbortSignal.timeout(15000) });
        const parsed = TranscribeSchema.safeParse(res.ok ? await res.json() : null);
        const transcript = parsed.success ? parsed.data.transcript.trim() : "";
        if (!transcript) return setPhase({ kind: "problem", problem: "tooShort", transcript: "" });
        if (countWords(transcript) < MIN_WORDS) return setPhase({ kind: "problem", problem: "tooNoisy", transcript });
        await finishWith(transcript, false);
      } catch {
        setPhase({ kind: "problem", problem: "error", transcript: "" });
      } finally {
        busy.current = false;
      }
    },
    [finishWith],
  );

  const reset = useCallback(() => {
    held.current = false;
    setPhase({ kind: "idle" });
  }, []);

  return {
    phase,
    level: recorder.level,
    seconds: recorder.seconds,
    interim: stt.interim,
    beginHold,
    endHold,
    submitText,
    submitAudioFile,
    reset,
  };
}
