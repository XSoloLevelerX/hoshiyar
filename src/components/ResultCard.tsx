"use client";

import { useEffect, useRef } from "react";
import { HELPLINE, REPORT_URL, getAdvice, getCategoryLabel, type RiskLevel } from "@/core";
import { useSpeak } from "@/hooks/useSpeak";
import type { ClientResult } from "@/lib/classifyClient";
import type { Contact } from "@/lib/storage";
import { buildWhatsAppLink } from "@/lib/whatsapp";
import { useI18n } from "./I18nProvider";
import { ChatIcon, CheckCircleIcon, OctagonAlertIcon, PhoneIcon, ReplayIcon, StopIcon, TriangleAlertIcon } from "./icons";

const THEME: Record<RiskLevel, { card: string; chip: string; button: string; ring: string }> = {
  high: { card: "bg-red-700 text-white", chip: "bg-white text-red-900", button: "bg-white text-red-900 hover:bg-red-50", ring: "ring-white" },
  medium: { card: "bg-amber-300 text-stone-900", chip: "bg-stone-900 text-amber-50", button: "bg-stone-900 text-white hover:bg-stone-800", ring: "ring-stone-900" },
  low: { card: "bg-green-700 text-white", chip: "bg-white text-green-900", button: "bg-white text-green-900 hover:bg-green-50", ring: "ring-white" },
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
  const actionClass = `inline-flex min-h-[64px] w-full items-center justify-center gap-3 rounded-2xl px-6 py-4 text-2xl font-extrabold shadow-md ${theme.button}`;

  return (
    <section
      aria-live="assertive"
      aria-label={t.resultLive}
      className={`${theme.card} ${inline ? "rounded-3xl" : "min-h-[calc(100vh-72px)]"} flex flex-col gap-5 px-5 py-8`}
    >
      <div className="flex items-center gap-4">
        <Icon size={72} className="shrink-0" />
        <div>
          <p className="text-4xl font-extrabold leading-tight">{word}</p>
          <p className="text-2xl font-bold leading-snug">{categoryLabel}</p>
        </div>
      </div>

      {result.redFlags.length > 0 && result.risk !== "low" && (
        <div>
          <p className="mb-2 text-lg font-semibold">{t.redFlagsTitle}</p>
          <ul className="flex flex-wrap gap-2">
            {result.redFlags.map((flag) => (
              <li key={flag} className={`rounded-full px-4 py-1.5 text-lg font-bold ${theme.chip}`}>
                {flag}
              </li>
            ))}
          </ul>
        </div>
      )}

      <p className="text-2xl font-semibold leading-relaxed">{result.advice}</p>
      {extraReminder && <p className="text-xl font-bold">{t.neverShareOtp}</p>}

      <div className="flex flex-col gap-3">
        <button type="button" onClick={() => (speaking ? stop() : void speak(spoken, language))} className={actionClass} aria-pressed={speaking}>
          {speaking ? <StopIcon size={32} /> : <ReplayIcon size={32} />}
          {speaking ? t.stop : t.replay}
        </button>

        {showActions &&
          (recipients.length > 0 ? recipients : [{ name: "", number: "" }]).map((contact, index) => (
            <a
              key={`${contact.number}-${index}`}
              href={buildWhatsAppLink(contact.number, message)}
              target="_blank"
              rel="noopener noreferrer"
              className={actionClass}
            >
              <ChatIcon size={32} />
              {contact.name.trim() ? fmt(t.alertNamed, { name: contact.name.trim() }) : t.alertFamily}
            </a>
          ))}

        {showActions && (
          <a href={`tel:${HELPLINE}`} className={actionClass}>
            <PhoneIcon size={32} />
            {t.call1930}
          </a>
        )}
      </div>

      {showActions && (
        <a href={REPORT_URL} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-[48px] items-center text-xl font-semibold underline underline-offset-4">
          {t.reportLink}
        </a>
      )}

      {transcript && (
        <div className={`rounded-2xl p-4 ring-2 ${theme.ring}`}>
          <p className="text-lg font-semibold">{t.youSaid}</p>
          <p className="text-xl">{transcript}</p>
        </div>
      )}

      <div className="flex flex-col gap-3 sm:flex-row">
        <button type="button" onClick={onRedo} className={`${actionClass} sm:flex-1`}>
          {t.redo}
        </button>
        <button type="button" onClick={onDone} className={`${actionClass} sm:flex-1`}>
          {t.checkAnother}
        </button>
      </div>
    </section>
  );
}
