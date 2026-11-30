import { afterEach, beforeEach, describe, expect, it } from "vitest";
import {
  cleanName,
  contactsToSave,
  hasErrors,
  sanitizeNameInput,
  sanitizePhoneInput,
  validateContact,
  validateName,
  validatePhone,
} from "@/lib/validation";
import { buildWhatsAppLink, isValidWhatsAppNumber, normalizeWhatsAppNumber } from "@/lib/whatsapp";
import { looksLikeAudio, wavDurationSeconds } from "@/lib/audioQuality";
import { loadSettings } from "@/lib/storage";

describe("sanitizePhoneInput", () => {
  it("never keeps more than 10 digits, however much is typed", () => {
    expect(sanitizePhoneInput("987654321012345")).toBe("9876543210");
    expect(sanitizePhoneInput("98765432109").length).toBe(10);
  });

  it.each([
    ["+91 98765 43210", "9876543210"],
    ["+91-98765-43210", "9876543210"],
    ["919876543210", "9876543210"],
    ["098765 43210", "9876543210"],
    ["(987) 654-3210", "9876543210"],
  ])("cleans the pasted %j to %j", (input, expected) => {
    expect(sanitizePhoneInput(input)).toBe(expected);
  });

  it("drops letters, spaces and symbols", () => {
    expect(sanitizePhoneInput("98a76b54c32")).toBe("98765432");
    expect(sanitizePhoneInput("abc")).toBe("");
  });

  it("drops a leading 0, which no Indian mobile starts with", () => {
    expect(sanitizePhoneInput("0")).toBe("");
    expect(sanitizePhoneInput("00987")).toBe("987");
  });

  it("keeps a real number that happens to start with 91", () => {
    expect(sanitizePhoneInput("9123456789")).toBe("9123456789");
  });
});

describe("validatePhone", () => {
  it("accepts a 10-digit number starting with 6, 7, 8 or 9", () => {
    for (const n of ["6123456789", "7123456789", "8123456789", "9123456789"]) expect(validatePhone(n)).toBeNull();
  });

  it("rejects numbers that are too short", () => {
    expect(validatePhone("98765")).toBe("length");
  });

  it("rejects numbers starting with 1 to 5", () => {
    expect(validatePhone("5123456789")).toBe("start");
    expect(validatePhone("1234567890")).toBe("start");
  });

  it("treats empty as fine unless required", () => {
    expect(validatePhone("")).toBeNull();
    expect(validatePhone("", true)).toBe("required");
  });
});

describe("names", () => {
  it("removes digits, emoji and symbols while typing", () => {
    expect(sanitizeNameInput("Ravi123")).toBe("Ravi");
    expect(sanitizeNameInput("Ravi 😀 Kumar!")).toBe("Ravi Kumar");
    expect(sanitizeNameInput("<script>")).toBe("script");
  });

  it("keeps Indian scripts with their vowel signs, and . ' -", () => {
    expect(sanitizeNameInput("रवि कुमार")).toBe("रवि कुमार");
    expect(sanitizeNameInput("ரவி")).toBe("ரவி");
    expect(sanitizeNameInput("রবি")).toBe("রবি");
    expect(sanitizeNameInput("Dr. D'Souza-Rao")).toBe("Dr. D'Souza-Rao");
  });

  it("collapses repeated spaces, drops leading spaces and caps the length", () => {
    expect(sanitizeNameInput("   Ravi    Kumar")).toBe("Ravi Kumar");
    expect(sanitizeNameInput("a".repeat(100)).length).toBe(40);
  });

  it("needs at least one letter", () => {
    expect(validateName("...")).toBe("chars");
    expect(validateName("  ")).toBeNull();
    expect(validateName("  ", true)).toBe("required");
    expect(validateName("Ravi")).toBeNull();
  });

  it("cleanName trims the saved value", () => {
    expect(cleanName("  Ravi Kumar  ")).toBe("Ravi Kumar");
  });
});

