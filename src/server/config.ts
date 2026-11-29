import "server-only";
import { z } from "zod";

/** Blank env values (as passed by `${VAR:-}` in compose) count as unset. */
const optional = z
  .string()
  .optional()
  .transform((v) => {
    const trimmed = v?.trim();
    return trimmed ? trimmed : undefined;
  });

const EnvSchema = z.object({
  SARVAM_API_KEY: optional,
  SARVAM_STT_MODEL: optional,
  SARVAM_TTS_MODEL: optional,
  SARVAM_TTS_SPEAKER: optional,
  ANTHROPIC_API_KEY: optional,
  ANTHROPIC_MODEL: optional,
  OPENAI_API_KEY: optional,
  OPENAI_BASE_URL: optional,
  OPENAI_MODEL: optional,
  HOSHIYAR_API_KEYS: optional,
  RATE_LIMIT_PER_MIN: optional,
  ALLOWED_ORIGINS: optional,
  EMBED_ALLOWED_ORIGINS: optional,
  WEBHOOK_URL: optional,
  WEBHOOK_SECRET: optional,
  LOG_LEVEL: optional,
  SITE_URL: optional,
  // Set by Vercel on its own builds; used only when SITE_URL is empty.
  VERCEL_PROJECT_PRODUCTION_URL: optional,
  VERCEL_URL: optional,
});

export const DEFAULT_TIMEOUT_MS = 8000;
/** The LLM is optional, so it gets a tighter budget: the keyword verdict is already in hand. */
export const LLM_TIMEOUT_MS = 6000;
export const WEBHOOK_TIMEOUT_MS = 5000;
export const DEFAULT_RATE_LIMIT_PER_MIN = 60;
export const MAX_AUDIO_BYTES = 2 * 1024 * 1024;
export const MAX_TEXT_CHARS = 2000;
export const MAX_TTS_CHARS = 1000;

export type LogLevel = "debug" | "info" | "warn" | "error";

export interface AppConfig {
  sarvam: { apiKey: string | undefined; sttModel: string; ttsModel: string; ttsSpeaker: string };
  anthropic: { apiKey: string | undefined; model: string };
  openai: { apiKey: string | undefined; baseUrl: string; model: string };
  apiKeys: string[];
  rateLimitPerMin: number;
  allowedOrigins: string[];
  embedAllowedOrigins: string;
  webhook: { url: string | undefined; secret: string | undefined };
  logLevel: LogLevel;
  /** Public URL, used for link previews. */
  siteUrl: string;
}

function parseLogLevel(v: string | undefined): LogLevel {
  return v === "debug" || v === "warn" || v === "error" ? v : "info";
}

/** Vercel gives bare hostnames ("app.vercel.app"). */
function withHttps(host: string | undefined): string | undefined {
  return host ? `https://${host}` : undefined;
}

function parseSiteUrl(v: string | undefined): string {
  try {
    return v ? new URL(v).origin : "http://localhost:3000";
  } catch {
    return "http://localhost:3000";
  }
}

/** Pure parser so tests can pass their own env. Never throws: bad values fall back to defaults. */
export function loadConfig(env: Record<string, string | undefined>): AppConfig {
  const parsed = EnvSchema.safeParse(env);
  const e = parsed.success ? parsed.data : EnvSchema.parse({});
  const rate = Number(e.RATE_LIMIT_PER_MIN);
  return {
    sarvam: {
      apiKey: e.SARVAM_API_KEY,
      sttModel: e.SARVAM_STT_MODEL ?? "saaras:v4",
      ttsModel: e.SARVAM_TTS_MODEL ?? "bulbul:v3",
      ttsSpeaker: e.SARVAM_TTS_SPEAKER ?? "shubh",
    },
    anthropic: { apiKey: e.ANTHROPIC_API_KEY, model: e.ANTHROPIC_MODEL ?? "claude-haiku-5-5" },
    openai: {
      apiKey: e.OPENAI_API_KEY,
      baseUrl: (e.OPENAI_BASE_URL ?? "https://api.openai.com/v1").replace(/\/+$/, ""),
      model: e.OPENAI_MODEL ?? "gpt-4o-mini",
    },
    apiKeys: (e.HOSHIYAR_API_KEYS ?? "")
      .split(",")
      .map((k) => k.trim())
      .filter(Boolean),
    rateLimitPerMin: Number.isFinite(rate) && rate > 0 ? Math.floor(rate) : DEFAULT_RATE_LIMIT_PER_MIN,
    allowedOrigins: (e.ALLOWED_ORIGINS ?? "*")
      .split(",")
      .map((o) => o.trim())
      .filter(Boolean),
    embedAllowedOrigins: e.EMBED_ALLOWED_ORIGINS ?? "*",
    webhook: { url: e.WEBHOOK_URL, secret: e.WEBHOOK_SECRET },
    logLevel: parseLogLevel(e.LOG_LEVEL),
    siteUrl: parseSiteUrl(e.SITE_URL || withHttps(e.VERCEL_PROJECT_PRODUCTION_URL || e.VERCEL_URL)),
  };
}

let cached: AppConfig | undefined;

/** The only place `process.env` is read. Cached after the first call. */
export function getConfig(): AppConfig {
  cached ??= loadConfig(process.env);
  return cached;
}

/** Test hook. */
export function setConfigForTests(config: AppConfig | undefined): void {
  cached = config;
}
