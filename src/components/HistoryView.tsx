"use client";

import { getCategoryLabel, type RiskLevel } from "@/core";
import { useSpeak } from "@/hooks/useSpeak";
import type { HistoryItem } from "@/lib/storage";
import { useI18n } from "./I18nProvider";
import { CheckCircleIcon, ClockIcon, LockIcon, OctagonAlertIcon, ReplayIcon, TrashIcon, TriangleAlertIcon } from "./icons";
import { BackButton } from "./ui";

const CHIP: Record<RiskLevel, string> = {
  high: "bg-red-600 text-white",
  medium: "bg-amber-400 text-stone-950",
  low: "bg-emerald-700 text-white",
};
const RISK_ICON: Record<RiskLevel, typeof OctagonAlertIcon> = {
  high: OctagonAlertIcon,
  medium: TriangleAlertIcon,
  low: CheckCircleIcon,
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
    <div className="flex flex-1 flex-col gap-5 px-5 pb-8 pt-3">
      <div className="flex flex-col gap-1">
        <BackButton label={t.back} onClick={onBack} />
        <h1 className="text-[2.1rem] font-bold leading-tight">{t.historyTitle}</h1>
        <p className="flex items-center gap-1.5 text-base text-muted">
          <LockIcon size={16} />
          {t.historyPrivacy}
        </p>
      </div>
      {items.length === 0 ? (
        <div className="flex flex-col items-center gap-3 rounded-4xl bg-surface px-6 py-12 text-center shadow-card ring-1 ring-ink/[0.06]">
          <span className="flex h-14 w-14 items-center justify-center rounded-full bg-fill text-muted">
            <ClockIcon size={28} />
          </span>
          <p className="text-lg text-muted">{t.historyEmpty}</p>
        </div>
      ) : (
        <>
          <ul className="flex flex-col gap-3">
            {items.map((item) => {
              const Icon = RISK_ICON[item.risk];
              return (
                <li key={item.id} className="overflow-hidden rounded-4xl bg-surface shadow-card ring-1 ring-ink/[0.06]">
                  <button
                    type="button"
                    onClick={() => void speak(item.advice, item.language)}
                    className="flex w-full flex-col items-start gap-2 p-5 text-left transition hover:bg-fill/60"
                    aria-label={`${riskWord(item.risk)}, ${getCategoryLabel(item.category, language)}. ${t.tapToListen}`}
                  >
                    <span className="flex w-full items-center justify-between gap-2">
                      <span className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-0.5 text-sm font-bold ${CHIP[item.risk]}`}>
                        <Icon size={16} />
                        {riskWord(item.risk)}
                      </span>
                      <time dateTime={item.at} className="text-right text-sm text-muted">
                        {new Date(item.at).toLocaleString(language === "en" ? "en-IN" : `${language}-IN`, { dateStyle: "medium", timeStyle: "short" })}
                      </time>
                    </span>
                    <span className="text-xl font-bold leading-snug">{getCategoryLabel(item.category, language)}</span>
                    <span className="line-clamp-3 text-base leading-relaxed text-muted" lang={item.language}>
                      {item.advice}
                    </span>
                  </button>
                  <div className="flex items-center justify-between border-t border-ink/[0.07] px-2">
                    <button
                      type="button"
                      onClick={() => void speak(item.advice, item.language)}
                      className="inline-flex min-h-[48px] items-center gap-2 rounded-xl px-3 text-base font-semibold text-accent hover:bg-accent/10"
                    >
                      <ReplayIcon size={20} />
                      {t.tapToListen}
                    </button>
                    <button
                      type="button"
                      onClick={() => onRemove(item.id)}
                      className="inline-flex min-h-[48px] items-center gap-2 rounded-xl px-3 text-base font-semibold text-red-600 hover:bg-red-500/10 dark:text-red-400"
                    >
                      <TrashIcon size={20} />
                      {t.deleteItem}
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
          <button
            type="button"
            onClick={() => {
              if (window.confirm(t.clearConfirm)) onClear();
            }}
            className="inline-flex min-h-[56px] w-full items-center justify-center rounded-2xl bg-surface text-lg font-semibold text-red-600 shadow-card ring-1 ring-ink/10 hover:bg-red-500/5 dark:text-red-400"
          >
            {t.clearAll}
          </button>
        </>
      )}
    </div>
  );
}
