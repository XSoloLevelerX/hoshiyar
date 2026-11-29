"use client";

import { useEffect, useRef } from "react";
import { HELPLINE, REPORT_URL, getAdvice, getCategoryLabel, type RiskLevel } from "@/core";
import { useSpeak } from "@/hooks/useSpeak";
import type { ClientResult } from "@/lib/classifyClient";
import type { Contact } from "@/lib/storage";
import { buildWhatsAppLink } from "@/lib/whatsapp";
import { useI18n } from "./I18nProvider";
import { ChatIcon, CheckCircleIcon, ChevronRightIcon, OctagonAlertIcon, PhoneIcon, ReplayIcon, StopIcon, TriangleAlertIcon } from "./icons";
import { buttonClass } from "./ui";

const THEME: Record<RiskLevel, { hero: string; glass: string; chip: string; primary: string }> = {
  high: {
    hero: "bg-gradient-to-br from-red-600 to-red-700 text-white",
    glass: "bg-white/20 text-white hover:bg-white/30",
    chip: "bg-red-50 text-red-800 ring-red-200 dark:bg-red-500/15 dark:text-red-200 dark:ring-red-500/30",
    primary: "bg-red-600 text-white hover:bg-red-700",
  },
  medium: {
    hero: "bg-gradient-to-br from-amber-300 to-amber-400 text-stone-950",
    glass: "bg-white/45 text-stone-950 hover:bg-white/60",
    chip: "bg-amber-50 text-amber-900 ring-amber-300 dark:bg-amber-400/15 dark:text-amber-200 dark:ring-amber-400/30",
    primary: "bg-red-600 text-white hover:bg-red-700",
  },
  low: {
    hero: "bg-gradient-to-br from-emerald-700 to-emerald-800 text-white",
    glass: "bg-white/20 text-white hover:bg-white/30",
    chip: "bg-emerald-50 text-emerald-900 ring-emerald-200",
    primary: "bg-ink text-bg hover:bg-ink/90",
  },
};

const RISK_ICON: Record<RiskLevel, typeof OctagonAlertIcon> = {
  high: OctagonAlertIcon,
  medium: TriangleAlertIcon,
  low: CheckCircleIcon,
};

interface ResultCardProps {
  result: ClientResult;
  transcript: string;
  contacts: Contact[];
  userName: string;
  serverTts: boolean;
  /** Speak the advice as soon as the card appears. */
  autoSpeak?: boolean;
  /** Embedded in another page or demo: not full-screen. */
  inline?: boolean;
  onRedo: () => void;
  onDone: () => void;
}

