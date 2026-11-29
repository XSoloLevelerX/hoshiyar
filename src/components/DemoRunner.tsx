"use client";

import { useState } from "react";
import { DEFAULT_NOISE_SEED, LANGUAGES, simulateNoise, type Language } from "@/core";
import { SAMPLES, SAFE_SAMPLES, SCAM_SAMPLES, type Sample } from "@/core/samples";
import { useCheck } from "@/hooks/useCheck";
import { useSettings } from "@/hooks/useStorage";
import { useStatus } from "@/hooks/useStatus";
import { classifyTranscript, type ClientResult } from "@/lib/classifyClient";
import { LANGUAGE_NATIVE_NAMES } from "@/i18n";
import { FlowRouter } from "./FlowRouter";
import { I18nProvider } from "./I18nProvider";
import { StatusPill } from "./Header";
import { ChevronRightIcon } from "./icons";
import { SiteHeader } from "./SiteHeader";
import { Button } from "./ui";

interface Row {
  sample: Sample;
  clean: ClientResult;
  noisy: ClientResult;
  noisyText: string;
}

/** Samples checked at once; keys mode makes two real LLM calls per sample. */
const RUN_CONCURRENCY = 4;

const isScam = (s: Sample) => s.expectedRisk === "scam";
const caught = (r: ClientResult) => r.risk !== "low";

function cleanPass(row: Row): boolean {
  return isScam(row.sample) ? caught(row.clean) && row.clean.category === row.sample.expectedCategory : row.clean.risk === "low";
}
/** Noisy safe calls may go amber (we never guess from garbled text); they fail only if marked red. */
function noisyPass(row: Row): boolean {
  return isScam(row.sample) ? caught(row.noisy) : row.noisy.risk !== "high";
}

function noisyLabel(row: Row): string {
  if (!noisyPass(row)) return "✗ fail";
  return !isScam(row.sample) && row.noisy.risk === "medium" ? "✓ cautious" : "✓ pass";
}

const short = (r: ClientResult) => `${r.category} / ${r.risk}`;

