"use client";

import Link from "next/link";
import type { ServiceStatus } from "@/hooks/useStatus";
import { useI18n } from "./I18nProvider";
import { ClockIcon, GearIcon, ShieldIcon } from "./icons";

export function StatusPill({ status }: { status: ServiceStatus }) {
  const { t } = useI18n();
  const ai = status.stt || status.llm || status.tts;
  const detail = `Speech-to-text: ${status.stt ? "on" : "off"} · AI classifier: ${status.llm ? "on" : "off"} · Voice: ${status.tts ? "on" : "off"}`;
  return (
    <span
      role="status"
      title={detail}
      className={`rounded-full px-3 py-1 text-sm font-semibold ring-1 ${ai ? "bg-emerald-100 text-emerald-900 ring-emerald-700" : "bg-stone-100 text-stone-800 ring-stone-500"}`}
    >
      {ai ? t.pillAi : t.pillOffline}
    </span>
  );
}

interface HeaderProps {
  status: ServiceStatus;
  onSettings?: () => void;
  onHistory?: () => void;
}

export function Header({ status, onSettings, onHistory }: HeaderProps) {
  const { t } = useI18n();
  return (
    <header className="flex items-center justify-between gap-2 border-b border-calm-100 bg-white px-4 py-3">
      <Link href="/" className="flex items-center gap-2 text-calm-800" aria-label="Hoshiyar">
        <ShieldIcon size={32} />
        <span className="text-3xl font-extrabold tracking-tight">Hoshiyar</span>
      </Link>
      <div className="flex items-center gap-1">
        <StatusPill status={status} />
        {onHistory && (
          <button type="button" onClick={onHistory} aria-label={t.openHistory} className="flex h-12 w-12 items-center justify-center rounded-full text-calm-800 hover:bg-calm-100">
            <ClockIcon size={28} />
          </button>
        )}
        {onSettings && (
          <button type="button" onClick={onSettings} aria-label={t.openSettings} className="flex h-12 w-12 items-center justify-center rounded-full text-calm-800 hover:bg-calm-100">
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
