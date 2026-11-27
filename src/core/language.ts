import type { Language } from "./types";

const SCRIPT_TESTS: Array<[RegExp, Language]> = [
  [/[஀-௿]/, "ta"],
  [/[ঀ-৿]/, "bn"],
  [/[ऀ-ॿ]/, "hi"],
];

/**
 * Best-effort reply language from the script of a transcript. Marathi and Hindi share
 * Devanagari, so Devanagari maps to Hindi; Latin text maps to English.
 */
export function guessLanguage(text: string): Language {
  for (const [pattern, language] of SCRIPT_TESTS) if (pattern.test(text)) return language;
  return "en";
}

/** BCP-47 codes used by browsers (speech recognition and synthesis) and Sarvam. */
export const LANGUAGE_BCP47: Record<Language, string> = {
  hi: "hi-IN",
  en: "en-IN",
  mr: "mr-IN",
  ta: "ta-IN",
  bn: "bn-IN",
};

/** English name of each language, for LLM prompts. */
export const LANGUAGE_NAMES: Record<Language, string> = {
  hi: "Hindi (Devanagari script)",
  en: "English",
  mr: "Marathi (Devanagari script)",
  ta: "Tamil (Tamil script)",
  bn: "Bengali (Bengali script)",
};
