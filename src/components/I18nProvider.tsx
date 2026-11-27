"use client";

import { createContext, useContext, useEffect, useMemo, type ReactNode } from "react";
import type { Language } from "@/core";
import { DICTIONARIES, format, type Dict } from "@/i18n";

interface I18nValue {
  language: Language;
  t: Dict;
  fmt: (template: string, values: Record<string, string>) => string;
}

const I18nContext = createContext<I18nValue | null>(null);

export function I18nProvider({ language, children }: { language: Language; children: ReactNode }) {
  const value = useMemo<I18nValue>(() => ({ language, t: DICTIONARIES[language], fmt: format }), [language]);
  // Screen readers and the browser's own voice need the page language to match the UI.
  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);
  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n(): I18nValue {
  const value = useContext(I18nContext);
  if (!value) throw new Error("useI18n must be used inside I18nProvider");
  return value;
}
