import { afterEach, describe, expect, it, vi } from "vitest";
import { loadConfig } from "@/server/config";
import { sendCheckWebhook, signWebhookBody, verifyWebhookSignature, type CheckCompletedEvent } from "@/server/webhooks";

const event: CheckCompletedEvent = {
  event: "check.completed",
  id: "abc",
  risk: "high",
  category: "digital_arrest",
  language: "hi",
  createdAt: "2026-11-27T10:00:00.000Z",
};

afterEach(() => vi.restoreAllMocks());

describe("webhook signature", () => {
  it("verifies with the documented algorithm (HMAC-SHA256 of the raw body)", async () => {
    const { createHmac } = await import("node:crypto");
    const body = JSON.stringify(event);
    const header = `sha256=${createHmac("sha256", "s3cret").update(body).digest("hex")}`;
    expect(signWebhookBody(body, "s3cret")).toBe(header);
    expect(verifyWebhookSignature(body, header, "s3cret")).toBe(true);
  });

  it("rejects a tampered body or the wrong secret", () => {
    const body = JSON.stringify(event);
    const header = signWebhookBody(body, "s3cret");
    expect(verifyWebhookSignature(body + " ", header, "s3cret")).toBe(false);
    expect(verifyWebhookSignature(body, header, "other")).toBe(false);
  });
});

describe("sendCheckWebhook", () => {
  const config = loadConfig({ WEBHOOK_URL: "https://example.test/hook", WEBHOOK_SECRET: "s3cret", LOG_LEVEL: "error" });

  it("posts a signed event with no transcript for risky checks", () => {
    const fetchMock = vi.spyOn(globalThis, "fetch").mockResolvedValue(new Response("ok"));
    sendCheckWebhook(event, config, "req-1");
    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [url, init] = fetchMock.mock.calls[0] ?? [];
    expect(url).toBe("https://example.test/hook");
    const headers = (init?.headers ?? {}) as Record<string, string>;
    expect(headers["X-Hoshiyar-Signature"]).toBe(signWebhookBody(String(init?.body), "s3cret"));
    expect(headers["X-Hoshiyar-Timestamp"]).toMatch(/^\d+$/);
    expect(Object.keys(JSON.parse(String(init?.body))).sort()).toEqual(["category", "createdAt", "event", "id", "language", "risk"]);
  });

  it("does not send for low risk, without a URL, or without a secret", () => {
    const fetchMock = vi.spyOn(globalThis, "fetch").mockResolvedValue(new Response("ok"));
    sendCheckWebhook({ ...event, risk: "low" }, config, "r");
    sendCheckWebhook(event, loadConfig({ LOG_LEVEL: "error" }), "r");
    sendCheckWebhook(event, loadConfig({ WEBHOOK_URL: "https://example.test/hook", LOG_LEVEL: "error" }), "r");
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("swallows a failing endpoint", async () => {
    vi.spyOn(globalThis, "fetch").mockRejectedValue(new Error("down"));
    expect(() => sendCheckWebhook(event, config, "r")).not.toThrow();
    await new Promise((r) => setTimeout(r, 10));
  });
});
