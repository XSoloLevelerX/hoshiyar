"use client";

import { useEffect } from "react";
import type { Phase, Problem } from "@/hooks/useCheck";
import { useSpeak } from "@/hooks/useSpeak";
import { useI18n } from "./I18nProvider";
import { SpinnerIcon } from "./icons";
import { Button } from "./ui";

/** "Listening…" then "Checking…", with the transcript big once we have it. */
export function WorkingView({ phase, onRedo }: { phase: Extract<Phase, { kind: "working" }>; onRedo: () => void }) {
  const { t } = useI18n();
  return (
    <div className="flex flex-col items-center gap-6 px-5 py-10 text-center" aria-live="polite">
      <SpinnerIcon size={72} className="text-calm-700" />
      <p className="text-4xl font-extrabold text-calm-800">{phase.stage === "listening" ? t.listening : t.checking}</p>
      {phase.transcript && <Transcript text={phase.transcript} onRedo={onRedo} />}
    </div>
  );
}

export function Transcript({ text, onRedo }: { text: string; onRedo: () => void }) {
  const { t } = useI18n();
  return (
    <div className="w-full rounded-3xl bg-white p-5 text-left shadow-sm ring-1 ring-calm-100">
      <p className="text-xl font-semibold text-calm-800">{t.youSaid}</p>
      <p className="my-2 text-3xl font-bold leading-snug">{text}</p>
      <Button variant="secondary" onClick={onRedo} className="mt-2 w-full">
        {t.redo}
      </Button>
    </div>
  );
}

const PROBLEM_TEXT: Record<Problem, "tooShort" | "tooNoisy" | "micDenied" | "micUnsupported" | "errorGeneric"> = {
  tooShort: "tooShort",
  tooNoisy: "tooNoisy",
  micDenied: "micDenied",
  unsupported: "micUnsupported",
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
    <div className="flex flex-col items-center gap-5 px-5 py-8 text-center" role="alert">
      <p className="rounded-3xl bg-amber-100 p-6 text-3xl font-bold leading-snug text-stone-900 ring-2 ring-amber-500">
        {message}
      </p>
      {transcript && (
        <p className="text-xl text-stone-700">
          <span className="font-semibold">{t.youSaid}</span> {transcript}
        </p>
      )}
      <Button onClick={onRetry} className="w-full">
        {t.tryAgain}
      </Button>
      <Button variant="secondary" onClick={onType} className="w-full">
        {t.typeInstead}
      </Button>
    </div>
  );
}
