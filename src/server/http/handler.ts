import "server-only";
import type { ZodType } from "zod";
import { MAX_AUDIO_BYTES } from "../config";
import { log } from "../log";
import { AppError, toErrorResponse } from "./errors";
import { guardRequest, type GuardOptions, type RequestContext } from "./middleware";

const MAX_JSON_BYTES = 64 * 1024;

/**
 * Wrap a route: request id, CORS, auth, rate limit, uniform errors, and a log line with
 * route, latency and outcome (never the body).
 */
export async function handle(
  req: Request,
  route: string,
  options: GuardOptions,
  fn: (ctx: RequestContext) => Promise<Response>,
): Promise<Response> {
  const guard = guardRequest(req, options);
  if (!guard.ok) return guard.response;
  const { ctx } = guard;
  const started = Date.now();
  try {
    const response = await fn(ctx);
    for (const [key, value] of Object.entries(ctx.headers)) response.headers.set(key, value);
    log("debug", "request handled", { requestId: ctx.requestId, route, latencyMs: Date.now() - started, outcome: String(response.status) });
    return response;
  } catch (err) {
    const expected = err instanceof AppError;
    log(expected ? "info" : "error", expected ? "request rejected" : "unhandled error", {
      requestId: ctx.requestId,
      route,
      latencyMs: Date.now() - started,
      outcome: expected ? err.code : "INTERNAL",
    });
    return toErrorResponse(err, ctx.requestId, ctx.headers);
  }
}

/** Parse and validate a JSON body. */
export async function readJson<T>(req: Request, schema: ZodType<T>): Promise<T> {
  const declared = Number(req.headers.get("content-length") ?? 0);
  if (declared > MAX_JSON_BYTES) throw new AppError("INVALID_INPUT", "Request body is too large.");
  const raw: unknown = await req.json().catch(() => undefined);
  const parsed = schema.safeParse(raw);
  if (!parsed.success) throw new AppError("INVALID_INPUT", "The request body is not valid.");
  return parsed.data;
}

const AUDIO_TYPES = /^(audio\/|video\/webm|application\/ogg)/;

/** Pull the `audio` file out of multipart form data, enforcing type and size limits. */
export async function readAudio(req: Request): Promise<{ audio: Blob; fields: FormData }> {
  const declared = Number(req.headers.get("content-length") ?? 0);
  if (declared > MAX_AUDIO_BYTES + 64 * 1024) throw new AppError("INVALID_INPUT", "Audio is larger than 2 MB.");
  const form = await req.formData().catch(() => undefined);
  const file = form?.get("audio");
  if (!form || !(file instanceof Blob) || file.size === 0) throw new AppError("INVALID_INPUT", "Send an `audio` file.");
  if (file.size > MAX_AUDIO_BYTES) throw new AppError("INVALID_INPUT", "Audio is larger than 2 MB.");
  if (file.type && !AUDIO_TYPES.test(file.type)) throw new AppError("INVALID_INPUT", "Unsupported audio type.");
  return { audio: file, fields: form };
}
