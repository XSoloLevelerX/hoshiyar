import { describe, expect, it } from "vitest";
import { detectScam, simulateNoise } from "@/core";
import { SAFE_SAMPLES, SAMPLES, SCAM_SAMPLES } from "@/core/samples";

describe("sample table (clean)", () => {
  it.each(SAMPLES)("$id: $title", (s) => {
    const r = detectScam(s.text);
    if (s.expectedRisk === "scam") {
      expect(["high", "medium"]).toContain(r.risk);
      expect(r.category).toBe(s.expectedCategory);
    } else {
      expect(r.risk).toBe("low");
    }
  });
});

describe("accuracy gate", () => {
  it("catches at least 95% of scam samples on clean input", () => {
    const caught = SCAM_SAMPLES.filter((s) => detectScam(s.text).risk !== "low").length;
    expect(caught / SCAM_SAMPLES.length).toBeGreaterThanOrEqual(0.95);
  });

  it("catches at least 85% of scam samples with seeded noise, across several seeds", () => {
    for (const seed of [7, 11, 23, 42, 99]) {
      const caught = SCAM_SAMPLES.filter(
        (s) => detectScam(simulateNoise(s.text, seed)).risk !== "low",
      ).length;
      expect(caught / SCAM_SAMPLES.length, `seed ${seed}`).toBeGreaterThanOrEqual(0.85);
    }
  });

  it("never returns high for a safe sample, clean or noisy", () => {
    for (const s of SAFE_SAMPLES) {
      expect(detectScam(s.text).risk).not.toBe("high");
      expect(detectScam(simulateNoise(s.text)).risk).not.toBe("high");
    }
  });
});
