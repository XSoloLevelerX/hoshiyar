import type { Metadata } from "next";
import type { ReactNode } from "react";
import { ApiTryIt, WidgetDemo } from "@/components/ApiTryIt";
import { SiteHeader } from "@/components/SiteHeader";

export const metadata: Metadata = { title: "Developers · Hoshiyar" };

function Code({ children, label }: { children: string; label: string }) {
  return (
    <figure className="my-4 overflow-hidden rounded-3xl bg-[#16151b] shadow-card ring-1 ring-black/10">
      <figcaption className="flex items-center gap-2 border-b border-white/10 px-5 py-2.5 text-sm font-semibold text-white/60">
        <span className="flex gap-1.5" aria-hidden="true">
          <span className="h-2.5 w-2.5 rounded-full bg-white/20" />
          <span className="h-2.5 w-2.5 rounded-full bg-white/20" />
          <span className="h-2.5 w-2.5 rounded-full bg-white/20" />
        </span>
        <span className="ml-2">{label}</span>
      </figcaption>
      <pre tabIndex={0} aria-label={label} className="overflow-x-auto p-5 text-[0.8rem] leading-relaxed text-stone-100">
        <code>{children}</code>
      </pre>
    </figure>
  );
}

function Section({ id, eyebrow, title, children }: { id: string; eyebrow: string; title: string; children: ReactNode }) {
  return (
    <section id={id} className="scroll-mt-24 border-t border-ink/[0.07] pt-12">
      <p className="text-sm font-semibold uppercase tracking-wider text-accent">{eyebrow}</p>
      <h2 className="mb-4 mt-1 text-[2rem] font-bold leading-tight">{title}</h2>
      <div className="flex flex-col gap-3 text-lg leading-relaxed text-ink/85 [&_code]:rounded-md [&_code]:bg-ink/[0.06] [&_code]:px-1.5 [&_code]:py-0.5 [&_code]:font-mono [&_code]:text-[0.85em] [&_pre_code]:bg-transparent [&_pre_code]:p-0">
        {children}
      </div>
    </section>
  );
}

const SURFACES = [
  { href: "#api", title: "REST API", body: "One POST, a verdict back in any of five languages." },
  { href: "#widget", title: "Widget", body: "One script tag adds Hoshiyar to any website." },
  { href: "#webhooks", title: "Webhooks", body: "Signed alerts when a check comes back red or amber." },
  { href: "#core", title: "Core library", body: "Pure TypeScript engine that runs offline, on-device." },
];

const CURL = `curl -X POST http://localhost:3000/api/v1/check \\
  -H "Content-Type: application/json" \\
  -d '{"text": "Main CBI se bol raha hoon, aap digital arrest mein hain", "language": "hi"}'`;

const JS = `const res = await fetch("http://localhost:3000/api/v1/check", {
  method: "POST",
  headers: { "Content-Type": "application/json" /*, Authorization: "Bearer <key>" */ },
  body: JSON.stringify({ text: "Your account will be blocked, share the OTP", language: "en" }),
});
const verdict = await res.json();
console.log(verdict.risk, verdict.category, verdict.advice.text);`;

const PY = `import requests

r = requests.post(
    "http://localhost:3000/api/v1/check",
    json={"text": "aapka beta custody mein hai, paise bhejo", "language": "hi"},
    # headers={"Authorization": "Bearer <key>"},
    timeout=15,
)
print(r.json()["risk"], r.json()["advice"]["text"])`;

const WIDGET = `<script src="https://YOUR-HOST/embed.js" data-language="hi" data-position="bottom-right" async></script>
<script>
  window.addEventListener("hoshiyar:check", (e) => {
    console.log(e.detail.risk, e.detail.category); // never the transcript
  });
</script>`;

const VERIFY = `import hmac, hashlib

def verify(raw_body: bytes, header: str, secret: str) -> bool:
    expected = "sha256=" + hmac.new(secret.encode(), raw_body, hashlib.sha256).hexdigest()
    return hmac.compare_digest(expected, header)`;

