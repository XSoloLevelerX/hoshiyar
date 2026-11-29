/**
 * Install-as-app support (Home Screen on iPhone, Dock on Mac, app window in Chrome or Edge).
 * Pure helpers plus one module-level listener, so the browser's one-time install event
 * is not lost if it fires before the Settings screen mounts.
 */

/** The subset of Chrome's BeforeInstallPromptEvent that we use. */
export interface InstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

export type InstallPath = "installed" | "prompt" | "ios" | "macSafari" | "other";

type Listener = () => void;

let deferred: InstallPromptEvent | null = null;
let installed = false;
const listeners = new Set<Listener>();

function notify(): void {
  listeners.forEach((l) => l());
}

/** Starts listening once per page. Safe to call many times. */
export function initInstallPrompt(): void {
  if (typeof window === "undefined" || (window as Window & { __hoshiyarInstall?: boolean }).__hoshiyarInstall) return;
  (window as Window & { __hoshiyarInstall?: boolean }).__hoshiyarInstall = true;
  window.addEventListener("beforeinstallprompt", (e) => {
    // Keep the event so our own button can show the browser's install dialog later.
    e.preventDefault();
    deferred = e as InstallPromptEvent;
    notify();
  });
  window.addEventListener("appinstalled", () => {
    installed = true;
    deferred = null;
    notify();
  });
}

export function subscribeInstall(listener: Listener): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** Shows the browser's install dialog. Returns true if the user accepted. */
export async function promptInstall(): Promise<boolean> {
  if (!deferred) return false;
  const event = deferred;
  deferred = null;
  await event.prompt();
  const { outcome } = await event.userChoice;
  if (outcome === "accepted") installed = true;
  notify();
  return outcome === "accepted";
}

/** Inputs the decision needs, kept separate from `window` so it can be unit-tested. */
export interface InstallEnv {
  userAgent: string;
  maxTouchPoints: number;
  standalone: boolean;
  hasPrompt: boolean;
}

/** Decides which install instruction fits this device and browser. */
export function installPath(env: InstallEnv): InstallPath {
  if (env.standalone) return "installed";
  if (env.hasPrompt) return "prompt";
  const ua = env.userAgent;
  const isIPhoneOrIPad = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && env.maxTouchPoints > 1);
  if (isIPhoneOrIPad) return "ios";
  const isSafari = /Safari\//.test(ua) && !/Chrome\/|Chromium\/|Edg\/|OPR\//.test(ua);
  if (/Macintosh/.test(ua) && isSafari) return "macSafari";
  return "other";
}

/** Reads the current browser state. Call only in the browser. */
export function currentInstallEnv(): InstallEnv {
  const nav = window.navigator as Navigator & { standalone?: boolean };
  return {
    userAgent: nav.userAgent,
    maxTouchPoints: nav.maxTouchPoints ?? 0,
    standalone: installed || nav.standalone === true || window.matchMedia("(display-mode: standalone)").matches,
    hasPrompt: deferred !== null,
  };
}
