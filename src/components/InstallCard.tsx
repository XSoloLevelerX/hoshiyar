"use client";

import { useEffect, useState } from "react";
import { currentInstallEnv, installPath, promptInstall, subscribeInstall, type InstallPath } from "@/lib/install";
import { useI18n } from "./I18nProvider";
import { Button } from "./ui";

/** Settings card that installs Hoshiyar as an app, or explains how on this device. */
export function InstallCard() {
  const { t } = useI18n();
  const [path, setPath] = useState<InstallPath | null>(null);

  useEffect(() => {
    const refresh = () => setPath(installPath(currentInstallEnv()));
    refresh();
    return subscribeInstall(refresh);
  }, []);

  if (path === null) return null;

  const hint: Record<Exclude<InstallPath, "prompt">, string> = {
    installed: t.installDone,
    ios: t.installIos,
    macSafari: t.installMacSafari,
    other: t.installOther,
  };

  return (
    <section className="flex flex-col gap-3" aria-labelledby="install-title">
      <h2 id="install-title" className="text-2xl font-bold">
        {t.installTitle}
      </h2>
      {path === "prompt" ? (
        <Button variant="secondary" className="w-full" onClick={() => void promptInstall()}>
          {t.installButton}
        </Button>
      ) : (
        <p className="text-lg text-stone-700" role="status">
          {hint[path]}
        </p>
      )}
    </section>
  );
}
