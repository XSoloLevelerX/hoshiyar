import { z } from "zod";
import {
  CategorySchema,
  RiskSchema,
  countWords,
  detectScam,
  getAdvice,
  mergeResults,
  type CheckSource,
  type Language,
  type RiskLevel,
  type ScamCategory,
} from "@/core";

export interface ClientResult {
  category: ScamCategory;
  risk: RiskLevel;
  confidence: number;
  redFlags: string[];
  advice: string;
  sources: CheckSource[];
  warnings: string[];
}

const RemoteSchema = z.object({
  category: CategorySchema,
  risk: RiskSchema,
  confidence: z.number(),
  redFlags: z.array(z.string()),
  advice: z.string(),
  sources: z.array(z.enum(["keywords", "llm"])),
  warnings: z.array(z.string()).default([]),
});

/** Longer than the server worst case (LLM 6 s, plus one retry on a 5xx). */
const REMOTE_TIMEOUT_MS = 15000;

/** The offline engine, run right in the browser. Needs no network and no keys. */
export function classifyLocally(text: string, language: Language, opts: { lowQuality?: boolean; llmFailed?: boolean } = {}): ClientResult {
  const merged = mergeResults(detectScam(text, { language }), null, {
    wordCount: countWords(text),
    lowQuality: opts.lowQuality ?? false,
    llmFailed: opts.llmFailed ?? false,
  });
  return {
    category: merged.category,
    risk: merged.risk,
    confidence: merged.confidence,
    redFlags: merged.redFlags,
    advice: getAdvice(merged.category, merged.risk, language),
    sources: merged.sources,
    warnings: merged.warnings,
  };
}

/**
 * Classify a transcript. When the server has an LLM key it runs keyword + LLM in parallel;
 * on any failure we fall back to the in-browser engine, and the result can never be green.
 */
export async function classifyTranscript(
  text: string,
  language: Language,
  opts: { llm: boolean; lowQuality: boolean },
): Promise<ClientResult> {
  if (opts.llm && (typeof navigator === "undefined" || navigator.onLine)) {
    try {
      const res = await fetch("/api/classify", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ transcript: text, language, lowQuality: opts.lowQuality }),
        signal: AbortSignal.timeout(REMOTE_TIMEOUT_MS),
      });
      if (res.ok) {
        const parsed = RemoteSchema.safeParse(await res.json());
        if (parsed.success) return parsed.data;
      }
    } catch {
      // fall through to the local engine
    }
    return classifyLocally(text, language, { lowQuality: opts.lowQuality, llmFailed: true });
  }
  return classifyLocally(text, language, { lowQuality: opts.lowQuality });
}
