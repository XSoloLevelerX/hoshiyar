"use client";

import { useEffect, useState } from "react";
import { LANGUAGES } from "@/core";
import { buttonClass } from "./ui";

const field = "min-h-[48px] rounded-2xl bg-fill/60 px-4 py-2.5 font-normal text-ink outline-none ring-1 ring-ink/10 transition focus:bg-surface focus:ring-2 focus:ring-accent";

const EXAMPLE = "Main CBI se bol raha hoon, aap digital arrest mein hain, kisi ko mat batana";

/** Live call to POST /api/v1/check from the docs page, showing the raw JSON response. */
export function ApiTryIt() {
  const [text, setText] = useState(EXAMPLE);
  const [language, setLanguage] = useState("auto");
  const [apiKey, setApiKey] = useState("");
  const [output, setOutput] = useState<string>("");
  const [busy, setBusy] = useState(false);

  const send = async () => {
    setBusy(true);
    try {
      const res = await fetch("/api/v1/check", {
        method: "POST",
        headers: { "Content-Type": "application/json", ...(apiKey ? { Authorization: `Bearer ${apiKey}` } : {}) },
        body: JSON.stringify({ text, language }),
      });
      const body: unknown = await res.json();
      setOutput(`HTTP ${res.status}  X-Request-Id: ${res.headers.get("x-request-id") ?? "-"}\n\n${JSON.stringify(body, null, 2)}`);
    } catch {
      setOutput("Network error.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="rounded-4xl bg-surface p-5 shadow-card ring-1 ring-ink/[0.06]">
      <label className="flex flex-col gap-1.5 text-base font-semibold text-muted">
        text
        <textarea value={text} onChange={(e) => setText(e.target.value)} rows={3} maxLength={2000} className={`${field} resize-none py-3`} />
      </label>
      <div className="mt-3 flex flex-wrap items-end gap-3">
        <label className="flex flex-col gap-1.5 text-base font-semibold text-muted">
          language
          <select value={language} onChange={(e) => setLanguage(e.target.value)} className={field}>
            {["auto", ...LANGUAGES].map((l) => (
              <option key={l}>{l}</option>
            ))}
          </select>
        </label>
        <label className="flex flex-1 flex-col gap-1.5 text-base font-semibold text-muted">
          API key (only if HOSHIYAR_API_KEYS is set)
          <input value={apiKey} onChange={(e) => setApiKey(e.target.value)} type="password" autoComplete="off" className={field} />
        </label>
        <button type="button" onClick={() => void send()} disabled={busy || !text.trim()} className={buttonClass("primary", "min-h-[48px] text-base")}>
          {busy ? "Sending…" : "Send request"}
        </button>
      </div>
      {output && (
        <pre tabIndex={0} aria-label="API response" className="mt-4 max-h-96 overflow-auto rounded-3xl bg-[#16151b] p-5 text-[0.8rem] leading-relaxed text-stone-100" aria-live="polite">
          {output}
        </pre>
      )}
    </div>
  );
}

/** Loads the real widget on this page so it can be tried, and shows the events it emits. */
export function WidgetDemo() {
  const [events, setEvents] = useState<string[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const onCheck = (e: Event) => {
      const detail = (e as CustomEvent<{ risk: string; category: string }>).detail;
      setEvents((prev) => [`hoshiyar:check → risk=${detail.risk}, category=${detail.category}`, ...prev].slice(0, 5));
    };
    window.addEventListener("hoshiyar:check", onCheck);
    return () => window.removeEventListener("hoshiyar:check", onCheck);
  }, []);

  const load = () => {
    if (loaded || document.querySelector("script[data-hoshiyar-demo]")) return;
    const s = document.createElement("script");
    s.src = "/embed.js";
    s.async = true;
    s.dataset.language = "hi";
    s.dataset.position = "bottom-right";
    s.dataset.hoshiyarDemo = "1";
    document.body.appendChild(s);
    setLoaded(true);
  };

  return (
    <div className="rounded-4xl bg-surface p-5 shadow-card ring-1 ring-ink/[0.06]">
      <button type="button" onClick={load} disabled={loaded} className={buttonClass("primary", "min-h-[48px] text-base")}>
        {loaded ? "Widget loaded: use the button at the bottom right" : "Load the widget on this page"}
      </button>
      <p className="mt-4 text-base font-semibold text-muted">Events received by this host page:</p>
      <ul className="mt-1 font-mono text-sm" aria-live="polite">
        {events.length === 0 ? <li className="text-muted">none yet</li> : events.map((e, i) => <li key={i}>{e}</li>)}
      </ul>
    </div>
  );
}
