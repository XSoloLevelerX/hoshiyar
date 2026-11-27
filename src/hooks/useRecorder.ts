"use client";

import { useCallback, useRef, useState } from "react";
import { MAX_DURATION_MS } from "@/core";
import { summarizeFrames, type AudioStats } from "@/lib/audioQuality";
import { toWav16kMono } from "@/lib/wav";

const LEVEL_GAIN = 6;
const LEVEL_UPDATE_MS = 66;
const TICK_MS = 200;

export interface RecordingResult {
  stats: AudioStats;
  /** 16 kHz mono WAV, only when `wantAudio` was set and conversion worked. */
  wav: Blob | null;
  /** True when the microphone could not be opened. */
  micDenied: boolean;
}

export interface RecorderOptions {
  /** Record audio for upload to the speech API (keys mode). */
  wantAudio: boolean;
  /** Measure levels with a second mic stream. Off on Android, where it can mute browser speech recognition. */
  measureLevels: boolean;
  /** Called once when the 60 second limit is hit. */
  onLimit: () => void;
}

/**
 * Hold-to-talk recorder: live level meter and seconds counter, per-frame RMS for the noise
 * check, and (optionally) a MediaRecorder capture converted to 16 kHz mono WAV.
 */
export function useRecorder() {
  const [level, setLevel] = useState(0);
  const [seconds, setSeconds] = useState(0);
  const frames = useRef<number[]>([]);
  const startedAt = useRef(0);
  const cleanup = useRef<(() => void) | null>(null);
  const recorder = useRef<MediaRecorder | null>(null);
  const chunks = useRef<Blob[]>([]);
  const micDenied = useRef(false);

  const start = useCallback(async (options: RecorderOptions): Promise<void> => {
    frames.current = [];
    chunks.current = [];
    micDenied.current = false;
    startedAt.current = Date.now();
    setLevel(0);
    setSeconds(0);

    const timer = setInterval(() => {
      const elapsed = Date.now() - startedAt.current;
      setSeconds(Math.floor(elapsed / 1000));
      if (elapsed >= MAX_DURATION_MS) options.onLimit();
    }, TICK_MS);
    let stream: MediaStream | null = null;
    let raf = 0;
    let audioContext: AudioContext | null = null;

    cleanup.current = () => {
      clearInterval(timer);
      cancelAnimationFrame(raf);
      stream?.getTracks().forEach((t) => t.stop());
      void audioContext?.close();
    };

    if (!options.measureLevels && !options.wantAudio) return;
    try {
      stream = await navigator.mediaDevices.getUserMedia({
        audio: { noiseSuppression: true, echoCancellation: true, autoGainControl: true, channelCount: 1 },
      });
    } catch {
      micDenied.current = true;
      return;
    }

    if (options.wantAudio && typeof MediaRecorder !== "undefined") {
      const rec = new MediaRecorder(stream);
      rec.ondataavailable = (e) => {
        if (e.data.size > 0) chunks.current.push(e.data);
      };
      rec.start();
      recorder.current = rec;
    }

    if (options.measureLevels) {
      const AudioCtx = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      audioContext = new AudioCtx();
      const analyser = audioContext.createAnalyser();
      analyser.fftSize = 1024;
      audioContext.createMediaStreamSource(stream).connect(analyser);
      const buffer = new Float32Array(analyser.fftSize);
      let lastUpdate = 0;
      const tick = () => {
        analyser.getFloatTimeDomainData(buffer);
        let sum = 0;
        for (const v of buffer) sum += v * v;
        const rms = Math.sqrt(sum / buffer.length);
        frames.current.push(rms);
        const now = performance.now();
        if (now - lastUpdate > LEVEL_UPDATE_MS) {
          lastUpdate = now;
          setLevel(Math.min(1, rms * LEVEL_GAIN));
        }
        raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    }
  }, []);

  const stop = useCallback(async (): Promise<RecordingResult> => {
    const durationMs = Date.now() - startedAt.current;
    const rec = recorder.current;
    recorder.current = null;
    let blob: Blob | null = null;
    if (rec && rec.state !== "inactive") {
      blob = await new Promise<Blob>((resolve) => {
        rec.onstop = () => resolve(new Blob(chunks.current, { type: rec.mimeType || "audio/webm" }));
        rec.stop();
      });
    }
    cleanup.current?.();
    cleanup.current = null;
    setLevel(0);
    let wav: Blob | null = null;
    if (blob && blob.size > 0) {
      try {
        wav = await toWav16kMono(blob);
      } catch {
        wav = null;
      }
    }
    return { stats: summarizeFrames(frames.current, durationMs), wav, micDenied: micDenied.current };
  }, []);

  return { level, seconds, start, stop };
}
