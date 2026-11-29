"use client";

import Link from "next/link";
import { LANGUAGES } from "@/core";
import { LANGUAGE_NATIVE_NAMES } from "@/i18n";
import { Logo } from "./Header";
import { useI18n } from "./I18nProvider";
import { ChartIcon, ChatIcon, CheckIcon, CodeIcon, MicIcon, SpeakerIcon } from "./icons";
import { buttonClass } from "./ui";

/**
 * Left-hand panel on wide screens (Mac, iPad landscape, desktop browsers): says what Hoshiyar
 * is before anyone touches the app. Hidden on phones and inside the installed app window.
 */
export function Intro() {
  const { t } = useI18n();
  const steps = [
    { icon: <MicIcon size={22} />, text: t.step1 },
    { icon: <SpeakerIcon size={22} />, text: t.step2 },
    { icon: <ChatIcon size={22} />, text: t.step3 },
  ];
  return (
    <section className="hidden flex-col justify-center gap-7 py-6 pr-4 lg:flex standalone:hidden" aria-labelledby="intro-title">
      <Logo size="lg" />
      <div className="flex flex-col gap-5">
        <h2 id="intro-title" className="max-w-xl text-[3.1rem] font-bold leading-[1.05]">
          {t.heroTitle}
        </h2>
        <p className="max-w-lg text-xl leading-relaxed text-muted">{t.heroBody}</p>
      </div>

      <ol className="flex max-w-lg flex-col gap-3">
        {steps.map((step, i) => (
          <li key={i} className="flex items-center gap-4 rounded-3xl bg-surface/70 p-3 pr-5 shadow-card ring-1 ring-ink/[0.06] backdrop-blur">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-ink text-bg">{step.icon}</span>
            <span className="text-lg font-medium leading-snug">{step.text}</span>
          </li>
        ))}
      </ol>

      <div className="flex flex-col gap-4">
        <ul className="flex flex-wrap gap-2" aria-label={t.languageLabel}>
          {LANGUAGES.map((l) => (
            <li key={l} lang={l} className="rounded-full bg-ink/[0.06] px-3.5 py-1 text-base font-semibold">
              {LANGUAGE_NATIVE_NAMES[l]}
            </li>
          ))}
        </ul>
        <ul className="flex flex-wrap gap-x-6 gap-y-2 text-base text-muted">
          {[t.trustFree, t.trustPrivate].map((line) => (
            <li key={line} className="flex items-center gap-2">
              <CheckIcon size={18} className="text-emerald-600 dark:text-emerald-400" />
              {line}
            </li>
          ))}
        </ul>
      </div>

      <div className="flex flex-wrap gap-3">
        <Link href="/demo" className={buttonClass("secondary", "min-h-[52px] text-base")}>
          <ChartIcon size={20} />
          {t.demoLink}
        </Link>
        <Link href="/developers" className={buttonClass("secondary", "min-h-[52px] text-base")}>
          <CodeIcon size={20} />
          {t.developersLink}
        </Link>
      </div>
    </section>
  );
}
