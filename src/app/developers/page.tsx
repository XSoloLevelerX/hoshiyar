import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { ApiTryIt, WidgetDemo } from "@/components/ApiTryIt";

export const metadata: Metadata = { title: "Developers · Hoshiyar" };

function Code({ children, label }: { children: string; label: string }) {
  return (
    <figure className="my-3">
      <figcaption className="mb-1 text-sm font-semibold uppercase tracking-wide text-stone-600">{label}</figcaption>
      <pre className="overflow-x-auto rounded-2xl bg-stone-900 p-4 text-sm leading-relaxed text-stone-50">
        <code>{children}</code>
      </pre>
    </figure>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mt-10">
      <h2 className="mb-2 text-3xl font-bold text-calm-800">{title}</h2>
      {children}
    </section>
  );
}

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
    <main className="mx-auto max-w-3xl px-5 py-8">
      <Link href="/" className="inline-flex min-h-[48px] items-center text-lg underline underline-offset-4">← Hoshiyar</Link>
      <h1 className="mt-2 text-5xl font-extrabold text-calm-800">Hoshiyar for developers</h1>
      <p className="mt-3 text-xl">
        Banks, UPI apps, telcos and family-safety apps can call the same engine the app uses: a REST API, an embeddable widget, signed
        webhooks, or the pure-TypeScript core library. The machine-readable spec is at{" "}
        <a className="underline" href="/api/v1/openapi.json">/api/v1/openapi.json</a>.
      </p>

      <Section title="REST API v1">
        <p>
          <code>POST /api/v1/check</code> takes JSON <code>{"{ text, language? }"}</code> (1 to 2000 characters, language is hi, en, mr, ta, bn or auto) or multipart{" "}
          <code>audio</code> (wav, webm or ogg, up to 2 MB and 60 s). Text always works. Audio needs a speech key and otherwise returns <code>501 KEY_NOT_SET</code>.
          <code> GET /api/v1/health</code> returns provider booleans.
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

      <Section title="Embeddable widget">
        <p>One script tag adds a floating Hoshiyar button that opens the app in an iframe. The host page only ever receives the risk and category.</p>
        <Code label="HTML">{WIDGET}</Code>
        <WidgetDemo />
      </Section>

      <Section title="Webhooks">
        <p>
          Set <code>WEBHOOK_URL</code> and <code>WEBHOOK_SECRET</code>. Each high or medium check POSTs{" "}
          <code>{"{ event, id, risk, category, language, createdAt }"}</code> (no transcript) with{" "}
          <code>X-Hoshiyar-Signature: sha256=&lt;hex HMAC-SHA256 of the raw body&gt;</code> and <code>X-Hoshiyar-Timestamp</code>.
        </p>
        <Code label="Python: verify a webhook">{VERIFY}</Code>
      </Section>

      <Section title="Core library">
        <p>
          <code>src/core</code> is pure TypeScript with no network access. It exports <code>detectScam</code>, <code>mergeResults</code>, <code>getAdvice</code> and{" "}
          <code>simulateNoise</code>, so it can run on-device or be published as <code>@hoshiyar/core</code>.
        </p>
      </Section>
    </main>
  );
}
