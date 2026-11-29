import Link from "next/link";
import { Logo } from "@/components/Header";
import { buttonClass } from "@/components/ui";

export default function NotFound() {
  return (
    <main className="page-glow mx-auto flex min-h-dvh max-w-xl flex-col items-center justify-center gap-6 px-6 text-center">
      <Logo size="lg" />
      <p className="font-display text-7xl font-bold text-ink/20">404</p>
      <h1 className="text-3xl font-bold">
        यह पेज नहीं मिला
        <span className="mt-1 block font-sans text-xl font-medium text-muted">This page could not be found</span>
      </h1>
      <Link href="/" className={buttonClass("primary", "w-full max-w-xs")}>
        Hoshiyar →
      </Link>
      <a href="tel:1930" className={buttonClass("danger", "w-full max-w-xs")}>
        1930
      </a>
    </main>
  );
}