describe("contact rows", () => {
  it("allows a completely empty row (it is just not saved)", () => {
    expect(validateContact({ name: "", number: "" })).toEqual({});
  });

  it("needs a number when a name is given, and a name when a number is given", () => {
    expect(validateContact({ name: "Ravi", number: "" })).toEqual({ number: "required" });
    expect(validateContact({ name: "", number: "9876543210" })).toEqual({ name: "required" });
  });

  it("reports a bad number on an otherwise filled row", () => {
    expect(validateContact({ name: "Ravi", number: "98765" })).toEqual({ number: "length" });
    expect(hasErrors([{}, { number: "length" }])).toBe(true);
    expect(hasErrors([{}, {}])).toBe(false);
  });

  it("saves only complete, valid rows", () => {
    expect(
      contactsToSave([
        { name: " Ravi ", number: "9876543210" },
        { name: "", number: "" },
        { name: "Asha", number: "123" },
      ]),
    ).toEqual([{ name: "Ravi", number: "9876543210" }]);
  });
});

describe("WhatsApp links", () => {
  it("prefixes +91 for a valid mobile", () => {
    expect(normalizeWhatsAppNumber("9876543210")).toBe("919876543210");
    expect(buildWhatsAppLink("9876543210", "hi")).toBe("https://wa.me/919876543210?text=hi");
  });

  it("refuses invalid numbers instead of sending to a wrong one", () => {
    expect(isValidWhatsAppNumber("12345")).toBe(false);
    expect(isValidWhatsAppNumber("5123456789")).toBe(false);
    expect(buildWhatsAppLink("12345", "hi")).toBe("https://wa.me/?text=hi");
  });
});

describe("voice-note files", () => {
  it("accepts audio by type, or by extension when the type is blank", () => {
    expect(looksLikeAudio({ name: "a.bin", type: "audio/ogg" })).toBe(true);
    expect(looksLikeAudio({ name: "note.opus", type: "" })).toBe(true);
    expect(looksLikeAudio({ name: "photo.jpg", type: "image/jpeg" })).toBe(false);
    expect(looksLikeAudio({ name: "doc.pdf", type: "" })).toBe(false);
  });

  it("computes the duration of a 16 kHz mono WAV", () => {
    expect(wavDurationSeconds(44 + 32_000 * 60)).toBe(60);
    expect(wavDurationSeconds(10)).toBe(0);
  });
});

describe("loading saved settings", () => {
  const store = new Map<string, string>();
  beforeEach(() => {
    store.clear();
    (globalThis as unknown as { window: unknown }).window = {
      localStorage: { getItem: (k: string) => store.get(k) ?? null, setItem: (k: string, v: string) => store.set(k, v) },
    };
  });
  afterEach(() => {
    delete (globalThis as unknown as { window?: unknown }).window;
  });

  it("repairs numbers saved by older versions instead of losing them", () => {
    store.set(
      "hoshiyar.settings.v1",
      JSON.stringify({ language: "ta", name: "Kamla1", contacts: [{ name: "Ravi", number: "+91 98765-43210" }], onboarded: true }),
    );
    expect(loadSettings()).toEqual({ language: "ta", name: "Kamla", contacts: [{ name: "Ravi", number: "9876543210" }], onboarded: true });
  });

  it("drops only a contact that cannot be repaired, keeping the rest of the profile", () => {
    store.set(
      "hoshiyar.settings.v1",
      JSON.stringify({ language: "hi", name: "Kamla", contacts: [{ name: "Bad", number: "12345" }, { name: "Asha", number: "9123456789" }], onboarded: true }),
    );
    const s = loadSettings();
    expect(s.onboarded).toBe(true);
    expect(s.contacts).toEqual([{ name: "Asha", number: "9123456789" }]);
  });

  it("falls back to defaults for garbage", () => {
    store.set("hoshiyar.settings.v1", "{not json");
    expect(loadSettings().onboarded).toBe(false);
  });
});
