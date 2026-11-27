"use client";

/** Last-resort screen. Even here the helpline works. */
export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <main className="mx-auto flex min-h-screen max-w-xl flex-col items-center justify-center gap-6 px-6 text-center">
      <h1 className="text-3xl font-extrabold text-calm-800">
        कुछ गड़बड़ हो गई
        <span className="mt-1 block text-xl font-semibold text-stone-700">Something went wrong</span>
      </h1>
      <button type="button" onClick={reset} className="min-h-[56px] rounded-2xl bg-calm-700 px-8 text-xl font-bold text-white">
        फिर कोशिश करें · Try again
      </button>
      <a href="tel:1930" className="inline-flex min-h-[56px] items-center rounded-2xl border-2 border-red-700 px-8 text-xl font-bold text-red-800">
        1930
      </a>
    </main>
  );
}