/** The verdict: colour + icon + word, advice spoken aloud, and the two one-tap actions. */
export function ResultCard({ result, transcript, contacts, userName, serverTts, autoSpeak = true, inline = false, onRedo, onDone }: ResultCardProps) {
  const { t, fmt, language } = useI18n();
  const { speak, stop, speaking } = useSpeak(serverTts);
  const spokenFor = useRef<string | null>(null);
  const theme = THEME[result.risk];
  const Icon = RISK_ICON[result.risk];
  const word = result.risk === "high" ? t.riskHigh : result.risk === "medium" ? t.riskMedium : t.riskLow;
  const categoryLabel = getCategoryLabel(result.category, language);
  const showActions = result.risk !== "low";
  // The green template already ends with the OTP reminder; LLM advice may not, so add it then.
  const extraReminder = result.risk === "low" && result.advice !== getAdvice("safe", "low", language);
  const spoken = extraReminder ? `${result.advice} ${t.neverShareOtp}` : result.advice;

  useEffect(() => {
    if (!autoSpeak || spokenFor.current === spoken) return;
    spokenFor.current = spoken;
    void speak(spoken, language);
  }, [autoSpeak, spoken, language, speak]);

  const message = fmt(t.whatsappMessage, { name: userName.trim() || t.nameFallback, category: categoryLabel });
  const recipients = contacts.filter((c) => c.number.trim().length > 0);
  const bigAction = "inline-flex min-h-[64px] w-full items-center justify-center gap-3 rounded-2xl px-6 py-4 text-xl font-bold shadow-lift transition active:scale-[0.98]";

  return (
    <section
      aria-live="assertive"
      aria-label={t.resultLive}
      className={`flex flex-col gap-4 ${inline ? "" : "flex-1 px-4 pb-6 pt-4"}`}
    >
      <div className={`animate-rise rounded-4xl p-6 shadow-lift ${theme.hero}`}>
        <div className="flex items-center gap-3">
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-white/25 ring-1 ring-white/30">
            <Icon size={30} />
          </span>
          <p className="font-display text-[1.95rem] font-bold leading-none tracking-tight">{word}</p>
        </div>
        <p className="mt-3 text-xl font-semibold leading-snug">{categoryLabel}</p>
        <p className="mt-5 text-[1.35rem] font-medium leading-relaxed">{result.advice}</p>
        {extraReminder && <p className="mt-2 text-lg font-bold">{t.neverShareOtp}</p>}
        <button
          type="button"
          onClick={() => (speaking ? stop() : void speak(spoken, language))}
          className={`mt-5 inline-flex min-h-[52px] items-center gap-2.5 rounded-full px-5 text-lg font-semibold backdrop-blur transition ${theme.glass}`}
          aria-pressed={speaking}
        >
          {speaking ? <StopIcon size={24} /> : <ReplayIcon size={24} />}
          {speaking ? t.stop : t.replay}
        </button>
      </div>

      {showActions && (
        <div className="flex flex-col gap-3">
          <h2 className="px-1 pt-1 font-sans text-base font-semibold text-muted">{t.whatToDo}</h2>
          <a href={`tel:${HELPLINE}`} className={`${bigAction} ${theme.primary}`}>
            <PhoneIcon size={28} />
            {t.call1930}
          </a>
          {(recipients.length > 0 ? recipients : [{ name: "", number: "" }]).map((contact, index) => (
            <a
              key={`${contact.number}-${index}`}
              href={buildWhatsAppLink(contact.number, message)}
              target="_blank"
              rel="noopener noreferrer"
              className={`${bigAction} bg-surface text-ink ring-1 ring-ink/10 hover:bg-fill`}
            >
              <ChatIcon size={28} />
              {contact.name.trim() ? fmt(t.alertNamed, { name: contact.name.trim() }) : t.alertFamily}
            </a>
          ))}
          <a
            href={REPORT_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[48px] items-center justify-between rounded-2xl px-4 text-lg font-semibold text-accent hover:bg-accent/10"
          >
            {t.reportLink}
            <ChevronRightIcon size={20} />
          </a>
        </div>
      )}

      {result.redFlags.length > 0 && result.risk !== "low" && (
        <div className="rounded-4xl bg-surface p-5 shadow-card ring-1 ring-ink/[0.06]">
          <h2 className="mb-3 font-sans text-base font-semibold text-muted">{t.redFlagsTitle}</h2>
          <ul className="flex flex-wrap gap-2">
            {result.redFlags.map((flag) => (
              <li key={flag} className={`rounded-full px-3.5 py-1 text-lg font-semibold ring-1 ${theme.chip}`}>
                {flag}
              </li>
            ))}
          </ul>
        </div>
      )}

      {transcript && (
        <figure className="rounded-4xl bg-surface p-5 shadow-card ring-1 ring-ink/[0.06]">
          <figcaption className="text-base font-semibold text-muted">{t.youSaid}</figcaption>
          <blockquote className="mt-1.5 text-lg leading-relaxed">&ldquo;{transcript}&rdquo;</blockquote>
        </figure>
      )}

      <div className="flex flex-col gap-3 pt-1">
        <button type="button" onClick={onDone} className={buttonClass("primary")}>
          {t.checkAnother}
        </button>
        <button type="button" onClick={onRedo} className={buttonClass("secondary")}>
          {t.redo}
        </button>
      </div>
    </section>
  );
}
