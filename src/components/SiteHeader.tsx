import Link from "next/link";
import { Logo } from "./Header";
import { buttonClass } from "./ui";

/** Top bar for the Demo and Developers pages: logo home, and a way back into the app. */
export function SiteHeader({ appLabel = "Open the app" }: { appLabel?: string }) {
  return (
    <header className="sticky top-0 z-20 border-b border-ink/[0.06] bg-bg/80 backdrop-blur-xl backdrop-saturate-150">
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-5 py-2.5">
        <Link href="/" className="flex min-h-[48px] items-center rounded-xl" aria-label="Hoshiyar home">
          <Logo />
        </Link>
        <Link href="/" className={buttonClass("primary", "min-h-[44px] rounded-full px-5 text-base")}>
          {appLabel}
        </Link>
      </div>
    </header>
  );
}
