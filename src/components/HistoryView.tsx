"use client";

import { getCategoryLabel, type RiskLevel } from "@/core";
import type { HistoryItem } from "@/lib/storage";
import { useI18n } from "./I18nProvider";
import { Button } from "./ui";

const DOT: Record<RiskLevel, string> = { high: "bg-red-700", medium: "bg-amber-400 ring-1 ring-stone-700", low: "bg-green-700" };

export function HistoryView({ items, onClear, onBack }: { items: HistoryItem[]; onClear: () => void; onBack: () => void }) {
  const { t, language } = useI18n();
  const riskWord = (risk: RiskLevel) => (risk === "high" ? t.riskHigh : risk === "medium" ? t.riskMedium : t.riskLow);
  return (
    <div className="flex flex-col gap-4 px-5 py-6">
      <h1 className="text-4xl font-extrabold text-calm-800">{t.historyTitle}</h1>
      {items.length === 0 ? (
        <p className="text-xl">{t.historyEmpty}</p>
      ) : (
        <>
          <ul className="flex flex-col gap-3">
            {items.map((item) => (
              <li key={item.id} className="rounded-3xl bg-white p-4 shadow-sm ring-1 ring-calm-100">
                <div className="flex items-center gap-3">
                  <span className={`h-5 w-5 shrink-0 rounded-full ${DOT[item.risk]}`} aria-hidden="true" />
                  <p className="text-xl font-bold">
                    {riskWord(item.risk)} · {getCategoryLabel(item.category, language)}
                  </p>
                </div>
                <p className="mt-1 text-base text-stone-600">
                  <time dateTime={item.at}>{new Date(item.at).toLocaleString()}</time>
                </p>
                <p className="mt-2 text-lg">{item.advice}</p>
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
