import Link from "next/link";

export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-screen max-w-xl flex-col items-center justify-center gap-6 px-6 text-center">
      <p className="text-6xl font-extrabold text-calm-700">404</p>
      <h1 className="text-3xl font-extrabold text-calm-800">
        यह पेज नहीं मिला
        <span className="mt-1 block text-xl font-semibold text-stone-700">This page could not be found</span>
      </h1>
      <Link href="/" className="inline-flex min-h-[56px] items-center rounded-2xl bg-calm-700 px-8 text-xl font-bold text-white">
        Hoshiyar →
      </Link>
      <a href="tel:1930" className="text-xl font-bold text-red-800 underline underline-offset-4">
        1930
      </a>
    </main>
  );
}
