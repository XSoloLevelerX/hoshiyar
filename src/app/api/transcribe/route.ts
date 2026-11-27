import { NextResponse } from "next/server";
import { LanguageSchema } from "@/core";
import { AppError } from "@/server/http/errors";
import { handle, readAudio } from "@/server/http/handler";
import { getProviders } from "@/server/providers/registry";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

/** POST multipart `audio` (16 kHz mono WAV preferred) -> `{ transcript, languageCode }`. 501 without a Sarvam key. */
export function POST(req: Request): Promise<Response> {
  return handle(req, "transcribe", { auth: false }, async () => {
    const { stt } = getProviders();
    if (!stt) throw new AppError("KEY_NOT_SET", "Speech-to-text key is not set.");
    const { audio, fields } = await readAudio(req);
    const hint = LanguageSchema.safeParse(fields.get("language"));
    const result = await stt.transcribe(audio, hint.success ? hint.data : "auto");
    if (!result.ok) throw new AppError("UPSTREAM_FAILED", "Speech-to-text failed. Use the browser transcript instead.");
    return NextResponse.json({ transcript: result.value.text, languageCode: result.value.languageCode ?? null, confidence: result.value.confidence ?? null });
  });
}
