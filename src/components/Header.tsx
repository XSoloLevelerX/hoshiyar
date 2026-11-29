"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { ServiceStatus } from "@/hooks/useStatus";
import { useI18n } from "./I18nProvider";
import { ClockIcon, GearIcon, ShieldIcon } from "./icons";
import { KeyBadge } from "./ui";

/** The app icon plus wordmark, used in every header. */
export function Logo({ size = "md" }: { size?: "md" | "lg" }) {
  const tile = size === "lg" ? "h-14 w-14 rounded-2xl" : "h-9 w-9 rounded-[11px]";
  return (
    <span className="flex items-center gap-2.5">
      <span className={`flex shrink-0 items-center justify-center bg-ink text-bg shadow-card ${tile}`}>
        <ShieldIcon size={size === "lg" ? 32 : 21} strokeWidth={2.25} />
      </span>
      <span className={`font-display font-bold tracking-tight ${size === "lg" ? "text-4xl" : "text-[1.4rem]"}`}>Hoshiyar</span>
    </span>
  );
}

/** Mode pill. Tapping it shows which services are on, with a "key not set" badge for each missing key. */
export function StatusPill({ status, align = "center" }: { status: ServiceStatus; align?: "center" | "start" }) {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const ai = status.stt || status.llm || status.tts;

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    const onClick = (e: MouseEvent) => {
      if (box.current && !box.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onClick);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onClick);
    };
  }, [open]);

  const rows: Array<[string, boolean]> = [
    [t.svcStt, status.stt],
    [t.svcLlm, status.llm],
    [t.svcTts, status.tts],
  ];

  return (
    <div className="relative" ref={box}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-haspopup="dialog"
        className="inline-flex min-h-[44px] items-center gap-2 whitespace-nowrap rounded-full bg-surface px-4 text-[0.9rem] font-semibold text-ink shadow-card ring-1 ring-ink/10 transition hover:bg-fill"
      >
        <span className="relative flex h-2.5 w-2.5" aria-hidden="true">
          <span className={`absolute inset-0 rounded-full ${ai ? "bg-emerald-500" : "bg-accent"}`} />
          <span className={`absolute inset-0 animate-ping rounded-full opacity-40 motion-reduce:hidden ${ai ? "bg-emerald-500" : "bg-accent"}`} />
        </span>
        {ai ? t.pillAi : t.pillOffline}
      </button>
      {open && (
        <div
          role="dialog"
          aria-label={t.servicesTitle}
          className={`absolute top-[52px] z-30 w-[19rem] animate-rise rounded-3xl bg-surface p-2 text-left shadow-lift ring-1 ring-ink/10 ${
            align === "center" ? "left-1/2 -translate-x-1/2" : "left-0"
          }`}
        >
          <p className="px-3 pb-1 pt-2 text-sm font-semibold text-muted">{t.servicesTitle}</p>
          <ul className="flex flex-col">
            {rows.map(([label, on]) => (
              <li key={label} className="flex flex-col gap-1 rounded-2xl px-3 py-2.5">
                <span className="flex items-center justify-between gap-2">
                  <span className="text-base font-semibold">{label}</span>
                  {on ? (
                    <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-sm font-semibold text-emerald-900 dark:bg-emerald-400/15 dark:text-emerald-200">
                      {t.svcOn}
                    </span>
                  ) : (
                    <KeyBadge label={t.keyNotSet} />
                  )}
                </span>
                {!on && <span className="text-sm text-muted">{t.svcBrowser}</span>}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

interface HeaderProps {
  onSettings?: () => void;
  onHistory?: () => void;
  onHome?: () => void;
}

export function Header({ onSettings, onHistory, onHome }: HeaderProps) {
  const { t } = useI18n();
  const iconButton =
    "flex h-12 w-12 items-center justify-center rounded-full text-ink transition hover:bg-ink/[0.06] active:bg-ink/10";
  return (
    <header className="sticky top-0 z-20 flex items-center justify-between gap-2 border-b border-ink/[0.06] bg-bg/80 px-4 py-2 backdrop-blur-xl backdrop-saturate-150">
      <Link
        href="/"
        onClick={(e) => {
          if (onHome) {
            e.preventDefault();
            onHome();
          }
        }}
        className="flex min-h-[48px] items-center rounded-xl"
        aria-label={`Hoshiyar · ${t.goHome}`}
      >
        <Logo />
      </Link>
      <div className="flex items-center gap-1">
        {onHistory && (
          <button type="button" onClick={onHistory} aria-label={t.openHistory} title={t.historyTitle} className={iconButton}>
            <ClockIcon size={25} />
          </button>
        )}
        {onSettings && (
          <button type="button" onClick={onSettings} aria-label={t.openSettings} title={t.settingsTitle} className={iconButton}>
            <GearIcon size={25} />
          </button>
        )}
      </div>
    </header>
  );
}

export function Footer() {
  const { t } = useI18n();
  const link = "inline-flex min-h-[48px] items-center rounded-xl px-3 font-medium text-muted transition hover:bg-ink/[0.05] hover:text-ink";
  return (
    <footer className="mt-auto flex flex-wrap items-center justify-center gap-x-2 px-4 pb-6 pt-2 text-base lg:hidden standalone:flex">
      <Link href="/demo" className={link}>
        {t.demoLink}
      </Link>
      <span aria-hidden="true" className="text-muted/50">
        ·
      </span>
      <Link href="/developers" className={link}>
        {t.developersLink}
      </Link>
    </footer>
  );
}
