import type { ButtonHTMLAttributes, ReactNode } from "react";

const base =
  "inline-flex min-h-[56px] items-center justify-center gap-3 rounded-2xl px-6 py-3 text-xl font-semibold transition active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60";

const variants = {
  primary: "bg-calm-700 text-white hover:bg-calm-800",
  secondary: "border-2 border-calm-700 bg-white text-calm-800 hover:bg-calm-100",
  ghost: "text-calm-800 underline underline-offset-4 hover:bg-calm-100",
} as const;

export function Button({
  variant = "primary",
  className = "",
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: keyof typeof variants }) {
  return <button type="button" className={`${base} ${variants[variant]} ${className}`} {...rest} />;
}

export function KeyBadge({ label }: { label: string }) {
  return (
    <span className="ml-1 whitespace-nowrap rounded-full border border-stone-500 bg-stone-100 px-2 py-0.5 text-sm font-medium text-stone-700">
      {label}
    </span>
  );
}

export function Card({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`rounded-3xl bg-white p-6 shadow-sm ring-1 ring-calm-100 ${className}`}>{children}</div>;
}
