"use client";

import { useEffect, useState } from "react";
import { LANGUAGES } from "@/core";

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
    <div className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-calm-100">
      <label className="flex flex-col gap-1 font-semibold">
        text
        <textarea value={text} onChange={(e) => setText(e.target.value)} rows={3} maxLength={2000} className="rounded-xl border-2 border-calm-600 p-3 font-normal" />
      </label>
      <div className="mt-3 flex flex-wrap items-end gap-3">
        <label className="flex flex-col gap-1 font-semibold">
          language
          <select value={language} onChange={(e) => setLanguage(e.target.value)} className="min-h-[48px] rounded-xl border-2 border-calm-600 bg-white p-2">
            {["auto", ...LANGUAGES].map((l) => (
              <option key={l}>{l}</option>
            ))}
          </select>
        </label>
        <label className="flex flex-1 flex-col gap-1 font-semibold">
          API key (only if HOSHIYAR_API_KEYS is set)
          <input value={apiKey} onChange={(e) => setApiKey(e.target.value)} type="password" autoComplete="off" className="min-h-[48px] rounded-xl border-2 border-calm-600 p-2 font-normal" />
        </label>
        <button type="button" onClick={() => void send()} disabled={busy || !text.trim()} className="min-h-[48px] rounded-xl bg-calm-700 px-6 font-bold text-white disabled:opacity-60">
          {busy ? "Sending…" : "Send request"}
        </button>
      </div>
      {output && (
        <pre className="mt-4 max-h-96 overflow-auto rounded-2xl bg-stone-900 p-4 text-sm text-stone-50" aria-live="polite">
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
    <div className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-calm-100">
      <button type="button" onClick={load} disabled={loaded} className="min-h-[48px] rounded-xl bg-calm-700 px-6 font-bold text-white disabled:opacity-60">
        {loaded ? "Widget loaded: use the button at the bottom right" : "Load the widget on this page"}
      </button>
      <p className="mt-3 font-semibold">Events received by this host page:</p>
      <ul className="mt-1 font-mono text-sm" aria-live="polite">
        {events.length === 0 ? <li className="text-stone-500">none yet</li> : events.map((e, i) => <li key={i}>{e}</li>)}
      </ul>
    </div>
  );
}
