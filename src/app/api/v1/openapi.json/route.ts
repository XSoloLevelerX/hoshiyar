import { NextResponse } from "next/server";
import { handle } from "@/server/http/handler";
import { preflight } from "@/server/http/middleware";
import { buildOpenApiDocument } from "@/server/openapi";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export function OPTIONS(req: Request): Response {
  return preflight(req);
}

/** OpenAPI 3.1 document, generated from the zod schemas. */
export function GET(req: Request): Promise<Response> {
  return handle(req, "v1.openapi", { auth: false }, async () => NextResponse.json(buildOpenApiDocument()));
}
