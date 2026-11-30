import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { SCAM, signIn, typeCheck } from "./helpers";

test("/demo Run all reports every scam caught and no false alarms", async ({ page }) => {
  await page.goto("/demo");
  await page.getByRole("button", { name: "Run all" }).click();
  await expect(page.getByTestId("summary")).toContainText("Scams caught: 14/14 · False alarms: 0/4 · Noisy: 14/14", { timeout: 20_000 });
});

test("/developers Try it calls the real API", async ({ page }) => {
  await page.goto("/developers");
  await page.getByRole("button", { name: "Send request" }).click();
  await expect(page.locator("pre[aria-live]")).toContainText("HTTP 200");
  await expect(page.locator("pre[aria-live]")).toContainText('"category": "digital_arrest"');
});

test("unknown pages get the branded 404 with the helpline", async ({ page }) => {
  const res = await page.goto("/does-not-exist");
  expect(res?.status()).toBe(404);
  await expect(page.getByText("This page could not be found")).toBeVisible();
  await expect(page.getByRole("link", { name: "1930" })).toHaveAttribute("href", "tel:1930");
});

test.describe("API contract", () => {
  test("health, check and validation errors", async ({ request }) => {
    const health = await request.get("/api/v1/health");
    expect(health.status()).toBe(200);
    expect(await health.json()).toMatchObject({ status: "ok", version: "1" });

    const ok = await request.post("/api/v1/check", { data: { text: SCAM, language: "en" } });
    expect(ok.status()).toBe(200);
    expect(ok.headers()["x-request-id"]).toBeTruthy();
    expect(await ok.json()).toMatchObject({ risk: "high", category: "digital_arrest", actions: { helpline: "1930" } });

    for (const bad of [{}, { text: "" }, { text: "   " }, { text: "x".repeat(2001) }, { text: "hi there", language: "fr" }]) {
      const res = await request.post("/api/v1/check", { data: bad });
      expect(res.status(), JSON.stringify(bad).slice(0, 40)).toBe(400);
      expect((await res.json()) as { error: { code: string } }).toMatchObject({ error: { code: "INVALID_INPUT" } });
    }

    const notJson = await request.post("/api/v1/check", { headers: { "content-type": "application/json" }, data: "{nope" });
    expect(notJson.status()).toBe(400);
  });

  test("security headers are set and only /embed may be framed", async ({ request }) => {
    const home = await request.get("/");
    expect(home.headers()["x-frame-options"]).toBe("DENY");
    expect(home.headers()["x-content-type-options"]).toBe("nosniff");
    const embed = await request.get("/embed");
    expect(embed.headers()["x-frame-options"]).toBeUndefined();
    expect(embed.headers()["content-security-policy"]).toContain("frame-ancestors");
  });
});

test.describe("accessibility (axe, WCAG 2.1 A and AA)", () => {
  const scan = async (page: import("@playwright/test").Page) => {
    const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze();
    const serious = results.violations.filter((v) => v.impact === "serious" || v.impact === "critical");
    expect(serious.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).slice(0, 3).join(" | ")}`)).toEqual([]);
  };

  test("onboarding", async ({ page }) => {
    await page.goto("/");
    await page.evaluate(() => localStorage.clear());
    await page.reload();
    await page.getByRole("radio").first().waitFor();
    await scan(page);
  });

  test("home", async ({ page }) => {
    await signIn(page);
    await scan(page);
  });

  test("red result card", async ({ page }) => {
    await signIn(page);
    await typeCheck(page, SCAM);
    await scan(page);
  });

  test("settings", async ({ page }) => {
    await signIn(page);
    await page.getByRole("button", { name: "Open settings" }).click();
    await scan(page);
  });

  test("demo and developers", async ({ page }) => {
    await page.goto("/demo");
    await scan(page);
    await page.goto("/developers");
    await scan(page);
  });
});
