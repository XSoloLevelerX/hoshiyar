import "server-only";
import { z } from "zod";
import { LLM_TIMEOUT_MS } from "../config";
import { fetchWithRetry } from "./http";
import { buildSystemPrompt, buildUserMessage, parseLlmReply } from "./llmPrompt";
import type { Classifier } from "./types";

const MAX_TOKENS = 400;

const ChatResponse = z.object({
  choices: z.array(z.object({ message: z.object({ content: z.string().nullable() }) })).min(1),
});

/** Works with OpenAI and any OpenAI-compatible endpoint (set OPENAI_BASE_URL). */
export function createOpenAiClassifier(settings: { apiKey: string; baseUrl: string; model: string }): Classifier {
  return {
    name: "openai",
    async classify(transcript, language) {
      const response = await fetchWithRetry(`${settings.baseUrl}/chat/completions`, () => ({
        method: "POST",
        headers: { Authorization: `Bearer ${settings.apiKey}`, "content-type": "application/json" },
        body: JSON.stringify({
          model: settings.model,
          max_tokens: MAX_TOKENS,
          temperature: 0,
          response_format: { type: "json_object" },
          messages: [
            { role: "system", content: buildSystemPrompt(language) },
            { role: "user", content: buildUserMessage(transcript) },
          ],
        }),
      }), LLM_TIMEOUT_MS);
      if (!response.ok) return response;
      if (!response.value.ok) {
        return { ok: false, error: { code: "UPSTREAM_FAILED", message: `Classifier returned ${response.value.status}.` } };
      }
      const body = ChatResponse.safeParse(await response.value.json().catch(() => null));
      const text = body.success ? body.data.choices[0]?.message.content : undefined;
      if (!text) return { ok: false, error: { code: "BAD_RESPONSE", message: "Unexpected classifier response." } };
      return parseLlmReply(text);
    },
  };
}
