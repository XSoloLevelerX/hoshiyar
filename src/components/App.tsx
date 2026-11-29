"use client";

import { useCallback, useEffect, useState } from "react";
import { useCheck } from "@/hooks/useCheck";
import { useSettings, useHistory } from "@/hooks/useStorage";
import { useOnline, useStatus } from "@/hooks/useStatus";
import type { ClientResult } from "@/lib/classifyClient";
import { initInstallPrompt } from "@/lib/install";
import { FlowRouter } from "./FlowRouter";
import { Footer, Header } from "./Header";
import { HistoryView } from "./HistoryView";
import { I18nProvider } from "./I18nProvider";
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

  const goHome = () => {
    check.reset();
    setTyping(false);
    setView("home");
  };

  return (
    <I18nProvider language={settings.language}>
      <div className="mx-auto flex min-h-screen max-w-xl flex-col">
        <Header status={status} onHome={goHome} onSettings={ready && settings.onboarded ? () => setView("settings") : undefined} onHistory={ready && settings.onboarded ? () => setView("history") : undefined} />
        <main className="flex flex-1 flex-col">
          {!ready ? null : !settings.onboarded ? (
            <Onboarding settings={settings} onLanguage={(language) => update({ language })} onFinish={update} />
          ) : view === "history" ? (
            <HistoryView items={history.items} serverTts={status.tts} onRemove={history.remove} onClear={history.clear} onBack={goHome} />
          ) : view === "settings" ? (
            <SettingsView settings={settings} onSave={update} onBack={goHome} />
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
        {view === "home" && <Footer />}
      </div>
    </I18nProvider>
  );
}
