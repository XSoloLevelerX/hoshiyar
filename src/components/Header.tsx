"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { ServiceStatus } from "@/hooks/useStatus";
import { useI18n } from "./I18nProvider";
import { ClockIcon, GearIcon, ShieldIcon } from "./icons";
import { KeyBadge } from "./ui";

/** Mode pill. Tapping it shows which services are on, with a "key not set" badge for each missing key. */
export function StatusPill({ status }: { status: ServiceStatus }) {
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
        className={`inline-flex min-h-[44px] items-center gap-1.5 whitespace-nowrap rounded-full px-3 text-sm font-bold ring-1 ${
          ai ? "bg-emerald-100 text-emerald-900 ring-emerald-700" : "bg-stone-100 text-stone-800 ring-stone-500"
        }`}
      >
        <span className={`h-2.5 w-2.5 rounded-full ${ai ? "bg-emerald-600" : "bg-stone-500"}`} aria-hidden="true" />
        {ai ? t.pillAi : t.pillOffline}
      </button>
      {open && (
        <div role="dialog" aria-label={t.servicesTitle} className="absolute left-0 top-12 sm:left-auto sm:right-0 z-30 w-72 rounded-2xl bg-white p-4 text-left shadow-xl ring-1 ring-calm-100">
          <p className="mb-2 text-lg font-bold text-calm-800">{t.servicesTitle}</p>
          <ul className="flex flex-col gap-3">
            {rows.map(([label, on]) => (
              <li key={label} className="text-base">
                <span className="font-semibold">{label}</span>
                {on ? (
                  <span className="ml-2 rounded-full bg-emerald-100 px-2 py-0.5 text-sm font-semibold text-emerald-900">{t.svcOn}</span>
                ) : (
                  <>
                    <KeyBadge label={t.keyNotSet} />
                    <span className="block text-sm text-stone-600">{t.svcBrowser}</span>
                  </>
                )}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

interface HeaderProps {
  status: ServiceStatus;
  onSettings?: () => void;
  onHistory?: () => void;
  onHome?: () => void;
}

export function Header({ status, onSettings, onHistory, onHome }: HeaderProps) {
  const { t } = useI18n();
  const iconButton = "flex h-12 w-12 items-center justify-center rounded-full text-calm-800 hover:bg-calm-100";
  return (
    <header className="sticky top-0 z-20 flex flex-wrap items-center justify-between gap-x-2 gap-y-1 border-b border-calm-100 bg-calm-50/90 px-3 py-2 backdrop-blur">
      <Link
        href="/"
        onClick={(e) => {
          if (onHome) {
            e.preventDefault();
            onHome();
          }
        }}
        className="flex min-h-[48px] items-center gap-2 text-calm-800"
        aria-label={`Hoshiyar · ${t.goHome}`}
      >
        <ShieldIcon size={30} />
        <span className="text-2xl font-extrabold tracking-tight sm:text-3xl">Hoshiyar</span>
      </Link>
      <div className="order-last w-full sm:order-none sm:w-auto">
        <StatusPill status={status} />
      </div>
      <div className="flex items-center gap-0.5">
        {onHistory && (
          <button type="button" onClick={onHistory} aria-label={t.openHistory} title={t.historyTitle} className={iconButton}>
            <ClockIcon size={28} />
          </button>
        )}
        {onSettings && (
          <button type="button" onClick={onSettings} aria-label={t.openSettings} title={t.settingsTitle} className={iconButton}>
            <GearIcon size={28} />
          </button>
        )}
      </div>
    </header>
  );
}

export function Footer() {
  const { t } = useI18n();
  return (
    <footer className="mt-auto flex flex-wrap items-center justify-center gap-x-6 gap-y-1 px-4 py-6 text-base text-calm-800">
      <Link href="/demo" className="inline-flex min-h-[48px] items-center underline underline-offset-4">
        {t.demoLink}
      </Link>
      <Link href="/developers" className="inline-flex min-h-[48px] items-center underline underline-offset-4">
        {t.developersLink}
      </Link>
    </footer>
  );
}
