"use client";

import { useEffect, useState } from "react";
import type { Language } from "@/core";
import { useCheck } from "@/hooks/useCheck";
import { useOnline, useStatus } from "@/hooks/useStatus";
import { FlowRouter } from "./FlowRouter";
import { I18nProvider } from "./I18nProvider";
import { Logo, StatusPill } from "./Header";

/**
 * Minimal Hoshiyar for the partner widget iframe. It tells the host page only the risk and
 * category of a finished check (never the transcript) through postMessage.
 */
export function EmbedApp({ language }: { language: Language }) {
  const status = useStatus();
  const online = useOnline();
  const [typing, setTyping] = useState(false);
  const check = useCheck({ language, status });

  useEffect(() => {
    if (check.phase.kind !== "result" || window.parent === window) return;
    const { risk, category } = check.phase.result;
    window.parent.postMessage({ source: "hoshiyar", type: "check.completed", risk, category }, "*");
  }, [check.phase]);

  return (
    <I18nProvider language={language}>
      <div className="mx-auto flex min-h-dvh max-w-xl flex-col bg-bg">
        <header className="sticky top-0 z-20 flex items-center justify-between gap-2 border-b border-ink/[0.06] bg-bg/80 px-4 py-2 backdrop-blur-xl">
          <Logo />
          <StatusPill status={status} align="start" />
        </header>
        <main className="flex flex-1 flex-col">
          <FlowRouter check={check} status={status} online={online} typing={typing} onTyping={setTyping} contacts={[]} userName="" />
        </main>
      </div>
    </I18nProvider>
  );
}
