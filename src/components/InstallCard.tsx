"use client";

import { useEffect, useState } from "react";
import { currentInstallEnv, installPath, promptInstall, subscribeInstall, type InstallPath } from "@/lib/install";
import { useI18n } from "./I18nProvider";
import { CheckIcon, DownloadIcon } from "./icons";
import { Button, IconTile } from "./ui";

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
    <section className="flex flex-col gap-4 rounded-4xl bg-surface p-5 shadow-card ring-1 ring-ink/[0.06]" aria-labelledby="install-title">
      <div className="flex items-center gap-3">
        <IconTile tone={path === "installed" ? "green" : "accent"}>{path === "installed" ? <CheckIcon size={22} /> : <DownloadIcon size={22} />}</IconTile>
        <h2 id="install-title" className="text-xl font-bold leading-snug">
          {t.installTitle}
        </h2>
      </div>
      {path === "prompt" ? (
        <Button variant="tinted" className="w-full" onClick={() => void promptInstall()}>
          {t.installButton}
        </Button>
      ) : (
        <p className="text-base leading-relaxed text-muted" role="status">
          {hint[path]}
        </p>
      )}
    </section>
  );
}
