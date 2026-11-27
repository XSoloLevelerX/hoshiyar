"use client";

import { useEffect, useState } from "react";
import type { Language } from "@/core";
import { useCheck } from "@/hooks/useCheck";
import { useOnline, useStatus } from "@/hooks/useStatus";
import { FlowRouter } from "./FlowRouter";
import { I18nProvider } from "./I18nProvider";
import { StatusPill } from "./Header";
import { ShieldIcon } from "./icons";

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
      <div className="mx-auto flex min-h-screen max-w-xl flex-col">
        <header className="flex items-center justify-between gap-2 border-b border-calm-100 bg-white px-4 py-2">
          <span className="flex items-center gap-2 text-calm-800">
            <ShieldIcon size={28} />
            <span className="text-2xl font-extrabold">Hoshiyar</span>
          </span>
          <StatusPill status={status} />
        </header>
        <main className="flex flex-1 flex-col">
          <FlowRouter check={check} status={status} online={online} typing={typing} onTyping={setTyping} contacts={[]} userName="" />
        </main>
      </div>
    </I18nProvider>
  );
}
