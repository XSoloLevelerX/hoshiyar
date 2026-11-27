"use client";

import { getCategoryLabel, type RiskLevel } from "@/core";
import { useSpeak } from "@/hooks/useSpeak";
import type { HistoryItem } from "@/lib/storage";
import { useI18n } from "./I18nProvider";
import { ReplayIcon, TrashIcon } from "./icons";
import { Button } from "./ui";

const TONE: Record<RiskLevel, string> = {
  high: "border-l-red-700",
  medium: "border-l-amber-400",
  low: "border-l-green-700",
};
const CHIP: Record<RiskLevel, string> = {
  high: "bg-red-700 text-white",
  medium: "bg-amber-300 text-stone-900",
  low: "bg-green-700 text-white",
};

interface HistoryViewProps {
  items: HistoryItem[];
  serverTts: boolean;
  onRemove: (id: string) => void;
  onClear: () => void;
  onBack: () => void;
}

/** Past checks, newest first. Tap one to hear its advice again. Stored only on this phone. */
export function HistoryView({ items, serverTts, onRemove, onClear, onBack }: HistoryViewProps) {
  const { t, language } = useI18n();
  const { speak } = useSpeak(serverTts);
  const riskWord = (risk: RiskLevel) => (risk === "high" ? t.riskHigh : risk === "medium" ? t.riskMedium : t.riskLow);

  return (
    <div className="flex flex-col gap-4 px-5 py-6">
      <h1 className="text-4xl font-extrabold text-calm-800">{t.historyTitle}</h1>
      {items.length === 0 ? (
        <p className="rounded-3xl bg-white p-6 text-xl shadow-sm ring-1 ring-calm-100">{t.historyEmpty}</p>
      ) : (
        <>
          <ul className="flex flex-col gap-3">
            {items.map((item) => (
              <li key={item.id} className={`rounded-3xl border-l-8 bg-white shadow-sm ring-1 ring-calm-100 ${TONE[item.risk]}`}>
                <button
                  type="button"
                  onClick={() => void speak(item.advice, item.language)}
                  className="flex w-full flex-col items-start gap-1 rounded-3xl p-4 text-left hover:bg-calm-50"
                  aria-label={`${riskWord(item.risk)}, ${getCategoryLabel(item.category, language)}. ${t.tapToListen}`}
                >
                  <span className="flex flex-wrap items-center gap-2">
                    <span className={`rounded-full px-3 py-0.5 text-base font-bold ${CHIP[item.risk]}`}>{riskWord(item.risk)}</span>
                    <span className="text-xl font-bold">{getCategoryLabel(item.category, language)}</span>
                  </span>
                  <time dateTime={item.at} className="text-base text-stone-600">
                    {new Date(item.at).toLocaleString(language === "en" ? "en-IN" : `${language}-IN`, { dateStyle: "medium", timeStyle: "short" })}
                  </time>
                  <span className="mt-1 text-lg" lang={item.language}>{item.advice}</span>
                  <span className="mt-1 inline-flex items-center gap-2 text-base font-semibold text-calm-700">
                    <ReplayIcon size={20} />
                    {t.tapToListen}
                  </span>
                </button>
                <div className="flex justify-end px-3 pb-3">
                  <button
                    type="button"
                    onClick={() => onRemove(item.id)}
                    className="inline-flex min-h-[48px] items-center gap-2 rounded-xl px-3 text-base font-semibold text-stone-700 hover:bg-stone-100"
                  >
                    <TrashIcon size={20} />
                    {t.deleteItem}
                  </button>
                </div>
              </li>
            ))}
          </ul>
          <Button
            variant="secondary"
            onClick={() => {
              if (window.confirm(t.clearConfirm)) onClear();
            }}
            className="w-full"
          >
            {t.clearAll}
          </Button>
        </>
      )}
      <Button variant="ghost" onClick={onBack} className="w-full">
        {t.back}
      </Button>
    </div>
  );
}
