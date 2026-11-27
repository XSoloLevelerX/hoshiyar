import {
  LLM_MIN_CONFIDENCE,
  MIN_WORDS,
  RISK_ORDER,
  type CheckSource,
  type DetectionResult,
  type MergedResult,
  type RiskLevel,
} from "./types";

export interface LlmVerdict extends DetectionResult {
  /** Advice text written by the model, if any. */
  advice?: string | undefined;
}

export interface MergeOptions {
  /** An LLM is configured but its call failed or returned unusable output. */
  llmFailed?: boolean;
  /** Any other provider failure that should keep the result at least amber. */
  providerFailed?: boolean;
  wordCount?: number;
  /** The input quality was poor (noisy audio, low STT confidence). */
  lowQuality?: boolean;
}

function maxRisk(a: RiskLevel, b: RiskLevel): RiskLevel {
  return RISK_ORDER[a] >= RISK_ORDER[b] ? a : b;
}

/**
 * Combine the keyword verdict with an optional LLM verdict.
 * Rules: risk is the higher of the two; a keyword hit is never downgraded; low confidence,
 * short or noisy input, or a failed provider can only raise the result to amber, never to green.
 */
export function mergeResults(
  keyword: DetectionResult,
  llm: LlmVerdict | null,
  options: MergeOptions = {},
): MergedResult {
  const sources: CheckSource[] = ["keywords"];
  const warnings: string[] = [];
  let risk = keyword.risk;
  let category = keyword.category;
  let confidence = keyword.confidence;
  const redFlags = [...keyword.redFlags];
  let llmAdviceUsable = false;

  if (llm) {
    sources.push("llm");
    risk = maxRisk(keyword.risk, llm.risk);
    const llmWins = RISK_ORDER[llm.risk] > RISK_ORDER[keyword.risk];
    const keywordHasCategory = keyword.category !== "unsure" && keyword.category !== "safe";
    if (llmWins && llm.category !== "unsure" && llm.category !== "safe") category = llm.category;
    else if (!keywordHasCategory && llm.category !== "unsure" && llm.category !== "safe") category = llm.category;
    confidence = llmWins ? llm.confidence : Math.max(keyword.confidence, Math.min(llm.confidence, 0.99));
    for (const flag of llm.redFlags) {
      if (!redFlags.some((f) => f.toLowerCase() === flag.toLowerCase())) redFlags.push(flag);
    }
    // Low-confidence "low" from the model is not trustworthy enough to stay green.
    if (llm.risk === "low" && llm.confidence < LLM_MIN_CONFIDENCE && risk === "low") {
      risk = "medium";
      category = "unsure";
    }
    llmAdviceUsable = Boolean(llm.advice) && risk === llm.risk && category === llm.category;
  }

  if (options.llmFailed) warnings.push("llm_failed");
  if (options.providerFailed) warnings.push("provider_failed");
  if (options.lowQuality) warnings.push("low_quality_input");
  const tooShort = options.wordCount !== undefined && options.wordCount < MIN_WORDS;
  if (tooShort) warnings.push("too_short");

  // "Unsure is never green."
  if ((warnings.length > 0 || confidence < LLM_MIN_CONFIDENCE) && risk === "low") {
    risk = "medium";
    if (category === "safe") category = "unsure";
    llmAdviceUsable = false;
  }
  if (risk === "low" && category !== "safe") category = "safe";
  if (risk !== "low" && category === "safe") category = "unsure";

  return { category, risk, confidence, redFlags, sources, llmAdviceUsable, warnings };
}
