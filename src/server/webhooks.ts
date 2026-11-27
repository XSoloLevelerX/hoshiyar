import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import type { Language, RiskLevel, ScamCategory } from "@/core";
import { WEBHOOK_TIMEOUT_MS, type AppConfig } from "./config";
import { log } from "./log";

export interface CheckCompletedEvent {
  event: "check.completed";
  id: string;
  risk: RiskLevel;
  category: ScamCategory;
  language: Language;
  createdAt: string;
}

/** `sha256=<hex HMAC-SHA256 of the raw body>`, keyed with WEBHOOK_SECRET. */
export function signWebhookBody(rawBody: string, secret: string): string {
  return `sha256=${createHmac("sha256", secret).update(rawBody).digest("hex")}`;
}

/** Constant-time check a receiver can mirror. */
export function verifyWebhookSignature(rawBody: string, header: string, secret: string): boolean {
  const expected = Buffer.from(signWebhookBody(rawBody, secret));
  const given = Buffer.from(header);
  return expected.length === given.length && timingSafeEqual(expected, given);
}

/**
 * Fire-and-forget. Only high and medium checks are sent, and never the transcript.
 * A failure is logged and swallowed: it must never fail the user's check.
 */
export function sendCheckWebhook(event: CheckCompletedEvent, config: AppConfig, requestId: string): void {
  const { url, secret } = config.webhook;
  if (!url || event.risk === "low") return;
  if (!secret) {
    log("warn", "webhook skipped: WEBHOOK_SECRET is not set", { requestId, route: "webhook" });
    return;
  }
  const body = JSON.stringify(event);
  const started = Date.now();
  void fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Hoshiyar-Signature": signWebhookBody(body, secret),
      "X-Hoshiyar-Timestamp": String(Math.floor(Date.now() / 1000)),
    },
    body,
    signal: AbortSignal.timeout(WEBHOOK_TIMEOUT_MS),
  })
    .then((res) => log("info", "webhook sent", { requestId, route: "webhook", outcome: String(res.status), latencyMs: Date.now() - started }))
    .catch(() => log("warn", "webhook failed", { requestId, route: "webhook", outcome: "error", latencyMs: Date.now() - started }));
}
