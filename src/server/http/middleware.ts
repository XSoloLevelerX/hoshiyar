import "server-only";
import { timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";
import { getConfig } from "../config";
import { AppError, toErrorResponse } from "./errors";
import { createRateLimiter, type RateLimiter } from "./rateLimit";

export interface RequestContext {
  requestId: string;
  /** Headers to attach to the response (request id, rate-limit, CORS). */
  headers: Record<string, string>;
}

/** The web app's own routes allow more traffic than the public API (e.g. /demo "Run all"). */
const UI_LIMIT_MULTIPLIER = 5;
const limiters = new Map<string, RateLimiter>();

function getLimiter(scope: "api" | "ui", limit: number): RateLimiter {
  const key = `${scope}:${limit}`;
  let limiter = limiters.get(key);
  if (!limiter) {
    limiter = createRateLimiter(limit);
    limiters.set(key, limiter);
  }
  return limiter;
}

/** Test hook. */
export function resetRateLimiterForTests(): void {
  limiters.clear();
}

function safeEqual(a: string, b: string): boolean {
  const ba = Buffer.from(a);
  const bb = Buffer.from(b);
  return ba.length === bb.length && timingSafeEqual(ba, bb);
}

export function corsHeaders(req: Request): Record<string, string> {
  const { allowedOrigins } = getConfig();
  const origin = req.headers.get("origin");
  const headers: Record<string, string> = {
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    "Access-Control-Allow-Headers": "Authorization, Content-Type",
    "Access-Control-Expose-Headers": "X-Request-Id, X-RateLimit-Remaining",
    Vary: "Origin",
  };
  if (allowedOrigins.includes("*")) headers["Access-Control-Allow-Origin"] = "*";
  else if (origin && allowedOrigins.includes(origin)) headers["Access-Control-Allow-Origin"] = origin;
  return headers;
}

function clientKey(req: Request, apiKey: string | undefined): string {
  if (apiKey) return `key:${apiKey}`;
  const forwarded = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  return `ip:${forwarded || req.headers.get("x-real-ip") || "local"}`;
}

export interface GuardOptions {
  /** Require `Authorization: Bearer` when HOSHIYAR_API_KEYS is configured. */
  auth: boolean;
}

/**
 * Request id, CORS, optional API-key auth and rate limiting for a route.
 * Returns either the context to continue with or a ready error response.
 */
export function guardRequest(
  req: Request,
  options: GuardOptions,
): { ok: true; ctx: RequestContext } | { ok: false; response: NextResponse } {
  const config = getConfig();
  const requestId = crypto.randomUUID();
  const headers: Record<string, string> = { "X-Request-Id": requestId, ...corsHeaders(req) };

  const bearer = req.headers.get("authorization")?.replace(/^Bearer\s+/i, "").trim();
  if (options.auth && config.apiKeys.length > 0) {
    const valid = bearer ? config.apiKeys.some((k) => safeEqual(k, bearer)) : false;
    if (!valid) {
      return {
        ok: false,
        response: toErrorResponse(new AppError("UNAUTHORIZED", "Missing or invalid API key."), requestId, headers),
      };
    }
  }

  const limit = options.auth ? config.rateLimitPerMin : config.rateLimitPerMin * UI_LIMIT_MULTIPLIER;
  const verdict = getLimiter(options.auth ? "api" : "ui", limit).take(clientKey(req, options.auth ? bearer : undefined));
  headers["X-RateLimit-Remaining"] = String(verdict.remaining);
  if (!verdict.allowed) {
    return {
      ok: false,
      response: toErrorResponse(new AppError("RATE_LIMITED", "Too many requests. Please slow down."), requestId, {
        ...headers,
        "Retry-After": "60",
      }),
    };
  }
  return { ok: true, ctx: { requestId, headers } };
}

/** Answer a CORS preflight. */
export function preflight(req: Request): NextResponse {
  return new NextResponse(null, { status: 204, headers: corsHeaders(req) });
}
