import { describe, expect, it } from "vitest";
import { judgeAudio, estimateSnrDb, summarizeFrames } from "@/lib/audioQuality";
import { buildWhatsAppLink, isValidWhatsAppNumber, normalizeWhatsAppNumber } from "@/lib/whatsapp";
import { encodeWav } from "@/lib/wav";
import { DICTIONARIES } from "@/i18n";
import { LANGUAGES } from "@/core";

const frames = (quiet: number, loud: number, n = 100) => Array.from({ length: n }, (_, i) => (i % 3 === 0 ? loud : quiet));

describe("whatsapp links", () => {
  it("adds +91 to 10-digit numbers and strips punctuation", () => {
    expect(normalizeWhatsAppNumber("+91 98765-43210")).toBe("919876543210");
    expect(normalizeWhatsAppNumber("98765 43210")).toBe("919876543210");
  });

  it("builds a wa.me link with the message encoded", () => {
    const link = buildWhatsAppLink("9876543210", "Warning: Ravi may be on a scam call (digital arrest). Please call them.");
    expect(link.startsWith("https://wa.me/919876543210?text=")).toBe(true);
    expect(decodeURIComponent(link.split("text=")[1] ?? "")).toContain("Warning: Ravi may be on a scam call");
  });

  it("validates numbers", () => {
    expect(isValidWhatsAppNumber("9876543210")).toBe(true);
    expect(isValidWhatsAppNumber("12345")).toBe(false);
  });
});

describe("audio quality", () => {
  it("rejects recordings shorter than 1.5 seconds", () => {
    expect(judgeAudio(summarizeFrames(frames(0.01, 0.2), 1000))).toBe("tooShort");
  });

  it("rejects silence", () => {
    expect(judgeAudio(summarizeFrames(frames(0.001, 0.002), 3000))).toBe("tooShort");
  });

  it("rejects noisy audio below about 10 dB SNR", () => {
    const stats = summarizeFrames(frames(0.05, 0.08), 3000);
    expect(stats.snrDb).toBeLessThan(10);
    expect(judgeAudio(stats)).toBe("tooNoisy");
  });

  it("accepts clear speech with pauses", () => {
    const stats = summarizeFrames(frames(0.004, 0.15), 3000);
    expect(stats.snrDb).toBeGreaterThan(10);
    expect(judgeAudio(stats)).toBe("ok");
  });

  it("skips level checks when levels are unknown, but still enforces duration", () => {
    expect(judgeAudio({ durationMs: 3000, avgRms: null, snrDb: null })).toBe("ok");
    expect(judgeAudio({ durationMs: 500, avgRms: null, snrDb: null })).toBe("tooShort");
  });

  it("returns null SNR when there are too few frames", () => {
    expect(estimateSnrDb([0.1, 0.2])).toBeNull();
  });
});

describe("wav encoder", () => {
  it("writes a 16 kHz mono 16-bit PCM header", async () => {
    const blob = encodeWav(new Float32Array([0, 0.5, -0.5, 1]));
    const view = new DataView(await blob.arrayBuffer());
    expect(String.fromCharCode(view.getUint8(0), view.getUint8(1), view.getUint8(2), view.getUint8(3))).toBe("RIFF");
    expect(view.getUint16(22, true)).toBe(1);
    expect(view.getUint32(24, true)).toBe(16000);
    expect(view.getUint16(34, true)).toBe(16);
    expect(view.getUint32(40, true)).toBe(8);
    expect(blob.size).toBe(44 + 8);
  });
});

describe("i18n dictionaries", () => {
  it.each(LANGUAGES)("%s has no empty strings and keeps placeholders", (language) => {
    const dict = DICTIONARIES[language];
    for (const [key, value] of Object.entries(dict)) expect(value.trim().length, key).toBeGreaterThan(0);
    expect(dict.whatsappMessage).toContain("{name}");
    expect(dict.whatsappMessage).toContain("{category}");
    expect(dict.alertNamed).toContain("{name}");
  });

  it("shows the exact status pill text in every language", () => {
    for (const l of LANGUAGES) {
      expect(DICTIONARIES[l].pillOffline).toBe("Offline AI mode");
      expect(DICTIONARIES[l].pillAi).toBe("Sarvam + AI mode");
    }
  });
});
