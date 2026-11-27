"use client";

import { useRef, useState } from "react";
import { HELPLINE } from "@/core";
import type { ServiceStatus } from "@/hooks/useStatus";
import { useI18n } from "./I18nProvider";
import { HoldButton } from "./HoldButton";
import { KeyboardIcon, PhoneIcon, ShieldIcon, UploadIcon } from "./icons";
import { Button, KeyBadge } from "./ui";

interface HomeViewProps {
  status: ServiceStatus;
  recording: boolean;
  level: number;
  seconds: number;
  interim: string;
  online: boolean;
  userName?: string;
  startInTyping?: boolean;
  onStart: () => void;
  onEnd: () => void;
  onSubmitText: (text: string) => void;
  onSubmitFile: (file: File) => void;
}

export function HomeView({
  status,
  recording,
  level,
  seconds,
  interim,
  online,
  userName = "",
  startInTyping = false,
  onStart,
  onEnd,
  onSubmitText,
  onSubmitFile,
}: HomeViewProps) {
  const { t, fmt } = useI18n();
  const [typing, setTyping] = useState(startInTyping);
  const [text, setText] = useState("");
  const [noteTip, setNoteTip] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);
  const typeBox = useRef<HTMLTextAreaElement>(null);

  const openTyping = () => {
    setTyping(true);
    // Focus after the form renders so the keyboard opens straight away.
    setTimeout(() => typeBox.current?.focus(), 0);
  };

  return (
    <div className="flex flex-col items-center gap-5 px-5 pb-4 pt-6">
      {!online && <OfflineRules />}

      <div className="w-full text-center">
        <h1 className="text-4xl font-extrabold text-calm-800">{userName.trim() ? fmt(t.greetingNamed, { name: userName.trim() }) : t.greeting}</h1>
        <p className="mt-2 text-xl text-stone-700">{t.holdHint}</p>
      </div>

      <HoldButton active={recording} level={level} seconds={seconds} onStart={onStart} onEnd={onEnd} />

      <div className="min-h-[2.5rem] w-full" aria-live="polite">
        {recording ? (
          <p className="rounded-3xl bg-white px-6 py-5 text-left text-3xl font-semibold leading-snug text-ink shadow-sm ring-1 ring-calm-100">
            {interim ? interim : <span className="text-stone-500">{t.holdRelease}</span>}
            <span className="ml-1 inline-block h-8 w-[3px] translate-y-1 animate-caret bg-violet-500" aria-hidden="true" />
          </p>
        ) : (
          <p className="hidden items-center justify-center gap-2 text-base text-stone-600 sm:flex">
            <kbd className="rounded-lg border border-b-4 border-calm-100 bg-white px-3 py-1 font-sans text-sm font-semibold text-ink shadow-sm">Space</kbd>
            {t.keyboardHint}
          </p>
        )}
      </div>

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
        <Button
          variant="secondary"
          onClick={() => {
            if (status.stt) fileInput.current?.click();
            else setNoteTip((v) => !v);
          }}
          aria-expanded={status.stt ? undefined : noteTip}
          className="w-full"
        >
          <UploadIcon size={28} />
          <span className="whitespace-nowrap">{t.uploadVoice}</span>
          {!status.stt && <KeyBadge label={t.keyNotSet} />}
        </Button>
        {noteTip && !status.stt && (
          <div className="rounded-2xl bg-calm-100 p-4 text-lg" role="note">
            <p>{t.voiceNoteNeedsKey}</p>
            <Button variant="ghost" onClick={openTyping} className="mt-1 w-full">
              <KeyboardIcon size={26} />
              {t.typeInstead}
            </Button>
          </div>
        )}

        {!typing ? (
          <Button variant="secondary" onClick={openTyping} className="w-full">
            <KeyboardIcon size={28} />
            {t.typeInstead}
          </Button>
        ) : (
          <form
            className="flex flex-col gap-3 rounded-3xl bg-white p-4 shadow-sm ring-1 ring-calm-100"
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
              ref={typeBox}
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder={t.typePlaceholder}
              rows={4}
              maxLength={2000}
              className="w-full rounded-2xl border-2 border-calm-600 p-4 text-xl"
            />
            <div className="flex gap-3">
              <Button type="submit" disabled={!text.trim()} className="flex-1">
                {t.checkText}
              </Button>
              <Button variant="ghost" onClick={() => setTyping(false)}>
                {t.cancel}
              </Button>
            </div>
          </form>
        )}
      </div>

      {online && <SafetyCard />}
    </div>
  );
}

function HelplineButton({ dark = false }: { dark?: boolean }) {
  const { t } = useI18n();
  return (
    <a
      href={`tel:${HELPLINE}`}
      className={`inline-flex min-h-[56px] w-full items-center justify-center gap-3 rounded-2xl px-6 py-3 text-2xl font-extrabold ${
        dark ? "bg-stone-900 text-white" : "border-2 border-red-700 bg-white text-red-800 hover:bg-red-50"
      }`}
    >
      <PhoneIcon size={28} />
      {t.call1930}
    </a>
  );
}

/** Always-visible safety net: the three golden rules and the helpline. */
function SafetyCard() {
  const { t } = useI18n();
  return (
    <section className="w-full rounded-3xl bg-white p-5 shadow-sm ring-1 ring-calm-100" aria-labelledby="rules-title">
      <h2 id="rules-title" className="flex items-center gap-2 text-2xl font-extrabold text-calm-800">
        <ShieldIcon size={28} />
        {t.rulesTitle}
      </h2>
      <ol className="my-3 list-decimal space-y-1 pl-7 text-xl text-stone-900">
        <li>{t.rule1}</li>
        <li>{t.rule2}</li>
        <li>{t.rule3}</li>
      </ol>
      <p className="mb-2 text-base font-semibold text-stone-600">{t.helplineLine}</p>
      <HelplineButton />
    </section>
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
      <HelplineButton dark />
    </section>
  );
}
