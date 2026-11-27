import { LANGUAGE_BCP47, type Language } from "@/core";

export interface VoiceLike {
  lang: string;
}

const norm = (lang: string) => lang.replace("_", "-").toLowerCase();

/**
 * Choose a speech-synthesis voice for a language: exact match, then same base language,
 * then Hindi, then Indian English, then any English voice. `null` means "let the browser decide".
 */
export function pickVoice<T extends VoiceLike>(voices: T[], language: Language): T | null {
  const target = norm(LANGUAGE_BCP47[language]);
  const base = target.split("-")[0] ?? target;
  const attempts: Array<(v: T) => boolean> = [
    (v) => norm(v.lang) === target,
    (v) => norm(v.lang).startsWith(`${base}-`) || norm(v.lang) === base,
    (v) => norm(v.lang) === "hi-in",
    (v) => norm(v.lang) === "en-in",
    (v) => norm(v.lang).startsWith("en"),
  ];
  for (const test of attempts) {
    const found = voices.find(test);
    if (found) return found;
  }
  return null;
}
