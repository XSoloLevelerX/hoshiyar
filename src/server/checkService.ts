import "server-only";
import {
  HELPLINE,
  REPORT_URL,
  countWords,
  detectScam,
  getAdvice,
  guessLanguage,
  mergeResults,
  type Language,
} from "@/core";
import { getConfig, type AppConfig } from "./config";
import { log } from "./log";
import { getProviders, type Providers } from "./providers/registry";
import { API_VERSION, type CheckResponse } from "./schemas";
import { sendCheckWebhook } from "./webhooks";

export interface CheckInput {
  text: string;
  language: Language | "auto";
  requestId: string;
  /** The audio was noisy or the speech engine was unsure: result can never be green. */
  lowQuality?: boolean;
}

export interface CheckDeps {
  providers: Providers;
  config: AppConfig;
}

/**
 * One check: keyword spotter and (if configured) the LLM run in parallel, results are merged
 * with "unsure is never green", advice is chosen, and a webhook is fired for risky results.
 * Never throws for provider problems; they surface in `warnings` and `sources`.
 */
export async function runCheck(
  input: CheckInput,
  deps: CheckDeps = { providers: getProviders(), config: getConfig() },
): Promise<CheckResponse> {
  const started = Date.now();
  const language: Language = input.language === "auto" ? guessLanguage(input.text) : input.language;
  const { classifier } = deps.providers;

  const keyword = detectScam(input.text, { language });
  const llmResult = classifier ? await classifier.classify(input.text, language) : null;

  const merged = mergeResults(keyword, llmResult?.ok ? llmResult.value : null, {
    wordCount: countWords(input.text),
    llmFailed: llmResult ? !llmResult.ok : false,
    lowQuality: input.lowQuality ?? false,
  });

  const llmAdvice = llmResult?.ok && merged.llmAdviceUsable ? llmResult.value.advice : undefined;
  const response: CheckResponse = {
    id: crypto.randomUUID(),
    risk: merged.risk,
    category: merged.category,
    confidence: Math.round(merged.confidence * 100) / 100,
    redFlags: merged.redFlags,
    advice: { text: llmAdvice ?? getAdvice(merged.category, merged.risk, language), language },
    actions: { helpline: HELPLINE, reportUrl: REPORT_URL },
    sources: merged.sources,
    mode: merged.sources.includes("llm") ? "ai" : "offline",
    version: API_VERSION,
    ...(merged.warnings.length > 0 ? { warnings: merged.warnings } : {}),
  };

  log("info", "check completed", {
    requestId: input.requestId,
    route: "check",
    provider: classifier?.name ?? "keywords",
    outcome: llmResult ? (llmResult.ok ? "llm_ok" : "llm_failed") : "keywords_only",
    risk: response.risk,
    latencyMs: Date.now() - started,
    textLength: input.text.length,
  });

  sendCheckWebhook(
    { event: "check.completed", id: response.id, risk: response.risk, category: response.category, language, createdAt: new Date().toISOString() },
    deps.config,
    input.requestId,
  );
  return response;
}
