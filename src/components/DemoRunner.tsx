"use client";

import Link from "next/link";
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
import { ShieldIcon } from "./icons";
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

  return (
    <>
      <div className="mx-auto max-w-3xl px-4 py-6">
        <h1 className="text-4xl font-extrabold text-calm-800">Demo &amp; accuracy</h1>
        <div className="mt-2 flex flex-wrap items-center gap-2 text-lg">
          <p>
            {SCAM_SAMPLES.length} scam and {SAFE_SAMPLES.length} safe sample transcripts. Tap one to see the full result card with spoken advice, or run them all.
          </p>
          <span className="font-semibold">Mode:</span>
          <StatusPill status={status} />
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-4">
          <label className="flex items-center gap-3 text-xl font-semibold">
            <input type="checkbox" checked={noise} onChange={(e) => setNoise(e.target.checked)} className="h-7 w-7" />
            Noise (garbled transcript, seed {DEFAULT_NOISE_SEED})
          </label>
          <label className="flex items-center gap-2 text-xl font-semibold">
            Reply in
            <select value={language} onChange={(e) => onLanguage(e.target.value as Language)} className="rounded-xl border-2 border-calm-600 bg-white p-2 text-xl">
              {LANGUAGES.map((l) => (
                <option key={l} value={l}>
                  {LANGUAGE_NATIVE_NAMES[l]}
                </option>
              ))}
            </select>
          </label>
          <Button onClick={() => void runAll()} disabled={running}>
            {running ? `Running… ${progress}/${SAMPLES.length}` : "Run all"}
          </Button>
        </div>

        {summary && (
          <div className="mt-4 rounded-3xl bg-white p-5 shadow-sm ring-2 ring-calm-600" role="status" aria-live="polite">
            <p className="text-2xl font-extrabold text-calm-800" data-testid="summary">
              Scams caught: {summary.scamsCaught}/{summary.scamTotal} · False alarms: {summary.falseAlarms}/{summary.safeTotal} · Noisy: {summary.noisyCaught}/{summary.scamTotal}
            </p>
          </div>
        )}
      </div>

      <div className="mx-auto max-w-xl">
        {check.phase.kind === "idle" ? null : (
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
        )}
      </div>

      <div className="mx-auto max-w-3xl px-4 pb-10">
        <h2 className="mb-3 mt-6 text-3xl font-bold text-calm-800">Samples</h2>
        <ul className="grid gap-3 sm:grid-cols-2">
          {SAMPLES.map((s, i) => (
            <li key={s.id}>
              <button
                type="button"
                onClick={() => runOne(s)}
                className="flex h-full min-h-[64px] w-full flex-col items-start gap-1 rounded-2xl bg-white p-4 text-left shadow-sm ring-1 ring-calm-100 hover:bg-calm-100"
              >
                <span className="text-xl font-bold">
                  {i + 1}. {s.title}
                </span>
                <span className="text-base text-stone-700">
                  Expected: {s.expectedCategory} / {s.expectedRisk === "scam" ? "high or medium" : "low"}
                </span>
              </button>
            </li>
          ))}
        </ul>

        {rows && (
          <div className="mt-8 overflow-x-auto">
            <table className="w-full min-w-[640px] border-collapse text-left text-base" data-testid="results">
              <caption className="sr-only">Accuracy results</caption>
              <thead>
                <tr className="bg-calm-100">
                  <th scope="col" className="p-2">Sample</th>
                  <th scope="col" className="p-2">Expected</th>
                  <th scope="col" className="p-2">Got (clean)</th>
                  <th scope="col" className="p-2">Clean</th>
                  <th scope="col" className="p-2">Got (noisy)</th>
                  <th scope="col" className="p-2">Noisy</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => (
                  <tr key={row.sample.id} className="border-b border-calm-100 align-top">
                    <td className="p-2 font-semibold">{row.sample.title}</td>
                    <td className="p-2">{row.sample.expectedCategory} / {row.sample.expectedRisk === "scam" ? "high|medium" : "low"}</td>
                    <td className="p-2">{short(row.clean)}</td>
                    <td className={`whitespace-nowrap p-2 font-bold ${cleanPass(row) ? "text-green-800" : "text-red-800"}`}>{cleanPass(row) ? "✓ pass" : "✗ fail"}</td>
                    <td className="p-2" title={row.noisyText}>{short(row.noisy)}</td>
                    <td className={`whitespace-nowrap p-2 font-bold ${noisyPass(row) ? "text-green-800" : "text-red-800"}`}>{noisyLabel(row)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="mt-2 text-sm text-stone-600">Noisy text shows on hover. Noisy rows pass when a scam still comes back high or medium, and when a safe call is not marked red. A safe call that turns amber under noise is &ldquo;cautious&rdquo;: Hoshiyar asks you to check rather than guess.</p>
          </div>
        )}
      </div>
    </>
  );
}

export function DemoRunner() {
  const { settings, ready } = useSettings();
  const [override, setOverride] = useState<Language | null>(null);
  const language = override ?? (ready ? settings.language : "hi");
  return (
    <I18nProvider language={language}>
      <header className="flex items-center justify-between gap-2 border-b border-calm-100 bg-white px-4 py-3">
        <Link href="/" className="flex items-center gap-2 text-calm-800" aria-label="Hoshiyar home">
          <ShieldIcon size={32} />
          <span className="text-3xl font-extrabold tracking-tight">Hoshiyar</span>
        </Link>
        <Link href="/" className="inline-flex min-h-[48px] items-center text-lg underline underline-offset-4">
          ← App
        </Link>
      </header>
      <DemoInner language={language} onLanguage={setOverride} />
    </I18nProvider>
  );
}
