"use client";

import { LANGUAGES, type Language } from "@/core";
import { LANGUAGE_ENGLISH_NAMES, LANGUAGE_NATIVE_NAMES } from "@/i18n";
import { CheckIcon } from "./icons";

/** One row per language, written in its own script, with a tick on the chosen one (iOS list style). */
export function LanguagePicker({ value, onChange }: { value: Language | null; onChange: (l: Language) => void }) {
  return (
    <div className="divide-y divide-ink/[0.07] overflow-hidden rounded-3xl bg-surface shadow-card ring-1 ring-ink/[0.06]" role="radiogroup" aria-label="Language">
      {LANGUAGES.map((language) => {
        const selected = value === language;
        return (
          <button
            key={language}
            type="button"
            role="radio"
            aria-checked={selected}
            lang={language}
            onClick={() => onChange(language)}
            className={`flex min-h-[60px] w-full items-center gap-4 px-5 py-2 text-left transition hover:bg-fill/70 active:bg-fill ${selected ? "bg-accent/[0.06]" : ""}`}
          >
            <span className="flex flex-1 flex-col">
              <span className="text-[1.35rem] font-semibold leading-tight">{LANGUAGE_NATIVE_NAMES[language]}</span>
              {language !== "en" && <span className="text-sm text-muted" lang="en">{LANGUAGE_ENGLISH_NAMES[language]}</span>}
            </span>
            <span
              className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full transition ${
                selected ? "bg-accent text-white dark:text-bg" : "ring-2 ring-inset ring-ink/15"
              }`}
              aria-hidden="true"
            >
              {selected && <CheckIcon size={17} strokeWidth={3} />}
            </span>
          </button>
        );
      })}
    </div>
  );
}
