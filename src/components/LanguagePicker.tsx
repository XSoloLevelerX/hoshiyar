"use client";

import { LANGUAGES, type Language } from "@/core";
import { LANGUAGE_NATIVE_NAMES } from "@/i18n";

export function LanguagePicker({ value, onChange }: { value: Language | null; onChange: (l: Language) => void }) {
  return (
    <div className="grid gap-3" role="radiogroup" aria-label="Language">
      {LANGUAGES.map((language) => (
        <button
          key={language}
          type="button"
          role="radio"
          aria-checked={value === language}
          lang={language}
          onClick={() => onChange(language)}
          className={`min-h-[64px] rounded-2xl border-4 px-6 py-3 text-3xl font-extrabold transition ${
            value === language ? "border-calm-700 bg-calm-700 text-white" : "border-calm-600 bg-white text-calm-800 hover:bg-calm-100"
          }`}
        >
          {LANGUAGE_NATIVE_NAMES[language]}
        </button>
      ))}
    </div>
  );
}
