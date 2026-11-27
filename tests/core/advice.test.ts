import { describe, expect, it } from "vitest";
import { CATEGORIES, LANGUAGES, RISK_LEVELS, getAdvice, simulateNoise } from "@/core";

const words = (s: string) => s.trim().split(/\s+/).length;

describe("getAdvice", () => {
  const combos = LANGUAGES.flatMap((l) =>
    CATEGORIES.flatMap((c) => RISK_LEVELS.map((r) => [l, c, r] as const)),
  );

  it.each(combos)("%s / %s / %s is non-empty and at most 25 words", (language, category, risk) => {
    const text = getAdvice(category, risk, language);
    expect(text.length).toBeGreaterThan(0);
    expect(words(text)).toBeLessThanOrEqual(25);
    expect(text).not.toContain("{label}");
  });

  it.each(LANGUAGES)("high risk advice in %s mentions 1930", (language) => {
    for (const c of CATEGORIES) expect(getAdvice(c, "high", language)).toContain("1930");
  });

  it("starts high-risk Hindi and English advice with a stop word", () => {
    expect(getAdvice("digital_arrest", "high", "hi").startsWith("रुको")).toBe(true);
    expect(getAdvice("digital_arrest", "high", "en").startsWith("Stop")).toBe(true);
  });

  it("tells the user not to share OTP or pay on every non-green template", () => {
    for (const c of CATEGORIES) {
      const text = getAdvice(c, "medium", "en");
      expect(text).toMatch(/OTP|money/);
    }
  });
});

describe("simulateNoise", () => {
  const text = "Main CBI se bol raha hoon aapka account band ho jayega abhi OTP bataiye";

  it("is repeatable for the same seed", () => {
    expect(simulateNoise(text, 5)).toBe(simulateNoise(text, 5));
  });

  it("changes with a different seed", () => {
    expect(simulateNoise(text, 5)).not.toBe(simulateNoise(text, 6));
  });

  it("actually degrades the text", () => {
    expect(simulateNoise(text, 5)).not.toBe(text);
  });
});
