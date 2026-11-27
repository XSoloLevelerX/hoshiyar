"use client";

import type { KeyboardEvent, PointerEvent } from "react";
import { MAX_DURATION_MS } from "@/core";
import { useI18n } from "./I18nProvider";
import { MicIcon } from "./icons";

interface HoldButtonProps {
  active: boolean;
  level: number;
  seconds: number;
  disabled?: boolean;
  onStart: () => void;
  onEnd: () => void;
}

/** Giant hold-to-talk button: pointer (touch/mouse) or keyboard (hold Space or Enter). */
export function HoldButton({ active, level, seconds, disabled, onStart, onEnd }: HoldButtonProps) {
  const { t } = useI18n();
  const maxSeconds = MAX_DURATION_MS / 1000;

  const down = (e: PointerEvent<HTMLButtonElement>) => {
    if (disabled) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    onStart();
  };
  const up = () => {
    if (active) onEnd();
  };
  const keyDown = (e: KeyboardEvent<HTMLButtonElement>) => {
    if ((e.key === " " || e.key === "Enter") && !e.repeat && !disabled) {
      e.preventDefault();
      onStart();
    }
  };
  const keyUp = (e: KeyboardEvent<HTMLButtonElement>) => {
    if (e.key === " " || e.key === "Enter") {
      e.preventDefault();
      up();
    }
  };

  return (
    <div className="relative flex items-center justify-center py-6">
      {!active && <span className="absolute h-56 w-56 animate-breathe rounded-full bg-calm-600/20" aria-hidden="true" />}
      {active && (
        <>
          <span className="absolute h-56 w-56 animate-pulsering rounded-full bg-red-500/40" aria-hidden="true" />
          <span
            className="absolute h-56 w-56 rounded-full bg-red-500/30 transition-transform duration-75"
            style={{ transform: `scale(${1 + level * 0.55})` }}
            aria-hidden="true"
          />
        </>
      )}
      <button
        type="button"
        className={`hold-button relative z-10 flex h-56 w-56 flex-col items-center justify-center gap-2 rounded-full text-center text-2xl font-extrabold leading-tight text-white shadow-xl ring-8 transition ${
          active ? "scale-105 bg-gradient-to-b from-red-600 to-red-800 ring-red-200" : "bg-gradient-to-b from-calm-600 to-calm-800 ring-calm-100 hover:from-calm-700"
        } disabled:opacity-60`}
        aria-label={t.micHoldLabel}
        aria-pressed={active}
        disabled={disabled}
        onPointerDown={down}
        onPointerUp={up}
        onPointerCancel={up}
        onKeyDown={keyDown}
        onKeyUp={keyUp}
        onContextMenu={(e) => e.preventDefault()}
      >
        <MicIcon size={56} />
        <span className="px-4">{active ? t.holdActive : t.holdToTalk}</span>
        {active && (
          <span className="text-lg font-semibold tabular-nums" aria-hidden="true">
            {seconds}/{maxSeconds} {t.secondsLabel}
          </span>
        )}
      </button>
      {active && (
        <div
          className="absolute -bottom-1 z-10 h-4 w-56 overflow-hidden rounded-full bg-stone-200"
          role="meter"
          aria-label={t.levelLabel}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(level * 100)}
        >
          <div className="h-full rounded-full bg-red-600 transition-[width] duration-75" style={{ width: `${Math.max(4, level * 100)}%` }} />
        </div>
      )}
    </div>
  );
}
