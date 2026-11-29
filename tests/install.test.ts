import { describe, expect, it } from "vitest";
import { installPath, type InstallEnv } from "@/lib/install";

const IPHONE = "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1";
const MAC_SAFARI = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Safari/605.1.15";
const MAC_CHROME = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";

const env = (over: Partial<InstallEnv>): InstallEnv => ({ userAgent: MAC_CHROME, maxTouchPoints: 0, standalone: false, hasPrompt: false, ...over });

describe("installPath", () => {
  it("says installed when already running as an app", () => {
    expect(installPath(env({ standalone: true, hasPrompt: true }))).toBe("installed");
  });
  it("offers the browser's own install dialog when it is available", () => {
    expect(installPath(env({ hasPrompt: true }))).toBe("prompt");
  });
  it("gives Home Screen steps on iPhone", () => {
    expect(installPath(env({ userAgent: IPHONE, maxTouchPoints: 5 }))).toBe("ios");
  });
  it("treats an iPad that reports a Mac user agent as iPad", () => {
    expect(installPath(env({ userAgent: MAC_SAFARI, maxTouchPoints: 5 }))).toBe("ios");
  });
  it("gives Add to Dock steps in Safari on a Mac", () => {
    expect(installPath(env({ userAgent: MAC_SAFARI }))).toBe("macSafari");
  });
  it("falls back to the address-bar install icon in Chrome without a prompt", () => {
    expect(installPath(env({ userAgent: MAC_CHROME }))).toBe("other");
  });
});
