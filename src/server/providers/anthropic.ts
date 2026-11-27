import "server-only";
import { z } from "zod";
import { LLM_TIMEOUT_MS } from "../config";
import { fetchWithRetry } from "./http";
import { buildSystemPrompt, buildUserMessage, parseLlmReply } from "./llmPrompt";
import type { Classifier } from "./types";

const MAX_TOKENS = 400;

const MessagesResponse = z.object({
  content: z.array(z.object({ type: z.string(), text: z.string().optional() })),
});

export function createAnthropicClassifier(settings: { apiKey: string; model: string }): Classifier {
  return {
    name: "anthropic",
    async classify(transcript, language) {
      const response = await fetchWithRetry("https://api.anthropic.com/v1/messages", () => ({
        method: "POST",
        headers: {
          "x-api-key": settings.apiKey,
          "anthropic-version": "2023-06-01",
          "content-type": "application/json",
        },
        body: JSON.stringify({
          model: settings.model,
          max_tokens: MAX_TOKENS,
          system: buildSystemPrompt(language),
          messages: [{ role: "user", content: buildUserMessage(transcript) }],
        }),
      }), LLM_TIMEOUT_MS);
      if (!response.ok) return response;
      if (!response.value.ok) {
        return { ok: false, error: { code: "UPSTREAM_FAILED", message: `Classifier returned ${response.value.status}.` } };
      }
      const body = MessagesResponse.safeParse(await response.value.json().catch(() => null));
      const text = body.success ? body.data.content.find((c) => c.type === "text")?.text : undefined;
      if (!text) return { ok: false, error: { code: "BAD_RESPONSE", message: "Unexpected classifier response." } };
      return parseLlmReply(text);
    },
  };
}
