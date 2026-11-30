import { expect, test } from "@playwright/test";
import { SETTINGS_KEY, signIn } from "./helpers";

test.describe("onboarding", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/");
    await page.evaluate(() => localStorage.clear());
    await page.reload();
  });

  test("the language step needs a choice before Next", async ({ page }) => {
    const next = page.getByRole("button", { name: /आगे|Next/ });
    await expect(next).toBeDisabled();
    await page.getByRole("radio", { name: "English" }).click();
    await expect(page.getByRole("button", { name: "Next" })).toBeEnabled();
  });

  test("the name field keeps letters only", async ({ page }) => {
    await page.getByRole("radio", { name: "English" }).click();
    await page.getByRole("button", { name: "Next" }).click();
    const name = page.getByLabel("Your name");
    await name.pressSequentially("Kamla123 😀!");
    await expect(name).toHaveValue("Kamla ");
  });

  test("the phone field never holds more than 10 digits and only digits", async ({ page }) => {
    await page.getByRole("radio", { name: "English" }).click();
    await page.getByRole("button", { name: "Next" }).click();
    await page.getByRole("button", { name: "Next" }).click();
    const number = page.getByLabel("WhatsApp number");
    await number.pressSequentially("98765abc4321099999");
    await expect(number).toHaveValue("9876543210");
    await expect(number).toHaveAttribute("inputmode", "numeric");
  });

  test("pasting +91 and spaces keeps the 10-digit number", async ({ page }) => {
    await page.getByRole("radio", { name: "English" }).click();
    await page.getByRole("button", { name: "Next" }).click();
    await page.getByRole("button", { name: "Next" }).click();
    const number = page.getByLabel("WhatsApp number");
    await number.fill("+91 98765 43210");
    await expect(number).toHaveValue("9876543210");
  });

  test("a wrong first digit and a short number are explained, and Start is blocked", async ({ page }) => {
    await page.getByRole("radio", { name: "English" }).click();
    await page.getByRole("button", { name: "Next" }).click();
    await page.getByRole("button", { name: "Next" }).click();
    await page.getByLabel("Name", { exact: true }).fill("Ravi");
    const number = page.getByLabel("WhatsApp number");
    await number.fill("5");
    await expect(page.getByText("Indian mobile numbers start with 6, 7, 8 or 9.")).toBeVisible();
    await number.fill("98765");
    await page.getByRole("button", { name: "Start" }).click();
    await expect(page.getByRole("alert").filter({ hasText: "Please fix the fields below." })).toBeVisible();
    await expect(page.getByText("Enter all 10 digits of the mobile number.")).toBeVisible();
    await expect(number).toBeFocused();
    await expect(number).toHaveAttribute("aria-invalid", "true");
    // Still on onboarding: nothing was saved.
    expect(await page.evaluate((k) => localStorage.getItem(k), SETTINGS_KEY)).not.toContain('"onboarded":true');
  });

  test("a name without a number is not silently dropped", async ({ page }) => {
    await page.getByRole("radio", { name: "English" }).click();
    await page.getByRole("button", { name: "Next" }).click();
    await page.getByRole("button", { name: "Next" }).click();
    await page.getByLabel("Name", { exact: true }).fill("Ravi");
    await page.getByRole("button", { name: "Start" }).click();
    await expect(page.getByText("Add their WhatsApp number, or remove this person.")).toBeVisible();
  });

  test("valid details finish onboarding and are saved cleanly", async ({ page }) => {
    await page.getByRole("radio", { name: "English" }).click();
    await page.getByRole("button", { name: "Next" }).click();
    await page.getByLabel("Your name").fill("  Kamla  ");
    await page.getByRole("button", { name: "Next" }).click();
    await page.getByLabel("Name", { exact: true }).fill("Ravi");
    await page.getByLabel("WhatsApp number").fill("+91 98765 43210");
    await page.getByRole("button", { name: "Start" }).click();
    await expect(page.getByRole("heading", { name: "Namaste, Kamla" })).toBeVisible();
    const saved = JSON.parse((await page.evaluate((k) => localStorage.getItem(k), SETTINGS_KEY)) ?? "{}") as Record<string, unknown>;
    expect(saved).toMatchObject({ language: "en", name: "Kamla", contacts: [{ name: "Ravi", number: "9876543210" }], onboarded: true });
  });

  test("Skip finishes without contacts", async ({ page }) => {
    await page.getByRole("radio", { name: "English" }).click();
    await page.getByRole("button", { name: "Next" }).click();
    await page.getByRole("button", { name: "Next" }).click();
    await page.getByLabel("WhatsApp number").fill("123");
    await page.getByRole("button", { name: "Skip" }).click();
    await expect(page.getByRole("heading", { name: "Namaste" })).toBeVisible();
  });
});

test.describe("settings", () => {
  test.beforeEach(async ({ page }) => {
    await signIn(page);
    await page.getByRole("button", { name: "Open settings" }).click();
  });

  test("an invalid number blocks Save with a clear message", async ({ page }) => {
    const number = page.getByLabel("WhatsApp number");
    await number.fill("98765");
    await page.getByRole("button", { name: "Save" }).click();
    await expect(page.getByRole("alert").filter({ hasText: "Please fix the fields below." })).toBeVisible();
    await expect(number).toBeFocused();
    const saved = await page.evaluate((k) => localStorage.getItem(k), SETTINGS_KEY);
    expect(saved).toContain("9876543210");
  });

  test("valid changes save, show Saved, and survive a reload", async ({ page }) => {
    await page.getByLabel("Your name").fill("Kamla Devi");
    await page.getByLabel("WhatsApp number").fill("9123456789");
    await page.getByRole("button", { name: "Save" }).click();
    await expect(page.getByRole("button", { name: "Saved" })).toBeVisible();
    await page.reload();
    await expect(page.getByRole("heading", { name: "Namaste, Kamla Devi" })).toBeVisible();
    await page.getByRole("button", { name: "Open settings" }).click();
    await expect(page.getByLabel("WhatsApp number")).toHaveValue("9123456789");
  });

  test("a second contact can be added and removed; at most two", async ({ page }) => {
    await page.getByRole("button", { name: /Add another person/ }).click();
    await expect(page.getByLabel("WhatsApp number")).toHaveCount(2);
    await expect(page.getByRole("button", { name: /Add another person/ })).toHaveCount(0);
    await page.getByRole("button", { name: "Remove" }).last().click();
    await expect(page.getByLabel("WhatsApp number")).toHaveCount(1);
  });

  test("old saved data with a +91-formatted number is repaired, not lost", async ({ page }) => {
    await signIn(page, { contacts: [{ name: "Ravi", number: "+91 98765-43210" }] });
    await page.getByRole("button", { name: "Open settings" }).click();
    await expect(page.getByLabel("WhatsApp number")).toHaveValue("9876543210");
  });
});
