import { NextResponse } from "next/server";
import { LanguageSchema } from "@/core";
import { runCheck } from "@/server/checkService";
import { AppError } from "@/server/http/errors";
import { handle, readAudio, readJson } from "@/server/http/handler";
import { preflight } from "@/server/http/middleware";
import { getProviders } from "@/server/providers/registry";
import { CheckRequestSchema } from "@/server/schemas";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export function OPTIONS(req: Request): Response {
  return preflight(req);
}

/**
 * Public API v1. Check what a caller said: JSON `{ text, language? }` or multipart `audio`
 * (wav/webm/ogg, up to 2 MB). Text always works; audio needs a speech key (else 501 KEY_NOT_SET).
 * Auth: `Authorization: Bearer <key>` when HOSHIYAR_API_KEYS is set; open otherwise.
 */
export function POST(req: Request): Promise<Response> {
  return handle(req, "v1.check", { auth: true }, async (ctx) => {
    const isMultipart = (req.headers.get("content-type") ?? "").includes("multipart/form-data");
    if (isMultipart) {
      const { stt } = getProviders();
      if (!stt) throw new AppError("KEY_NOT_SET", "Speech-to-text key is not set. Send `text` instead.");
      const { audio, fields } = await readAudio(req);
      const requested = LanguageSchema.safeParse(fields.get("language"));
      const transcript = await stt.transcribe(audio, requested.success ? requested.data : "auto");
      if (!transcript.ok || transcript.value.text.length === 0) {
        throw new AppError("UPSTREAM_FAILED", "Could not transcribe the audio.");
      }
      const result = await runCheck({ text: transcript.value.text, language: requested.success ? requested.data : "auto", requestId: ctx.requestId });
      return NextResponse.json(result);
    }
    const body = await readJson(req, CheckRequestSchema);
    const result = await runCheck({ text: body.text, language: body.language ?? "auto", requestId: ctx.requestId });
    return NextResponse.json(result);
  });
}
