import { describe, expect, it } from "vitest";
import { loadConfig } from "@/server/config";

describe("site URL for link previews", () => {
  it("uses SITE_URL when it is set", () => {
    expect(loadConfig({ SITE_URL: "https://hoshiyar.example/path", VERCEL_URL: "x.vercel.app" }).siteUrl).toBe("https://hoshiyar.example");
  });

  it("falls back to Vercel's production hostname, then the deployment hostname", () => {
    expect(loadConfig({ VERCEL_PROJECT_PRODUCTION_URL: "hoshiyar.vercel.app", VERCEL_URL: "x.vercel.app" }).siteUrl).toBe("https://hoshiyar.vercel.app");
    expect(loadConfig({ VERCEL_URL: "x.vercel.app" }).siteUrl).toBe("https://x.vercel.app");
  });

  it("falls back to localhost with nothing set", () => {
    expect(loadConfig({}).siteUrl).toBe("http://localhost:3000");
  });
});
