"use client";

import { useRef, useState } from "react";
import { HELPLINE } from "@/core";
import type { ServiceStatus } from "@/hooks/useStatus";
import { StatusPill } from "./Header";
import { useI18n } from "./I18nProvider";
import { HoldButton } from "./HoldButton";
import { KeyboardIcon, PhoneIcon, ShieldIcon, UploadIcon, WifiOffIcon } from "./icons";
import { Button, IconTile, KeyBadge, ListGroup, ListRowButton } from "./ui";

/** Same limit the server enforces on a check. */
const MAX_TYPED_CHARS = 2000;
const CHARS_WARN_AT = 200;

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
    <div className="flex flex-col items-center gap-6 px-5 pb-6 pt-5">
      {!online && <OfflineRules />}

      <div className="flex w-full flex-col items-center gap-4 text-center">
        <StatusPill status={status} />
        <div>
          <h1 className="text-[2.1rem] font-bold leading-tight">{userName.trim() ? fmt(t.greetingNamed, { name: userName.trim() }) : t.greeting}</h1>
          <p className="mx-auto mt-1.5 max-w-sm text-lg leading-snug text-muted">{t.holdHint}</p>
        </div>
      </div>

      <HoldButton active={recording} level={level} seconds={seconds} onStart={onStart} onEnd={onEnd} />

      <div className="-mt-3 w-full empty:hidden sm:min-h-[2rem]" aria-live="polite">
        {recording ? (
          <p className="animate-rise rounded-3xl bg-surface px-5 py-4 text-left text-2xl font-medium leading-snug shadow-card ring-1 ring-ink/[0.06]">
            {interim ? interim : <span className="text-muted">{t.holdRelease}</span>}
            <span className="ml-1 inline-block h-7 w-[3px] translate-y-1 animate-caret rounded-full bg-accent" aria-hidden="true" />
          </p>
        ) : (
          <p className="hidden text-center text-sm text-muted [@media(hover:hover)]:block">
            <kbd className="mr-1.5 rounded-md bg-surface px-2 py-0.5 font-sans text-xs font-semibold text-ink shadow-card ring-1 ring-ink/10">Space</kbd>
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
        {typing ? (
          <form
            className="flex animate-rise flex-col gap-3 rounded-4xl bg-surface p-4 shadow-card ring-1 ring-ink/[0.06]"
            onSubmit={(e) => {
              e.preventDefault();
              if (text.trim()) onSubmitText(text);
            }}
          >
            <label htmlFor="type-input" className="px-1 text-lg font-semibold">
              {t.typeInstead}
            </label>
            <textarea
              id="type-input"
              ref={typeBox}
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder={t.typePlaceholder}
              rows={4}
              maxLength={MAX_TYPED_CHARS}
              aria-describedby="type-count"
              className="w-full resize-none rounded-2xl bg-fill/70 p-4 text-lg leading-snug outline-none ring-1 ring-ink/10 placeholder:text-muted/80 focus:bg-surface focus:ring-2 focus:ring-accent"
            />
            <p id="type-count" className={`px-1 text-sm tabular-nums ${MAX_TYPED_CHARS - text.length <= CHARS_WARN_AT ? "font-semibold text-red-700 dark:text-red-400" : "text-muted"}`} aria-live="polite">
              {MAX_TYPED_CHARS - text.length <= CHARS_WARN_AT ? fmt(t.charsLeft, { n: String(MAX_TYPED_CHARS - text.length) }) : ""}
            </p>
            <div className="flex gap-2">
              <Button type="submit" disabled={!text.trim()} className="flex-1">
                {t.checkText}
              </Button>
              <Button variant="ghost" onClick={() => setTyping(false)}>
                {t.cancel}
              </Button>
            </div>
          </form>
        ) : (
          <ListGroup>
            <ListRowButton
              icon={
                <IconTile tone="accent">
                  <KeyboardIcon size={22} />
                </IconTile>
              }
              label={t.typeInstead}
              onClick={openTyping}
            />
            <ListRowButton
              icon={
                <IconTile>
                  <UploadIcon size={22} />
                </IconTile>
              }
              label={t.uploadVoice}
              trailing={status.stt ? undefined : <KeyBadge label={t.keyNotSet} />}
              onClick={() => {
                if (status.stt) fileInput.current?.click();
                else setNoteTip((v) => !v);
              }}
              aria-expanded={status.stt ? undefined : noteTip}
            />
          </ListGroup>
        )}
        {noteTip && !status.stt && (
          <div className="animate-rise rounded-3xl bg-fill p-4 text-base leading-relaxed" role="note">
            <p>{t.voiceNoteNeedsKey}</p>
            {!typing && (
              <Button variant="tinted" onClick={openTyping} className="mt-3 w-full">
                <KeyboardIcon size={22} />
                {t.typeInstead}
              </Button>
            )}
          </div>
        )}
      </div>

      {online && <SafetyCard />}
    </div>
  );
}

function HelplineButton({ solid = false }: { solid?: boolean }) {
  const { t } = useI18n();
  return (
    <a
      href={`tel:${HELPLINE}`}
      className={`inline-flex min-h-[56px] w-full items-center justify-center gap-2.5 rounded-2xl px-6 py-3 text-xl font-bold transition active:scale-[0.98] ${
        solid
          ? "bg-red-600 text-white shadow-lift hover:bg-red-700"
          : "bg-red-50 text-red-700 ring-1 ring-red-200 hover:bg-red-100 dark:bg-red-500/15 dark:text-red-200 dark:ring-red-500/30"
      }`}
    >
      <PhoneIcon size={24} />
      {t.call1930}
    </a>
  );
}

/** Always-visible safety net: the three golden rules and the helpline. */
function SafetyCard() {
  const { t } = useI18n();
  return (
    <section className="w-full rounded-4xl bg-surface p-5 shadow-card ring-1 ring-ink/[0.06]" aria-labelledby="rules-title">
      <h2 id="rules-title" className="flex items-center gap-2.5 text-xl font-bold">
        <ShieldIcon size={24} className="text-accent" />
        {t.rulesTitle}
      </h2>
      <ol className="my-4 flex flex-col gap-3">
        {[t.rule1, t.rule2, t.rule3].map((rule, i) => (
          <li key={rule} className="flex items-start gap-3 text-lg leading-snug">
            <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-ink text-sm font-bold text-bg" aria-hidden="true">
              {i + 1}
            </span>
            {rule}
          </li>
        ))}
      </ol>
      <p className="mb-2 text-sm font-semibold text-muted">{t.helplineLine}</p>
      <HelplineButton />
    </section>
  );
}

/** Shown when the phone has no internet: the helpline and three golden rules still work. */
export function OfflineRules() {
  const { t } = useI18n();
  return (
    <section className="w-full rounded-4xl bg-amber-50 p-5 ring-1 ring-amber-300 dark:bg-amber-400/10 dark:ring-amber-400/30" aria-live="polite">
      <h2 className="flex items-center gap-2.5 text-xl font-bold">
        <WifiOffIcon size={24} className="text-amber-700 dark:text-amber-300" />
        {t.offlineTitle}
      </h2>
      <p className="mt-1 text-base text-muted">{t.offlineHint}</p>
      <ol className="my-3 list-decimal space-y-1 pl-6 text-lg font-semibold">
        <li>{t.rule1}</li>
        <li>{t.rule2}</li>
        <li>{t.rule3}</li>
      </ol>
      <HelplineButton solid />
    </section>
  );
}
