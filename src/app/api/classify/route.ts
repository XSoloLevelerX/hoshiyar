import { NextResponse } from "next/server";
import { handle, readJson } from "@/server/http/handler";
import { runCheck } from "@/server/checkService";
import { ClassifyRequestSchema } from "@/server/schemas";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

/**
 * Internal route for the web app. Always runs the keyword spotter; adds the LLM when a key is set.
 * Returns the public check shape plus `advice` as a plain string and a `source` label.
 */
export function POST(req: Request): Promise<Response> {
  return handle(req, "classify", { auth: false }, async (ctx) => {
    const body = await readJson(req, ClassifyRequestSchema);
    const result = await runCheck({ text: body.transcript, language: body.language, requestId: ctx.requestId, lowQuality: body.lowQuality ?? false });
    return NextResponse.json({
      category: result.category,
      risk: result.risk,
      confidence: result.confidence,
      redFlags: result.redFlags,
      advice: result.advice.text,
      source: result.sources.join("+"),
      sources: result.sources,
      warnings: result.warnings ?? [],
    });
  });
}
