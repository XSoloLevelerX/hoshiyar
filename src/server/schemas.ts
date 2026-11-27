import { z } from "zod";
import { extendZodWithOpenApi } from "@asteasolutions/zod-to-openapi";
import { CategorySchema, LanguageSchema, RiskSchema } from "@/core";
import { MAX_TEXT_CHARS } from "./config";

extendZodWithOpenApi(z);

export const API_VERSION = "1";

export const CheckRequestSchema = z
  .object({
    text: z.string().trim().min(1).max(MAX_TEXT_CHARS).openapi({ example: "Main CBI se bol raha hoon, aap digital arrest mein hain" }),
    language: z.union([LanguageSchema, z.literal("auto")]).optional().openapi({ description: "Reply language. 'auto' picks it from the script of the text." }),
    speak: z.boolean().optional().openapi({ description: "Reserved for clients that want to speak the advice themselves." }),
  })
  .openapi("CheckRequest");

export const CheckResponseSchema = z
  .object({
    id: z.string(),
    risk: RiskSchema,
    category: CategorySchema,
    confidence: z.number().min(0).max(1),
    redFlags: z.array(z.string()),
    advice: z.object({ text: z.string(), language: LanguageSchema }),
    actions: z.object({ helpline: z.string(), reportUrl: z.string() }),
    sources: z.array(z.enum(["keywords", "llm"])),
    mode: z.enum(["offline", "ai"]),
    version: z.literal(API_VERSION),
    warnings: z.array(z.string()).optional().openapi({ description: "Non-fatal problems such as llm_failed." }),
  })
  .openapi("CheckResponse");
export type CheckResponse = z.infer<typeof CheckResponseSchema>;

export const ErrorResponseSchema = z
  .object({
    error: z.object({
      code: z.enum(["KEY_NOT_SET", "INVALID_INPUT", "RATE_LIMITED", "UNAUTHORIZED", "UPSTREAM_FAILED", "INTERNAL"]),
      message: z.string(),
      requestId: z.string(),
    }),
  })
  .openapi("ErrorResponse");

export const HealthResponseSchema = z
  .object({
    status: z.literal("ok"),
    version: z.literal(API_VERSION),
    providers: z.object({ stt: z.boolean(), llm: z.boolean(), tts: z.boolean() }),
  })
  .openapi("HealthResponse");

/** Body of the internal /api/classify route used by the web app. */
export const ClassifyRequestSchema = z.object({
  transcript: z.string().trim().min(1).max(MAX_TEXT_CHARS),
  language: LanguageSchema,
  lowQuality: z.boolean().optional(),
});

export const TtsRequestSchema = z.object({
  text: z.string().trim().min(1).max(1000),
  language: LanguageSchema,
});
