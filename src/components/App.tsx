"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useCheck } from "@/hooks/useCheck";
import { useSettings, useHistory } from "@/hooks/useStorage";
import { useOnline, useStatus } from "@/hooks/useStatus";
import type { ClientResult } from "@/lib/classifyClient";
import { initInstallPrompt } from "@/lib/install";
import { FlowRouter } from "./FlowRouter";
import { Footer, Header } from "./Header";
import { HistoryView } from "./HistoryView";
import { I18nProvider } from "./I18nProvider";
import { Intro } from "./Intro";
import { Onboarding } from "./Onboarding";
import { SettingsView } from "./SettingsView";

type View = "home" | "history" | "settings";

/** The main screen: onboarding on first launch, then home / history / settings. */
export function App() {
  const { settings, ready, update } = useSettings();
  const history = useHistory();
  const status = useStatus();
  const online = useOnline();
  const [view, setView] = useState<View>("home");
  const [typing, setTyping] = useState(false);

  useEffect(() => initInstallPrompt(), []);

  const onChecked = useCallback(
    (result: ClientResult) => {
      history.add({
        id: crypto.randomUUID(),
        at: new Date().toISOString(),
        category: result.category,
        risk: result.risk,
        advice: result.advice,
        language: settings.language,
        redFlags: result.redFlags,
      });
    },
    [history, settings.language],
  );

  const check = useCheck({ language: settings.language, status, onChecked });
  const scroller = useRef<HTMLDivElement>(null);

  // A new screen starts at the top, whether the page or the app card (on wide screens) is scrolling.
  useEffect(() => {
    scroller.current?.scrollTo({ top: 0 });
    window.scrollTo({ top: 0 });
  }, [view, check.phase.kind]);

  const goHome = () => {
    check.reset();
    setTyping(false);
    setView("home");
  };

  return (
    <I18nProvider language={settings.language}>
      <div className="page-glow min-h-dvh">
        <div className="mx-auto max-w-6xl lg:grid lg:min-h-dvh lg:grid-cols-[minmax(0,1fr)_448px] lg:items-center lg:gap-14 lg:px-10 lg:py-8 standalone:block standalone:max-w-xl standalone:p-0">
          <Intro />
          <div
            ref={scroller}
            className="mx-auto flex min-h-dvh w-full max-w-xl flex-col bg-bg lg:h-[calc(100dvh-4rem)] lg:max-h-[940px] lg:min-h-0 lg:overflow-y-auto lg:overscroll-contain lg:rounded-[44px] lg:shadow-device lg:ring-1 lg:ring-ink/10 standalone:h-auto standalone:max-h-none standalone:min-h-dvh standalone:overflow-visible standalone:rounded-none standalone:shadow-none standalone:ring-0"
          >
            <Header onHome={goHome} onSettings={ready && settings.onboarded ? () => setView("settings") : undefined} onHistory={ready && settings.onboarded ? () => setView("history") : undefined} />
            <main className="flex flex-1 flex-col">
              {!ready ? null : !settings.onboarded ? (
                <Onboarding settings={settings} onLanguage={(language) => update({ language })} onFinish={update} />
              ) : view === "history" ? (
                <HistoryView items={history.items} serverTts={status.tts} onRemove={history.remove} onClear={history.clear} onBack={goHome} />
              ) : view === "settings" ? (
                <SettingsView settings={settings} status={status} onSave={update} onBack={goHome} />
              ) : (
                <FlowRouter
                  check={check}
                  status={status}
                  online={online}
                  typing={typing}
                  onTyping={setTyping}
                  contacts={settings.contacts}
                  userName={settings.name}
                />
              )}
            </main>
            {ready && settings.onboarded && view === "home" && check.phase.kind !== "result" && <Footer />}
          </div>
        </div>
      </div>
    </I18nProvider>
  );
}