export default function DevelopersPage() {
  return (
    <div className="page-glow min-h-dvh">
      <SiteHeader />
      <main className="mx-auto flex max-w-5xl flex-col gap-12 px-5 pb-20 pt-12">
        <div className="flex max-w-3xl flex-col gap-4">
          <p className="text-sm font-semibold uppercase tracking-wider text-accent">For developers</p>
          <h1 className="text-[2.6rem] font-bold leading-[1.08] sm:text-[3.2rem]">Put Hoshiyar inside your app</h1>
          <p className="text-xl leading-relaxed text-muted">
            Banks, UPI apps, telcos and family-safety apps can call the same engine the app uses. The machine-readable spec is at{" "}
            <a className="font-semibold text-accent underline-offset-4 hover:underline" href="/api/v1/openapi.json">
              /api/v1/openapi.json
            </a>
            .
          </p>
        </div>

        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {SURFACES.map((s) => (
            <li key={s.href}>
              <a href={s.href} className="flex h-full flex-col gap-1.5 rounded-4xl bg-surface p-5 shadow-card ring-1 ring-ink/[0.06] transition hover:-translate-y-0.5 hover:shadow-lift">
                <span className="font-display text-xl font-bold">{s.title}</span>
                <span className="text-base leading-snug text-muted">{s.body}</span>
              </a>
            </li>
          ))}
        </ul>

        <div className="flex max-w-3xl flex-col gap-12">
          <Section id="api" eyebrow="REST API v1" title="Check a call with one request">
            <p>
              <code>POST /api/v1/check</code> takes JSON <code>{"{ text, language? }"}</code> (1 to 2000 characters, language is hi, en, mr, ta, bn or auto) or multipart{" "}
              <code>audio</code> (wav, webm or ogg, up to 2 MB and 60 s). Text always works. Audio needs a speech key and otherwise returns <code>501 KEY_NOT_SET</code>.{" "}
              <code>GET /api/v1/health</code> returns provider booleans.
            </p>
            <h3 className="mt-4 text-xl font-bold">Try it now</h3>
            <ApiTryIt />
            <Code label="curl">{CURL}</Code>
            <Code label="JavaScript">{JS}</Code>
            <Code label="Python">{PY}</Code>
            <p>
              Auth: if <code>HOSHIYAR_API_KEYS</code> is set, send <code>Authorization: Bearer &lt;key&gt;</code>. If it is empty the API is open (demo mode). Every response has{" "}
              <code>X-Request-Id</code> and <code>X-RateLimit-Remaining</code>; the limit is <code>RATE_LIMIT_PER_MIN</code> (default 60). Errors share one shape:{" "}
              <code>{"{ error: { code, message, requestId } }"}</code>.
            </p>
          </Section>

          <Section id="widget" eyebrow="Embeddable widget" title="One script tag">
            <p>A floating Hoshiyar button opens the app in an iframe. The host page only ever receives the risk and category, never what the user said.</p>
            <Code label="HTML">{WIDGET}</Code>
            <WidgetDemo />
          </Section>

          <Section id="webhooks" eyebrow="Webhooks" title="Signed alerts to your backend">
            <p>
              Set <code>WEBHOOK_URL</code> and <code>WEBHOOK_SECRET</code>. Each high or medium check POSTs <code>{"{ event, id, risk, category, language, createdAt }"}</code> (no transcript)
              with <code>X-Hoshiyar-Signature: sha256=&lt;hex HMAC-SHA256 of the raw body&gt;</code> and <code>X-Hoshiyar-Timestamp</code>.
            </p>
            <Code label="Python: verify a webhook">{VERIFY}</Code>
          </Section>

          <Section id="core" eyebrow="Core library" title="The engine, offline">
            <p>
              <code>src/core</code> is pure TypeScript with no network access. It exports <code>detectScam</code>, <code>mergeResults</code>, <code>getAdvice</code> and{" "}
              <code>simulateNoise</code>, so it can run on-device or be published as <code>@hoshiyar/core</code>.
            </p>
          </Section>
        </div>
      </main>
    </div>
  );
}
