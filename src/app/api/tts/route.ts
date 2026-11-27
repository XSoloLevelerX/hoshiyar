import { AppError } from "@/server/http/errors";
import { handle, readJson } from "@/server/http/handler";
import { getProviders } from "@/server/providers/registry";
import { TtsRequestSchema } from "@/server/schemas";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

/** POST `{ text, language }` -> audio bytes from Sarvam Bulbul. 501 without a key (the browser then speaks it). */
export function POST(req: Request): Promise<Response> {
  return handle(req, "tts", { auth: false }, async () => {
    const { tts } = getProviders();
    if (!tts) throw new AppError("KEY_NOT_SET", "Text-to-speech key is not set.");
    const body = await readJson(req, TtsRequestSchema);
    const result = await tts.synthesize(body.text, body.language);
    if (!result.ok) throw new AppError("UPSTREAM_FAILED", "Text-to-speech failed. The browser voice will be used.");
    return new Response(new Uint8Array(result.value.bytes), { headers: { "Content-Type": result.value.mime, "Cache-Control": "no-store" } });
  });
}
