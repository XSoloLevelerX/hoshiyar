import "server-only";

export interface RateLimiter {
  /** Consume one request for `key`. */
  take(key: string): { allowed: boolean; remaining: number };
}

const WINDOW_MS = 60_000;
const MAX_KEYS = 10_000;

/**
 * Fixed-window in-memory limiter. Swap for a Redis-backed one behind the same interface
 * when running more than one instance.
 */
export function createRateLimiter(limitPerMinute: number, now: () => number = Date.now): RateLimiter {
  const windows = new Map<string, { start: number; count: number }>();
  return {
    take(key) {
      const t = now();
      const current = windows.get(key);
      if (!current || t - current.start >= WINDOW_MS) {
        if (windows.size >= MAX_KEYS) windows.clear();
        windows.set(key, { start: t, count: 1 });
        return { allowed: true, remaining: limitPerMinute - 1 };
      }
      current.count += 1;
      return { allowed: current.count <= limitPerMinute, remaining: Math.max(0, limitPerMinute - current.count) };
    },
  };
}
