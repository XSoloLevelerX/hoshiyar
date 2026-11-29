import type { ButtonHTMLAttributes, ReactNode } from "react";
import { ChevronLeftIcon, ChevronRightIcon } from "./icons";

const base =
  "inline-flex min-h-[56px] items-center justify-center gap-2.5 rounded-2xl px-6 py-3 text-lg font-semibold transition duration-150 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-40";

const variants = {
  primary: "bg-ink text-bg shadow-lift hover:bg-ink/90",
  secondary: "bg-surface text-ink shadow-card ring-1 ring-ink/10 hover:bg-fill",
  tinted: "bg-accent/10 text-accent hover:bg-accent/15",
  ghost: "text-accent hover:bg-accent/10",
  danger: "bg-red-600 text-white shadow-lift hover:bg-red-700",
} as const;

export type ButtonVariant = keyof typeof variants;

/** Shared classes so links that act as buttons look identical. */
export function buttonClass(variant: ButtonVariant = "primary", className = ""): string {
  return `${base} ${variants[variant]} ${className}`;
}

export function Button({
  variant = "primary",
  className = "",
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: ButtonVariant }) {
  return <button type="button" className={buttonClass(variant, className)} {...rest} />;
}

export function KeyBadge({ label }: { label: string }) {
  return (
    <span className="whitespace-nowrap rounded-full bg-amber-100 px-2.5 py-0.5 text-sm font-semibold text-amber-900 ring-1 ring-amber-300 dark:bg-amber-400/15 dark:text-amber-200 dark:ring-amber-400/30">
      {label}
    </span>
  );
}

export function Card({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`rounded-4xl bg-surface p-5 shadow-card ring-1 ring-ink/[0.06] ${className}`}>{children}</div>;
}

/** Small grey label above a group, as in iOS Settings. */
export function SectionLabel({ children, id }: { children: ReactNode; id?: string }) {
  return (
    <h2 id={id} className="px-1 font-sans text-base font-semibold text-muted">
      {children}
    </h2>
  );
}

/** iOS-style "inset grouped" list: rows share one rounded card with hairlines between them. */
export function ListGroup({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <div className={`divide-y divide-ink/[0.07] overflow-hidden rounded-3xl bg-surface shadow-card ring-1 ring-ink/[0.06] ${className}`}>
      {children}
    </div>
  );
}

/** Round icon tile used at the start of list rows. */
export function IconTile({ children, tone = "ink" }: { children: ReactNode; tone?: "ink" | "accent" | "red" | "green" }) {
  const tones = {
    ink: "bg-ink text-bg",
    accent: "bg-accent text-white dark:text-bg",
    red: "bg-red-600 text-white",
    green: "bg-emerald-700 text-white",
  } as const;
  return <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${tones[tone]}`}>{children}</span>;
}

/** A tappable row inside a ListGroup. */
export function ListRowButton({
  icon,
  label,
  detail,
  trailing,
  className = "",
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & { icon?: ReactNode; label: ReactNode; detail?: ReactNode; trailing?: ReactNode }) {
  return (
    <button
      type="button"
      className={`flex min-h-[64px] w-full items-center gap-4 px-4 py-3 text-left transition hover:bg-fill/70 active:bg-fill ${className}`}
      {...rest}
    >
      {icon}
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="text-lg font-semibold leading-snug">{label}</span>
        {detail && <span className="text-base leading-snug text-muted">{detail}</span>}
      </span>
      {trailing ?? <ChevronRightIcon size={20} className="shrink-0 text-muted/70" />}
    </button>
  );
}

/** "‹ Back" in the top-left corner of a sub-screen, as on iPhone. */
export function BackButton({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="-ml-2 inline-flex min-h-[48px] items-center gap-0.5 self-start rounded-xl pl-1 pr-3 text-lg font-medium text-accent hover:bg-accent/10"
    >
      <ChevronLeftIcon size={26} />
      {label}
    </button>
  );
}

/** Bottom action area that stays visible while the screen scrolls. */
export function StickyActions({ children }: { children: ReactNode }) {
  return (
    <div className="sticky bottom-0 z-10 -mx-5 mt-auto flex flex-col gap-2 bg-gradient-to-t from-bg via-bg/95 to-bg/0 px-5 pb-[max(1rem,env(safe-area-inset-bottom))] pt-6">
      {children}
    </div>
  );
}
