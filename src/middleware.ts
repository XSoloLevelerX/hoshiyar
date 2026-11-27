import { NextResponse } from "next/server";
import { getConfig } from "@/server/config";

/** /embed may only be framed by the origins in EMBED_ALLOWED_ORIGINS (default: any). */
export function middleware() {
  const origins = getConfig().embedAllowedOrigins.split(",").map((o) => o.trim()).filter(Boolean);
  const response = NextResponse.next();
  response.headers.set("Content-Security-Policy", `frame-ancestors ${origins.length > 0 ? origins.join(" ") : "'none'"}`);
  return response;
}

export const config = { matcher: ["/embed"] };
