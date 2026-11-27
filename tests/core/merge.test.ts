import { describe, expect, it } from "vitest";
import { mergeResults, type DetectionResult } from "@/core";

const kw = (over: Partial<DetectionResult> = {}): DetectionResult => ({
  category: "digital_arrest",
  risk: "high",
  confidence: 0.9,
  redFlags: ["cbi"],
  ...over,
});
const llm = (over: Partial<DetectionResult & { advice?: string }> = {}) => ({
  category: "digital_arrest" as const,
  risk: "high" as const,
  confidence: 0.9,
  redFlags: ["digital arrest"],
  ...over,
});

describe("mergeResults", () => {
  it("uses the keyword result alone when there is no LLM", () => {
    const r = mergeResults(kw(), null);
    expect(r.risk).toBe("high");
    expect(r.sources).toEqual(["keywords"]);
  });

  it("takes the higher risk of the two", () => {
    const r = mergeResults(kw({ risk: "medium", category: "unsure" }), llm({ risk: "high" }));
    expect(r.risk).toBe("high");
    expect(r.category).toBe("digital_arrest");
    expect(r.sources).toEqual(["keywords", "llm"]);
  });

  it("never downgrades a keyword hit when the LLM says low", () => {
    const r = mergeResults(kw(), llm({ risk: "low", category: "safe", confidence: 0.99 }));
    expect(r.risk).toBe("high");
    expect(r.category).toBe("digital_arrest");
  });

  it("turns a low-confidence LLM 'low' into amber", () => {
    const r = mergeResults(
      kw({ risk: "low", category: "safe", confidence: 0.8, redFlags: [] }),
      llm({ risk: "low", category: "safe", confidence: 0.4 }),
    );
    expect(r.risk).toBe("medium");
    expect(r.category).toBe("unsure");
  });

  it("keeps green when both agree it is safe with good confidence", () => {
    const r = mergeResults(
      kw({ risk: "low", category: "safe", confidence: 0.8, redFlags: [] }),
      llm({ risk: "low", category: "safe", confidence: 0.9 }),
    );
    expect(r.risk).toBe("low");
    expect(r.category).toBe("safe");
  });

  it("combines red flags without duplicates", () => {
    const r = mergeResults(kw({ redFlags: ["cbi", "OTP"] }), llm({ redFlags: ["otp", "arrest"] }));
    expect(r.redFlags).toEqual(["cbi", "OTP", "arrest"]);
  });

  it("raises green to amber when the LLM call failed", () => {
    const r = mergeResults(kw({ risk: "low", category: "safe", redFlags: [] }), null, { llmFailed: true });
    expect(r.risk).toBe("medium");
    expect(r.warnings).toContain("llm_failed");
  });

  it("raises green to amber for short input", () => {
    const r = mergeResults(kw({ risk: "low", category: "safe", redFlags: [] }), null, { wordCount: 2 });
    expect(r.risk).toBe("medium");
    expect(r.warnings).toContain("too_short");
  });

  it("raises green to amber for low-quality audio", () => {
    const r = mergeResults(kw({ risk: "low", category: "safe", redFlags: [] }), null, { lowQuality: true });
    expect(r.risk).toBe("medium");
  });

  it("does not lower a high result because of failures", () => {
    expect(mergeResults(kw(), null, { llmFailed: true }).risk).toBe("high");
  });

  it("only offers LLM advice when it agrees with the final verdict", () => {
    const agree = mergeResults(kw(), llm({ advice: "Ruko!" }));
    expect(agree.llmAdviceUsable).toBe(true);
    const disagree = mergeResults(kw(), llm({ risk: "medium", advice: "Maybe fine" }));
    expect(disagree.llmAdviceUsable).toBe(false);
  });

  it("never pairs a green risk with a scam category or amber with 'safe'", () => {
    const amber = mergeResults(kw({ risk: "medium", category: "safe", redFlags: [] }), null);
    expect(amber.category).toBe("unsure");
  });
});
