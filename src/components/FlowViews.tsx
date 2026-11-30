"use client";

import { useEffect } from "react";
import type { Phase, Problem } from "@/hooks/useCheck";
import { useSpeak } from "@/hooks/useSpeak";
import { useI18n } from "./I18nProvider";
import { SpinnerIcon, TriangleAlertIcon } from "./icons";
import { Button } from "./ui";

/** "Listening…" then "Checking…", with the transcript big once we have it. */
export function WorkingView({ phase, onRedo }: { phase: Extract<Phase, { kind: "working" }>; onRedo: () => void }) {
  const { t } = useI18n();
  return (
    <div className="flex flex-1 flex-col items-center gap-6 px-5 py-12 text-center" aria-live="polite">
      <span className="flex h-24 w-24 items-center justify-center rounded-full bg-surface shadow-card ring-1 ring-ink/[0.06]">
        <SpinnerIcon size={44} className="text-accent" />
      </span>
      <p className="font-display text-3xl font-bold">{phase.stage === "listening" ? t.listening : t.checking}</p>
      {phase.transcript && <Transcript text={phase.transcript} onRedo={onRedo} />}
    </div>
  );
}

export function Transcript({ text, onRedo }: { text: string; onRedo: () => void }) {
  const { t } = useI18n();
  return (
    <div className="w-full animate-rise rounded-4xl bg-surface p-5 text-left shadow-card ring-1 ring-ink/[0.06]">
      <p className="text-sm font-semibold text-muted">{t.youSaid}</p>
      <p className="my-2 text-2xl font-medium leading-snug">&ldquo;{text}&rdquo;</p>
      <Button variant="secondary" onClick={onRedo} className="mt-2 w-full">
        {t.redo}
      </Button>
    </div>
  );
}

const PROBLEM_TEXT: Record<Problem, "tooShort" | "tooNoisy" | "micDenied" | "micUnsupported" | "errAudioTooLong" | "errAudioInvalid" | "errorGeneric"> = {
  tooShort: "tooShort",
  tooNoisy: "tooNoisy",
  micDenied: "micDenied",
  unsupported: "micUnsupported",
  audioTooLong: "errAudioTooLong",
  audioInvalid: "errAudioInvalid",
  error: "errorGeneric",
};

/** We refuse to guess from bad audio: say so plainly and offer another try or typing. */
export function ProblemView({
  problem,
  transcript,
  serverTts,
  onRetry,
  onType,
}: {
  problem: Problem;
  transcript: string;
  serverTts: boolean;
  onRetry: () => void;
  onType: () => void;
}) {
  const { t, language } = useI18n();
  const { speak } = useSpeak(serverTts);
  const message = t[PROBLEM_TEXT[problem]];

  // Say it as well as show it: the user may not be looking at the screen.
  useEffect(() => {
    void speak(message, language);
  }, [message, language, speak]);

  return (
    <div className="flex flex-col gap-4 px-5 py-8" role="alert">
      <div className="flex animate-rise flex-col items-center gap-4 rounded-4xl bg-amber-50 p-6 text-center ring-1 ring-amber-300 dark:bg-amber-400/10 dark:ring-amber-400/30">
        <span className="flex h-16 w-16 items-center justify-center rounded-full bg-amber-400 text-stone-950">
          <TriangleAlertIcon size={34} />
        </span>
        <p className="font-display text-2xl font-bold leading-snug">{message}</p>
        {transcript && (
          <p className="text-lg text-muted">
            <span className="font-semibold">{t.youSaid}</span> {transcript}
          </p>
        )}
      </div>
      <Button onClick={onRetry} className="w-full">
        {t.tryAgain}
      </Button>
      <Button variant="secondary" onClick={onType} className="w-full">
        {t.typeInstead}
      </Button>
    </div>
  );
}
