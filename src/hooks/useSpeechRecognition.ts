"use client";

import { useCallback, useRef, useState } from "react";
import { LANGUAGE_BCP47, type Language } from "@/core";

interface RecognitionAlternative {
  transcript: string;
  confidence: number;
}
interface RecognitionResult {
  isFinal: boolean;
  0: RecognitionAlternative;
}
interface RecognitionEvent {
  resultIndex: number;
  results: ArrayLike<RecognitionResult>;
}
interface Recognition {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  maxAlternatives: number;
  start(): void;
  stop(): void;
  abort(): void;
  onresult: ((e: RecognitionEvent) => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  onend: (() => void) | null;
}
type RecognitionCtor = new () => Recognition;

export interface SpeechOutcome {
  transcript: string;
  /** Mean confidence of final results (0..1), or null if the browser gave none. */
  confidence: number | null;
  /** Browser error code such as "not-allowed" or "network", if one stopped us. */
  error: string | null;
}

const STOP_TIMEOUT_MS = 2000;
const FATAL_ERRORS = new Set(["not-allowed", "service-not-allowed", "audio-capture", "network", "language-not-supported"]);

function getCtor(): RecognitionCtor | null {
  if (typeof window === "undefined") return null;
  const w = window as unknown as { SpeechRecognition?: RecognitionCtor; webkitSpeechRecognition?: RecognitionCtor };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

export function isAndroid(): boolean {
  return typeof navigator !== "undefined" && /android/i.test(navigator.userAgent);
}

/**
 * Browser speech-to-text (Web Speech API) for hold-to-talk. Restarts itself when the engine
 * ends on a pause while the button is still held, and collects every final result.
 */
export function useSpeechRecognition(language: Language) {
  const [interim, setInterim] = useState("");
  const recRef = useRef<Recognition | null>(null);
  const holdingRef = useRef(false);
  const finalsRef = useRef<string[]>([]);
  const confRef = useRef<number[]>([]);
  const interimRef = useRef("");
  const errorRef = useRef<string | null>(null);
  const endWaiter = useRef<(() => void) | null>(null);

  const supported = getCtor() !== null;

  const launch = useCallback(() => {
    const Ctor = getCtor();
    if (!Ctor) return;
    const rec = new Ctor();
    rec.lang = LANGUAGE_BCP47[language];
    // Android Chrome repeats text in continuous mode, so we use short sessions there and restart them.
    rec.continuous = !isAndroid();
    rec.interimResults = true;
    rec.maxAlternatives = 1;
    rec.onresult = (e) => {
      let pending = "";
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const result = e.results[i];
        const alt = result?.[0];
        if (!result || !alt) continue;
        if (result.isFinal) {
          finalsRef.current.push(alt.transcript.trim());
          if (alt.confidence > 0) confRef.current.push(alt.confidence);
        } else {
          pending += alt.transcript;
        }
      }
      interimRef.current = pending;
      setInterim([...finalsRef.current, pending].join(" ").trim());
    };
    rec.onerror = (e) => {
      if (FATAL_ERRORS.has(e.error)) {
        errorRef.current = e.error;
        holdingRef.current = false;
      }
    };
    rec.onend = () => {
      if (holdingRef.current) {
        try {
          launch();
        } catch {
          holdingRef.current = false;
        }
        return;
      }
      endWaiter.current?.();
    };
    recRef.current = rec;
    rec.start();
  }, [language]);

  const start = useCallback(() => {
    finalsRef.current = [];
    confRef.current = [];
    interimRef.current = "";
    errorRef.current = null;
    setInterim("");
    holdingRef.current = true;
    try {
      launch();
    } catch {
      holdingRef.current = false;
      errorRef.current = "audio-capture";
    }
  }, [launch]);

  const stop = useCallback((): Promise<SpeechOutcome> => {
    holdingRef.current = false;
    return new Promise((resolve) => {
      const finish = () => {
        endWaiter.current = null;
        const finals = finalsRef.current;
        const parts = finals.length > 0 ? finals : interimRef.current ? [interimRef.current] : [];
        const confs = confRef.current;
        resolve({
          transcript: parts.join(" ").replace(/\s+/g, " ").trim(),
          confidence: confs.length > 0 ? confs.reduce((a, b) => a + b, 0) / confs.length : null,
          error: errorRef.current,
        });
      };
      const rec = recRef.current;
      if (!rec) return finish();
      const timer = setTimeout(finish, STOP_TIMEOUT_MS);
      endWaiter.current = () => {
        clearTimeout(timer);
        finish();
      };
      try {
        rec.stop();
      } catch {
        clearTimeout(timer);
        finish();
      }
    });
  }, []);

  return { supported, interim, start, stop };
}
