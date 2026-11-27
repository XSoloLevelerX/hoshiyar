import { NextResponse } from "next/server";
import { getProviders } from "@/server/providers/registry";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

/** Which optional services are configured. Booleans only: key values are never returned. */
export function GET(): NextResponse {
  const { stt, classifier, tts } = getProviders();
  return NextResponse.json({ stt: stt !== null, llm: classifier !== null, tts: tts !== null });
}
