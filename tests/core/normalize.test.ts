import { describe, expect, it } from "vitest";
import { countWords, fold, levenshtein, normalize } from "@/core";

describe("normalize", () => {
  it("lowercases, strips punctuation and collapses spaces", () => {
    expect(normalize("  Hello,   WORLD!!  ")).toBe("hello world");
  });

  it("removes the Devanagari nukta so क़ and क compare equal", () => {
    expect(normalize("क़ानून")).toBe(normalize("कानून"));
  });

  it("folds Devanagari, Bengali and Tamil digits to ASCII", () => {
    expect(normalize("४ लाख")).toBe("4 लाख");
    expect(normalize("১০ টাকা")).toBe("10 টাকা");
    expect(normalize("௫ ரூபாய்")).toBe("5 ரூபாய்");
  });

  it.each([
    ["o t p batao", "otp batao"],
    ["k y c update", "kyc update"],
    ["c b i officer", "cbi officer"],
    ["sibiai se bol raha hoon", "cbi se bol raha hoon"],
    ["oh tea pee do", "otp do"],
    ["digital arest", "digital arrest"],
  ])("maps the variant %j to %j", (input, expected) => {
    expect(normalize(input)).toBe(expected);
  });

  it("turns the rupee sign into a word", () => {
    expect(normalize("₹5000")).toContain("rupees");
  });
});

describe("fold", () => {
  it("makes common romanisation variants equal", () => {
    expect(fold("arrest")).toBe(fold("arest"));
    expect(fold("bheejo")).toBe(fold("bhejo"));
    expect(fold("phone")).toBe(fold("fone"));
  });

  it("leaves non-Latin tokens alone", () => {
    expect(fold("पुलिस")).toBe("पुलिस");
  });
});

describe("levenshtein", () => {
  it("computes edit distance", () => {
    expect(levenshtein("kitten", "sitting")).toBe(3);
    expect(levenshtein("same", "same")).toBe(0);
  });

  it("exits early once the bound is exceeded", () => {
    expect(levenshtein("abcdefgh", "zzzzzzzz", 2)).toBeGreaterThan(2);
  });
});

describe("countWords", () => {
  it("counts words after normalisation", () => {
    expect(countWords("OTP, bhejo!")).toBe(2);
    expect(countWords("")).toBe(0);
  });
});
