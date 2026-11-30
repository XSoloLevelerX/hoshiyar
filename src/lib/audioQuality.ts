import { MIN_DURATION_MS, MIN_SNR_DB, SILENCE_RMS } from "@/core";

const NOISE_FRACTION = 0.2;
const SPEECH_FRACTION = 0.3;
const RMS_FLOOR = 1e-4;

export interface AudioStats {
  durationMs: number;
  /** Mean RMS over all frames, or null when levels could not be measured. */
  avgRms: number | null;
  /** Speech vs noise floor in dB, or null when it could not be estimated. */
  snrDb: number | null;
}

function mean(values: number[]): number {
  return values.length === 0 ? 0 : values.reduce((a, b) => a + b, 0) / values.length;
}

/**
 * Rough signal-to-noise ratio from per-frame RMS values: the loudest 30% of frames are
 * "speech", the quietest 20% are the "noise floor".
 */
export function estimateSnrDb(frameRms: number[]): number | null {
  if (frameRms.length < 10) return null;
  const sorted = [...frameRms].sort((a, b) => a - b);
  const noiseCount = Math.max(1, Math.floor(sorted.length * NOISE_FRACTION));
  const speechCount = Math.max(1, Math.floor(sorted.length * SPEECH_FRACTION));
  const noise = Math.max(RMS_FLOOR, mean(sorted.slice(0, noiseCount)));
  const speech = Math.max(RMS_FLOOR, mean(sorted.slice(sorted.length - speechCount)));
  return 20 * Math.log10(speech / noise);
}

export function summarizeFrames(frameRms: number[], durationMs: number): AudioStats {
  return {
    durationMs,
    avgRms: frameRms.length === 0 ? null : mean(frameRms),
    snrDb: estimateSnrDb(frameRms),
  };
}

/** Voice-note files larger than this are refused before decoding (protects low-memory phones). */
export const MAX_NOTE_FILE_BYTES = 25 * 1024 * 1024;
const AUDIO_EXTENSIONS = /\.(wav|mp3|m4a|aac|ogg|oga|opus|webm|flac|amr|3gp|mp4)$/i;

/** Accept a picked file only if it looks like audio, by type or (for blank types) by extension. */
export function looksLikeAudio(file: { name: string; type: string }): boolean {
  if (file.type) return /^(audio\/|video\/(webm|mp4|3gpp|ogg))/.test(file.type);
  return AUDIO_EXTENSIONS.test(file.name);
}

/** Seconds of audio in a 16 kHz mono 16-bit WAV produced by toWav16kMono. */
export function wavDurationSeconds(bytes: number): number {
  return Math.max(0, bytes - 44) / 32_000;
}

export type AudioVerdict = "ok" | "tooShort" | "tooNoisy";

/** Decide whether a recording is usable at all (before the transcript is judged). */
export function judgeAudio(stats: AudioStats): AudioVerdict {
  if (stats.durationMs < MIN_DURATION_MS) return "tooShort";
  if (stats.avgRms !== null && stats.avgRms < SILENCE_RMS) return "tooShort";
  if (stats.snrDb !== null && stats.snrDb < MIN_SNR_DB) return "tooNoisy";
  return "ok";
}
