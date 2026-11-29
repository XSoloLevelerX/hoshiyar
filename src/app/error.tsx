"use client";

import { buttonClass } from "@/components/ui";

/** Last-resort screen. Even here the helpline works. */
export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <main className="mx-auto flex min-h-dvh max-w-xl flex-col items-center justify-center gap-6 px-6 text-center">
      <h1 className="text-3xl font-bold">
        कुछ गड़बड़ हो गई
        <span className="mt-1 block font-sans text-xl font-medium text-muted">Something went wrong</span>
      </h1>
      <button type="button" onClick={reset} className={buttonClass("primary", "w-full max-w-xs")}>
        फिर कोशिश करें · Try again
      </button>
      <a href="tel:1930" className={buttonClass("danger", "w-full max-w-xs")}>
        1930
      </a>
    </main>
  );
}
