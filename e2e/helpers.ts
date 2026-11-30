import type { Page } from "@playwright/test";

export const SETTINGS_KEY = "hoshiyar.settings.v1";

/** Skip onboarding: an English-speaking user with one family contact. */
export async function signIn(page: Page, settings: Record<string, unknown> = {}): Promise<void> {
  await page.goto("/");
  await page.evaluate(
    ({ key, value }) => {
      localStorage.clear();
      localStorage.setItem(key, value);
    },
    { key: SETTINGS_KEY, value: JSON.stringify({ language: "en", name: "Kamla", contacts: [{ name: "Ravi", number: "9876543210" }], onboarded: true, ...settings }) },
  );
  await page.reload();
}

/** Run one check through "Type instead". */
export async function typeCheck(page: Page, text: string): Promise<void> {
  await page.getByRole("button", { name: "Type instead" }).first().click();
  await page.getByRole("textbox").fill(text);
  await page.getByRole("button", { name: "Check", exact: true }).click();
  await page.getByRole("region", { name: "Result" }).waitFor();
}

export const SCAM = "Main CBI se bol raha hoon, aap digital arrest mein hain, kisi ko mat batana, 4 lakh safe account mein transfer kariye";
export const SAFE = "Reminder: aapka doctor ke saath appointment kal shaam clinic mein hai, report saath laayein";
export const UNSURE = "hello ji, aapke bank se baat karni hai, kal phone karna";
