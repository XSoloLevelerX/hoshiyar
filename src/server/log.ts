import "server-only";
import { getConfig, type LogLevel } from "./config";

const ORDER: Record<LogLevel, number> = { debug: 0, info: 1, warn: 2, error: 3 };

export interface LogFields {
  requestId?: string;
  route?: string;
  latencyMs?: number;
  provider?: string;
  outcome?: string;
  risk?: string;
  [key: string]: string | number | boolean | undefined;
}

/**
 * Structured JSON log line. Callers must never pass transcripts, audio, names, phone
 * numbers or keys: log lengths or outcomes instead.
 */
export function log(level: LogLevel, message: string, fields: LogFields = {}): void {
  if (ORDER[level] < ORDER[getConfig().logLevel]) return;
  const line = JSON.stringify({ time: new Date().toISOString(), level, message, ...fields });
  if (level === "error") console.error(line);
  else if (level === "warn") console.warn(line);
  else console.log(line);
}
