"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { LANGUAGE_BCP47, type Language } from "@/core";
import { pickVoice } from "@/lib/voice";

const VOICE_WAIT_MS = 600;

function loadVoices(): Promise<SpeechSynthesisVoice[]> {
  const synth = window.speechSynthesis;
  const existing = synth.getVoices();
  if (existing.length > 0) return Promise.resolve(existing);
  return new Promise((resolve) => {
    const done = () => resolve(synth.getVoices());
    synth.addEventListener("voiceschanged", done, { once: true });
    setTimeout(done, VOICE_WAIT_MS);
  });
}

/**
 * Speak advice aloud. With a Sarvam key the server returns Bulbul audio; on any failure
 * (or without a key) the browser's speechSynthesis is used with the best matching voice.
 */
export function useSpeak(serverTts: boolean) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const urlRef = useRef<string | null>(null);
  const [speaking, setSpeaking] = useState(false);

  const stop = useCallback(() => {
    audioRef.current?.pause();
    audioRef.current = null;
    if (urlRef.current) URL.revokeObjectURL(urlRef.current);
    urlRef.current = null;
    if (typeof window !== "undefined" && "speechSynthesis" in window) window.speechSynthesis.cancel();
    setSpeaking(false);
  }, []);

  const speakWithBrowser = useCallback(async (text: string, language: Language) => {
    if (!("speechSynthesis" in window)) return;
    const voices = await loadVoices();
    const voice = pickVoice(voices, language);
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = voice?.lang ?? LANGUAGE_BCP47[language];
    if (voice) utterance.voice = voice;
    utterance.rate = 0.92; // slightly slower: the listener may be anxious or hard of hearing
    utterance.onend = () => setSpeaking(false);
    utterance.onerror = () => setSpeaking(false);
    window.speechSynthesis.cancel();
    setSpeaking(true);
    window.speechSynthesis.speak(utterance);
  }, []);

  const speak = useCallback(
    async (text: string, language: Language) => {
      stop();
      if (serverTts && navigator.onLine) {
        try {
          const res = await fetch("/api/tts", {
            method: "POST",
            headers: { "content-type": "application/json" },
            body: JSON.stringify({ text, language }),
            signal: AbortSignal.timeout(9000),
          });
          if (res.ok) {
            const url = URL.createObjectURL(await res.blob());
            const audio = new Audio(url);
            audioRef.current = audio;
            urlRef.current = url;
            audio.onended = () => setSpeaking(false);
            setSpeaking(true);
            await audio.play();
            return;
          }
        } catch {
          // fall back to the browser voice
        }
        stop();
      }
      await speakWithBrowser(text, language);
    },
    [serverTts, speakWithBrowser, stop],
  );

  useEffect(() => stop, [stop]);

  return { speak, stop, speaking };
}
