"use client";

import { useRef, useState } from "react";
import { HELPLINE } from "@/core";
import type { ServiceStatus } from "@/hooks/useStatus";
import { useI18n } from "./I18nProvider";
import { HoldButton } from "./HoldButton";
import { KeyboardIcon, PhoneIcon, UploadIcon } from "./icons";
import { Button, KeyBadge } from "./ui";

interface HomeViewProps {
  status: ServiceStatus;
  recording: boolean;
  level: number;
  seconds: number;
  interim: string;
  online: boolean;
  startInTyping?: boolean;
  onStart: () => void;
  onEnd: () => void;
  onSubmitText: (text: string) => void;
  onSubmitFile: (file: File) => void;
}

export function HomeView({ status, recording, level, seconds, interim, online, startInTyping = false, onStart, onEnd, onSubmitText, onSubmitFile }: HomeViewProps) {
  const { t } = useI18n();
  const [typing, setTyping] = useState(startInTyping);
  const [text, setText] = useState("");
  const fileInput = useRef<HTMLInputElement>(null);

  return (
    <div className="flex flex-col items-center gap-4 px-5 py-6">
      {!online && <OfflineRules />}

      <p className="text-center text-xl text-calm-800">{t.holdHint}</p>
      <HoldButton active={recording} level={level} seconds={seconds} onStart={onStart} onEnd={onEnd} />
      <p className="min-h-[2.5rem] text-center text-lg text-stone-700" aria-live="polite">
        {recording ? (interim ? interim : t.holdRelease) : ""}
      </p>

      <div className="flex w-full flex-col gap-3">
        <input
          ref={fileInput}
          type="file"
          accept="audio/*"
          className="sr-only"
          tabIndex={-1}
          aria-hidden="true"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) onSubmitFile(file);
            e.target.value = "";
          }}
        />
        <Button variant="secondary" disabled={!status.stt} onClick={() => fileInput.current?.click()} aria-disabled={!status.stt} className="w-full">
          <UploadIcon size={28} />
          {t.uploadVoice}
          {!status.stt && <KeyBadge label={t.keyNotSet} />}
        </Button>

        {!typing ? (
          <Button variant="secondary" onClick={() => setTyping(true)} className="w-full">
            <KeyboardIcon size={28} />
            {t.typeInstead}
          </Button>
        ) : (
          <form
            className="flex flex-col gap-3 rounded-3xl bg-white p-4 ring-1 ring-calm-100"
            onSubmit={(e) => {
              e.preventDefault();
              if (text.trim()) onSubmitText(text);
            }}
          >
            <label htmlFor="type-input" className="text-xl font-semibold text-calm-800">
              {t.typeInstead}
            </label>
            <textarea
              id="type-input"
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder={t.typePlaceholder}
              rows={4}
              maxLength={2000}
              className="w-full rounded-2xl border-2 border-calm-600 p-4 text-xl"
            />
            <Button type="submit" disabled={!text.trim()} className="w-full">
              {t.checkText}
            </Button>
          </form>
        )}
      </div>
    </div>
  );
}

/** Shown when the phone has no internet: the helpline and three golden rules still work. */
export function OfflineRules() {
  const { t } = useI18n();
  return (
    <section className="w-full rounded-3xl bg-amber-100 p-5 ring-2 ring-amber-500" aria-live="polite">
      <h2 className="text-2xl font-extrabold text-stone-900">{t.offlineTitle}</h2>
      <p className="mt-1 text-lg text-stone-800">{t.offlineHint}</p>
      <ol className="my-3 list-decimal space-y-1 pl-6 text-xl font-semibold text-stone-900">
        <li>{t.rule1}</li>
        <li>{t.rule2}</li>
        <li>{t.rule3}</li>
      </ol>
      <a href={`tel:${HELPLINE}`} className="inline-flex min-h-[56px] w-full items-center justify-center gap-3 rounded-2xl bg-stone-900 px-6 py-3 text-2xl font-extrabold text-white">
        <PhoneIcon size={28} />
        {t.call1930}
      </a>
    </section>
  );
}
