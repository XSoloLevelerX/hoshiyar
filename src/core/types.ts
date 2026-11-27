import { z } from "zod";

export const LANGUAGES = ["hi", "en", "mr", "ta", "bn"] as const;
export const LanguageSchema = z.enum(LANGUAGES);
export type Language = z.infer<typeof LanguageSchema>;

export const SCAM_CATEGORIES = [
  "digital_arrest",
  "kyc_otp",
  "relative_emergency",
  "refund_or_lottery",
  "job_or_investment",
  "courier_customs",
  "utility_disconnection",
] as const;
export const CATEGORIES = [...SCAM_CATEGORIES, "safe", "unsure"] as const;
export const CategorySchema = z.enum(CATEGORIES);
export type ScamCategory = z.infer<typeof CategorySchema>;

export const RISK_LEVELS = ["low", "medium", "high"] as const;
export const RiskSchema = z.enum(RISK_LEVELS);
export type RiskLevel = z.infer<typeof RiskSchema>;

export const RISK_ORDER: Record<RiskLevel, number> = { low: 0, medium: 1, high: 2 };

export const DetectionResultSchema = z.object({
  category: CategorySchema,
  risk: RiskSchema,
  confidence: z.number().min(0).max(1),
  redFlags: z.array(z.string()),
});
export type DetectionResult = z.infer<typeof DetectionResultSchema>;

export type CheckSource = "keywords" | "llm";

/** Output of the merge step: the final verdict plus how it was reached. */
export interface MergedResult extends DetectionResult {
  sources: CheckSource[];
  /** True when the LLM's own advice text may be used (it agrees with the final verdict). */
  llmAdviceUsable: boolean;
  /** Non-fatal problems, e.g. "llm_failed". Never hidden from the caller. */
  warnings: string[];
}

// ---- Thresholds (no magic numbers elsewhere) ----------------------------------------------

/** Total score at or above which a transcript is "high" (red). */
export const HIGH_SCORE = 6;
/** Total score at or above which a transcript is "medium" (amber). */
export const MEDIUM_SCORE = 2;
/** Safe-signal score needed before a quiet transcript may be called "low" (green). */
export const STRONG_SAFE_SCORE = 3;
/** Fewer words than this can never be called green: not enough to judge. */
export const MIN_WORDS = 3;
/** LLM confidence below this turns a "low" verdict amber. */
export const LLM_MIN_CONFIDENCE = 0.6;

// Audio quality gates, shared by UI and tests.
export const MIN_DURATION_MS = 1500;
export const MAX_DURATION_MS = 60_000;
/** Average RMS (0..1) under which a recording counts as silence. */
export const SILENCE_RMS = 0.008;
/** Below this speech-to-noise ratio the recording is too noisy to trust. */
export const MIN_SNR_DB = 10;
/** Browser speech confidence under this means "probably misheard". */
export const MIN_STT_CONFIDENCE = 0.45;

export const HELPLINE = "1930";
export const REPORT_URL = "https://cybercrime.gov.in";
