import { expect, test } from "@playwright/test";
import { SAFE, SCAM, UNSURE, signIn, typeCheck } from "./helpers";

test.beforeEach(async ({ page }) => {
  await signIn(page);
});

test("a scam call comes back red with the right actions", async ({ page }) => {
  await typeCheck(page, SCAM);
  const result = page.getByRole("region", { name: "Result" });
  await expect(result).toContainText("DANGER");
  await expect(result).toContainText("digital arrest scam");
  await expect(result).toContainText("1930");
  const whatsapp = page.getByRole("link", { name: "Tell Ravi" });
  await expect(whatsapp).toHaveAttribute("href", /^https:\/\/wa\.me\/919876543210\?text=/);
  const href = (await whatsapp.getAttribute("href")) ?? "";
  expect(decodeURIComponent(href.split("text=")[1] ?? "")).toContain("Kamla may be on a scam call right now (digital arrest scam)");
  await expect(page.getByRole("link", { name: "Call 1930" })).toHaveAttribute("href", "tel:1930");
});

test("an unclear call is amber, never green", async ({ page }) => {
  await typeCheck(page, UNSURE);
  await expect(page.getByRole("region", { name: "Result" })).toContainText("BE CAREFUL");
});

test("an ordinary call is green and still reminds about the OTP", async ({ page }) => {
  await typeCheck(page, SAFE);
  const result = page.getByRole("region", { name: "Result" });
  await expect(result).toContainText("LOOKS OK");
  await expect(result).toContainText(/OTP/);
  await expect(page.getByRole("link", { name: "Call 1930" })).toHaveCount(0);
});

test("typing is capped at 2000 characters with a countdown", async ({ page }) => {
  await page.getByRole("button", { name: "Type instead" }).first().click();
  const box = page.getByRole("textbox");
  await box.fill("a".repeat(2100));
  await expect(box).toHaveValue("a".repeat(2000));
  await expect(page.getByText("0 characters left")).toBeVisible();
});

test("whitespace only cannot be checked", async ({ page }) => {
  await page.getByRole("button", { name: "Type instead" }).first().click();
  await page.getByRole("textbox").fill("    ");
  await expect(page.getByRole("button", { name: "Check", exact: true })).toBeDisabled();
});

test("history lists checks newest first, deletes one, and clears all", async ({ page }) => {
  await typeCheck(page, SCAM);
  await page.getByRole("button", { name: "Check another call" }).click();
  await typeCheck(page, SAFE);
  await page.getByRole("button", { name: "Open history" }).click();
  const items = page.getByRole("listitem").filter({ has: page.getByRole("button", { name: "Delete" }) });
  await expect(items).toHaveCount(2);
  await expect(items.first()).toContainText("LOOKS OK");
  await items.first().getByRole("button", { name: "Delete" }).click();
  await expect(items).toHaveCount(1);
  page.once("dialog", (d) => void d.accept());
  await page.getByRole("button", { name: "Clear all" }).click();
  await expect(page.getByText("No checks yet.")).toBeVisible();
});

test("a quick tap on the mic asks for more instead of guessing", async ({ page, browserName }) => {
  test.skip(browserName !== "chromium");
  await page.context().grantPermissions(["microphone"]);
  await page.getByRole("button", { name: "Speak, what happened?" }).click();
  await expect(page.getByText(/tell us a little more|cannot listen|microphone is blocked/i)).toBeVisible();
});

test("voice notes without a speech key explain why and offer typing", async ({ page }) => {
  await page.getByRole("button", { name: /Play a voice note/ }).click();
  await expect(page.getByRole("note")).toContainText("Voice notes need the speech key");
});

test("going offline shows the helpline and the three golden rules", async ({ page, context }) => {
  await context.setOffline(true);
  await page.evaluate(() => window.dispatchEvent(new Event("offline")));
  await expect(page.getByText("You are offline")).toBeVisible();
  await expect(page.getByRole("link", { name: "Call 1930" }).first()).toHaveAttribute("href", "tel:1930");
  await context.setOffline(false);
});

test("switching to Tamil changes the interface and the page language", async ({ page }) => {
  await signIn(page, { language: "ta" });
  await expect(page.locator("html")).toHaveAttribute("lang", "ta");
  await expect(page.getByRole("button", { name: "பேசுங்கள், என்ன நடந்தது?" })).toBeVisible();
});
