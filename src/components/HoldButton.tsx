"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { MAX_DURATION_MS } from "@/core";
import { useI18n } from "./I18nProvider";
import { MicIcon } from "./icons";

const BARS = 28;
/** Bars barely move below this level, so we fall back to an idle wave (e.g. Android, where levels are not measured). */
const QUIET = 0.02;

interface HoldButtonProps {
  active: boolean;
  level: number;
  seconds: number;
  disabled?: boolean;
  onStart: () => void;
  onEnd: () => void;
}

function isTypingTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  return target.isContentEditable || ["INPUT", "TEXTAREA", "SELECT", "BUTTON", "A"].includes(target.tagName);
}

/**
 * Hold-to-talk in the style of a dictation "flow bar": a big round mic at rest that turns into
 * a dark pill with a live waveform while held. Works with touch, mouse, and holding Space
 * anywhere on the page (or Space/Enter on the button itself).
 */
export function HoldButton({ active, level, seconds, disabled, onStart, onEnd }: HoldButtonProps) {
  const hintId = useId();
  const { t } = useI18n();
  const maxSeconds = MAX_DURATION_MS / 1000;
  const [history, setHistory] = useState<number[]>(() => Array<number>(BARS).fill(0));
  const latest = useRef({ active, disabled, onStart, onEnd });
  latest.current = { active, disabled, onStart, onEnd };

  // Scrolling waveform: newest level on the right.
  useEffect(() => {
    if (!active) {
      setHistory(Array<number>(BARS).fill(0));
      return;
    }
    setHistory((prev) => [...prev.slice(1), level]);
  }, [level, active]);

  // Hold Space anywhere (not while typing or on another control), like a dictation hotkey.
  useEffect(() => {
    const down = (e: globalThis.KeyboardEvent) => {
      if (e.key !== " " || e.repeat || isTypingTarget(e.target) || latest.current.disabled) return;
      e.preventDefault();
      latest.current.onStart();
    };
    const up = (e: globalThis.KeyboardEvent) => {
      if (e.key !== " " || isTypingTarget(e.target)) return;
      e.preventDefault();
      if (latest.current.active) latest.current.onEnd();
    };
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    return () => {
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
    };
  }, []);

  const pointerDown = (e: PointerEvent<HTMLButtonElement>) => {
    if (disabled) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    onStart();
  };
  const release = () => {
    if (active) onEnd();
  };
  const keyDown = (e: KeyboardEvent<HTMLButtonElement>) => {
    if ((e.key === " " || e.key === "Enter") && !e.repeat && !disabled) {
      e.preventDefault();
      e.stopPropagation();
      onStart();
    }
  };
  const keyUp = (e: KeyboardEvent<HTMLButtonElement>) => {
    if (e.key === " " || e.key === "Enter") {
      e.preventDefault();
      e.stopPropagation();
      release();
    }
  };

  const measured = history.some((v) => v > QUIET);

  return (
    <div className="relative flex h-64 w-full items-center justify-center">
      {!active && (
        <>
          <span className="pointer-events-none absolute h-52 w-52 animate-halo rounded-full bg-accent/25" aria-hidden="true" />
          <span className="pointer-events-none absolute h-52 w-52 animate-halo rounded-full bg-accent/20 [animation-delay:1.4s]" aria-hidden="true" />
        </>
      )}
      <button
        type="button"
        className={`hold-button relative z-10 flex items-center justify-center bg-ink text-bg transition-all duration-300 ease-out disabled:opacity-50 ${
          active
            ? "h-24 w-full max-w-sm gap-4 rounded-full px-6 shadow-lift ring-4 ring-accent/30"
            : "h-52 w-52 flex-col gap-2 rounded-full shadow-[0_24px_50px_-16px_rgb(var(--ink)/0.55)] ring-[10px] ring-surface hover:scale-[1.02] active:scale-[0.97]"
        }`}
        aria-label={active ? t.holdRelease : undefined}
        aria-describedby={hintId}
        aria-pressed={active}
        disabled={disabled}
        onPointerDown={pointerDown}
        onPointerUp={release}
        onPointerCancel={release}
        onKeyDown={keyDown}
        onKeyUp={keyUp}
        onContextMenu={(e) => e.preventDefault()}
      >
        {/* Soft top highlight so the button reads as something to press. */}
        {!active && <span className="pointer-events-none absolute inset-0 rounded-full bg-gradient-to-b from-white/15 to-transparent" aria-hidden="true" />}
        {active ? (
          <>
            <span className="flex h-3 w-3 shrink-0 animate-pulse rounded-full bg-red-500" aria-hidden="true" />
            <span className="flex h-14 flex-1 items-center justify-center gap-[3px]" role="meter" aria-label={t.levelLabel} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(level * 100)}>
              {history.map((v, i) => (
                <span
                  key={i}
                  className={`w-[4px] rounded-full bg-bg/90 ${measured ? "transition-[height] duration-75" : "animate-wave"}`}
                  style={measured ? { height: `${Math.max(8, Math.min(100, v * 160))}%` } : { height: "30%", animationDelay: `${(i % 7) * 90}ms` }}
                />
              ))}
            </span>
            <span className="shrink-0 text-base font-semibold tabular-nums text-bg/70" aria-hidden="true">
              {seconds}/{maxSeconds}
            </span>
          </>
        ) : (
          <>
            <MicIcon size={60} strokeWidth={1.75} />
            <span className="max-w-[10rem] px-2 text-center font-display text-lg font-semibold leading-tight text-bg/90">{t.holdToTalk}</span>
          </>
        )}
      </button>
      <span id={hintId} className="sr-only">
        {t.micHoldLabel}
      </span>
    </div>
  );
}
