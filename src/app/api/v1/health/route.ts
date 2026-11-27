import { NextResponse } from "next/server";
import { handle } from "@/server/http/handler";
import { preflight } from "@/server/http/middleware";
import { getProviders } from "@/server/providers/registry";
import { API_VERSION } from "@/server/schemas";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export function OPTIONS(req: Request): Response {
  return preflight(req);
}

/** Liveness plus which optional providers are configured (booleans only). Used by the Docker healthcheck. */
export function GET(req: Request): Promise<Response> {
  return handle(req, "v1.health", { auth: false }, async () => {
    const { stt, classifier, tts } = getProviders();
    return NextResponse.json({ status: "ok", version: API_VERSION, providers: { stt: stt !== null, llm: classifier !== null, tts: tts !== null } });
  });
}
