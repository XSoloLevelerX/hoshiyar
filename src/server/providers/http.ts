import "server-only";
import { DEFAULT_TIMEOUT_MS } from "../config";
import type { ProviderResult } from "./types";

const RETRY_DELAY_MS = 250;

/**
 * fetch with a timeout and at most one retry on 5xx or network failure. A timeout is not
 * retried: the user is waiting, and the caller has a fallback.
 * Returns a ProviderResult-style failure instead of throwing.
 */
export async function fetchWithRetry(
  url: string,
  init: () => RequestInit,
  timeoutMs: number = DEFAULT_TIMEOUT_MS,
): Promise<ProviderResult<Response>> {
  let lastTimeout = false;
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const response = await fetch(url, { ...init(), signal: AbortSignal.timeout(timeoutMs) });
      if (response.status >= 500 && attempt === 0) {
        await new Promise((r) => setTimeout(r, RETRY_DELAY_MS));
        continue;
      }
      return { ok: true, value: response };
    } catch (err) {
      lastTimeout = err instanceof Error && (err.name === "TimeoutError" || err.name === "AbortError");
      if (lastTimeout) break;
      if (attempt === 0) await new Promise((r) => setTimeout(r, RETRY_DELAY_MS));
    }
  }
  return {
    ok: false,
    error: lastTimeout
      ? { code: "TIMEOUT", message: "The provider took too long to respond." }
      : { code: "UPSTREAM_FAILED", message: "The provider could not be reached." },
  };
}