function DemoInner({ language, onLanguage }: { language: Language; onLanguage: (l: Language) => void }) {
  const status = useStatus();
  const { settings } = useSettings();
  const [noise, setNoise] = useState(false);
  const [rows, setRows] = useState<Row[] | null>(null);
  const [running, setRunning] = useState(false);
  const [progress, setProgress] = useState(0);
  const [typing, setTyping] = useState(false);
  const check = useCheck({ language, status });

  const runOne = (s: Sample) => {
    window.scrollTo({ top: 0, behavior: "smooth" });
    void check.submitText(noise ? simulateNoise(s.text, DEFAULT_NOISE_SEED) : s.text);
  };

  const runAll = async () => {
    setRunning(true);
    setProgress(0);
    const opts = { llm: status.llm, lowQuality: false };
    const runSample = async (sample: Sample): Promise<Row> => {
      const noisyText = simulateNoise(sample.text, DEFAULT_NOISE_SEED);
      const [clean, noisy] = await Promise.all([
        classifyTranscript(sample.text, language, opts),
        classifyTranscript(noisyText, language, opts),
      ]);
      return { sample, clean, noisy, noisyText };
    };
    const out: Row[] = [];
    for (let i = 0; i < SAMPLES.length; i += RUN_CONCURRENCY) {
      out.push(...(await Promise.all(SAMPLES.slice(i, i + RUN_CONCURRENCY).map(runSample))));
      setProgress(out.length);
    }
    setRows(out);
    setRunning(false);
  };

  const summary = rows
    ? (() => {
        const scams = rows.filter((r) => isScam(r.sample));
        const safes = rows.filter((r) => !isScam(r.sample));
        return {
          scamsCaught: scams.filter(cleanPass).length,
          scamTotal: scams.length,
          falseAlarms: safes.filter((r) => r.clean.risk !== "low").length,
          safeTotal: safes.length,
          noisyCaught: scams.filter(noisyPass).length,
        };
      })()
    : null;

  const stats = summary
    ? [
        { label: "Scams caught", value: `${summary.scamsCaught}/${summary.scamTotal}` },
        { label: "False alarms", value: `${summary.falseAlarms}/${summary.safeTotal}` },
        { label: "Caught with noise", value: `${summary.noisyCaught}/${summary.scamTotal}` },
      ]
    : [];

  return (
    <main className="mx-auto flex max-w-5xl flex-col gap-8 px-5 pb-20 pt-10">
      <div className="flex max-w-3xl flex-col gap-3">
        <p className="text-sm font-semibold uppercase tracking-wider text-accent">Demo &amp; accuracy</p>
        <h1 className="text-[2.6rem] font-bold leading-[1.08] sm:text-[3.2rem]">Try it on real scam scripts</h1>
        <p className="text-xl leading-relaxed text-muted">
          {SCAM_SAMPLES.length} scam and {SAFE_SAMPLES.length} safe sample transcripts. Tap one to see the full result card with spoken advice, or run them all.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-x-5 gap-y-3 rounded-4xl bg-surface p-4 shadow-card ring-1 ring-ink/[0.06]">
        <StatusPill status={status} align="start" />
        <label className="flex min-h-[48px] cursor-pointer items-center gap-3 text-base font-semibold">
          <input type="checkbox" role="switch" checked={noise} onChange={(e) => setNoise(e.target.checked)} className="peer sr-only" />
          <span
            className="relative h-8 w-[52px] shrink-0 rounded-full bg-ink/15 transition peer-checked:bg-emerald-500 peer-focus-visible:outline peer-focus-visible:outline-[3px] peer-focus-visible:outline-offset-2 peer-focus-visible:outline-accent after:absolute after:left-[3px] after:top-[3px] after:h-[26px] after:w-[26px] after:rounded-full after:bg-white after:shadow after:transition peer-checked:after:translate-x-5"
            aria-hidden="true"
          />
          Noise (garbled transcript, seed {DEFAULT_NOISE_SEED})
        </label>
        <label className="flex items-center gap-2 text-base font-semibold">
          Reply in
          <select
            value={language}
            onChange={(e) => onLanguage(e.target.value as Language)}
            className="min-h-[44px] rounded-xl bg-fill/70 px-3 text-base outline-none ring-1 ring-ink/10 focus:ring-2 focus:ring-accent"
          >
            {LANGUAGES.map((l) => (
              <option key={l} value={l}>
                {LANGUAGE_NATIVE_NAMES[l]}
              </option>
            ))}
          </select>
        </label>
        <Button onClick={() => void runAll()} disabled={running} className="ml-auto min-h-[48px] text-base">
          {running ? `Running… ${progress}/${SAMPLES.length}` : "Run all"}
        </Button>
      </div>

      {summary && (
        <div className="grid gap-3 sm:grid-cols-3" role="status" aria-live="polite">
          <p className="sr-only" data-testid="summary">
            Scams caught: {summary.scamsCaught}/{summary.scamTotal} · False alarms: {summary.falseAlarms}/{summary.safeTotal} · Noisy: {summary.noisyCaught}/{summary.scamTotal}
          </p>
          {stats.map((s) => (
            <div key={s.label} className="rounded-4xl bg-surface p-5 shadow-card ring-1 ring-ink/[0.06]" aria-hidden="true">
              <p className="font-display text-4xl font-bold tabular-nums">{s.value}</p>
              <p className="mt-1 text-base font-medium text-muted">{s.label}</p>
            </div>
          ))}
        </div>
      )}

      {check.phase.kind !== "idle" && (
        <div className="mx-auto w-full max-w-xl">
          <FlowRouter
            check={check}
            status={status}
            online
            typing={typing}
            onTyping={setTyping}
            contacts={settings.contacts}
            userName={settings.name}
            inline
          />
        </div>
      )}

      <section className="flex flex-col gap-4">
        <h2 className="text-[1.75rem] font-bold">Samples</h2>
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {SAMPLES.map((s, i) => (
            <li key={s.id}>
              <button
                type="button"
                onClick={() => runOne(s)}
                className="group flex h-full min-h-[64px] w-full items-start gap-3 rounded-3xl bg-surface p-4 text-left shadow-card ring-1 ring-ink/[0.06] transition hover:-translate-y-0.5 hover:shadow-lift"
              >
                <span className="flex flex-1 flex-col gap-2">
                  <span
                    className={`self-start rounded-full px-2.5 py-0.5 text-xs font-bold uppercase tracking-wide ${
                      isScam(s) ? "bg-red-50 text-red-700 dark:bg-red-500/15 dark:text-red-200" : "bg-emerald-50 text-emerald-800 dark:bg-emerald-400/15 dark:text-emerald-200"
                    }`}
                  >
                    {isScam(s) ? "Scam" : "Safe"}
                  </span>
                  <span className="text-lg font-semibold leading-snug">
                    {i + 1}. {s.title}
                  </span>
                  <span className="text-sm text-muted">
                    Expected: {s.expectedCategory} / {s.expectedRisk === "scam" ? "high or medium" : "low"}
                  </span>
                </span>
                <ChevronRightIcon size={20} className="mt-1 shrink-0 text-muted/60 transition group-hover:translate-x-0.5" />
              </button>
            </li>
          ))}
        </ul>
      </section>

      {rows && (
        <div className="overflow-x-auto rounded-4xl bg-surface p-2 shadow-card ring-1 ring-ink/[0.06]">
          <table className="w-full min-w-[640px] border-collapse text-left text-base" data-testid="results">
            <caption className="sr-only">Accuracy results</caption>
            <thead>
              <tr className="text-sm text-muted">
                <th scope="col" className="p-3 font-semibold">Sample</th>
                <th scope="col" className="p-3 font-semibold">Expected</th>
                <th scope="col" className="p-3 font-semibold">Got (clean)</th>
                <th scope="col" className="p-3 font-semibold">Clean</th>
                <th scope="col" className="p-3 font-semibold">Got (noisy)</th>
                <th scope="col" className="p-3 font-semibold">Noisy</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.sample.id} className="border-t border-ink/[0.07] align-top">
                  <td className="p-3 font-semibold">{row.sample.title}</td>
                  <td className="p-3">{row.sample.expectedCategory} / {row.sample.expectedRisk === "scam" ? "high|medium" : "low"}</td>
                  <td className="p-3">{short(row.clean)}</td>
                  <td className={`whitespace-nowrap p-3 font-bold ${cleanPass(row) ? "text-emerald-700 dark:text-emerald-400" : "text-red-700 dark:text-red-400"}`}>{cleanPass(row) ? "✓ pass" : "✗ fail"}</td>
                  <td className="p-3" title={row.noisyText}>{short(row.noisy)}</td>
                  <td className={`whitespace-nowrap p-3 font-bold ${noisyPass(row) ? "text-emerald-700 dark:text-emerald-400" : "text-red-700 dark:text-red-400"}`}>{noisyLabel(row)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="p-3 text-sm text-muted">
            Noisy text shows on hover. Noisy rows pass when a scam still comes back high or medium, and when a safe call is not marked red. A safe call that turns amber under noise is &ldquo;cautious&rdquo;: Hoshiyar asks you to check rather than guess.
          </p>
        </div>
      )}
    </main>
  );
}

export function DemoRunner() {
  const { settings, ready } = useSettings();
  const [override, setOverride] = useState<Language | null>(null);
  const language = override ?? (ready ? settings.language : "hi");
  return (
    <I18nProvider language={language}>
      <div className="page-glow min-h-dvh">
        <SiteHeader />
        <DemoInner language={language} onLanguage={setOverride} />
      </div>
    </I18nProvider>
  );
}
