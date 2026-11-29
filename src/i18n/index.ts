import type { Language } from "@/core";
import { bn } from "./bn";
import { en, type Dict } from "./en";
import { hi } from "./hi";
import { mr } from "./mr";
import { ta } from "./ta";

export type { Dict } from "./en";

export const DICTIONARIES: Record<Language, Dict> = { hi, en: en as Dict, mr, ta, bn };

export const DEFAULT_LANGUAGE: Language = "hi";

/** Each language written in its own script, for the language picker. */
export const LANGUAGE_NATIVE_NAMES: Record<Language, string> = {
  hi: "हिन्दी",
  en: "English",
  mr: "मराठी",
  ta: "தமிழ்",
  bn: "বাংলা",
};

/** Shown on the very first screen, before a language has been chosen. */
export const ONBOARD_GREETING = "नमस्ते! अपनी भाषा चुनिए";
export const ONBOARD_GREETING_ROMAN = "Namaste! Apni bhasha chuniye";

export function format(template: string, values: Record<string, string>): string {
  return template.replace(/\{(\w+)\}/g, (_, key: string) => values[key] ?? "");
}

/** English names, shown under each native name in the language picker. */
export const LANGUAGE_ENGLISH_NAMES: Record<Language, string> = {
  hi: "Hindi",
  en: "English",
  mr: "Marathi",
  ta: "Tamil",
  bn: "Bengali",
};
