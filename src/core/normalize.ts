/**
 * Text normalisation shared by the spotter, the lexicon and the noise tests.
 * Goal: many spellings of the same spoken word collapse to one comparable form.
 */

const DIGIT_BLOCKS: Array<[number, number]> = [
  [0x0966, 0x096f], // Devanagari
  [0x09e6, 0x09ef], // Bengali
  [0x0be6, 0x0bef], // Tamil
];

function foldDigits(text: string): string {
  let out = "";
  for (const ch of text) {
    const cp = ch.codePointAt(0) ?? 0;
    const block = DIGIT_BLOCKS.find(([lo, hi]) => cp >= lo && cp <= hi);
    out += block ? String(cp - block[0]) : ch;
  }
  return out;
}

/** Spoken or mis-transcribed spellings of the words that matter most. Order matters. */
const VARIANTS: Array<[RegExp, string]> = [
  [/\bsi+ ?bi+ ?ai+\b/g, "cbi"],
  [/\bsee ?bee ?(?:eye|i)\b/g, "cbi"],
  [/\bsibiai\b/g, "cbi"],
  [/\b(?:oh|o|owe) ?(?:tea|tee|ti|t) ?(?:pee|pi|p)\b/g, "otp"],
  [/\bo ?ti ?pi\b/g, "otp"],
  [/\bkay ?(?:why|y) ?(?:see|c)\b/g, "kyc"],
  [/\bke ?wai ?(?:si|c)\b/g, "kyc"],
  [/\bare?st(?:ed)?\b/g, "arrest"],
  [/\barrst\b/g, "arrest"],
  [/\bdigi?tal\b/g, "digital"],
  [/\bpolice?s?\b/g, "police"],
  [/\bpolis\b/g, "police"],
  [/\bupi ?pin\b/g, "upi pin"],
  [/\baadh?ar\b/g, "aadhaar"],
  [/\badhar\b/g, "aadhaar"],
  [/\baadhar\b/g, "aadhaar"],
];

/** Collapse "o t p", "k y c", "c b i" (3+ single letters in a row) into one token. */
function collapseSpelledLetters(text: string): string {
  return text.replace(/\b(?:[a-z] ){2,}[a-z]\b/g, (m) => m.replace(/ /g, ""));
}

/**
 * Lowercase, strip punctuation and Devanagari nukta, fold digits, collapse spaces and
 * map known romanisation variants. Output is safe to tokenise on single spaces.
 */
export function normalize(input: string): string {
  let text = input.normalize("NFD").replace(/़/g, "").normalize("NFC");
  text = text.replace(/ँ/g, "ं"); // chandrabindu -> anusvara
  text = text.replace(/₹/g, " rupees ").replace(/‍|‌/g, "");
  text = foldDigits(text).toLowerCase();
  text = text.replace(/[^\p{L}\p{N}\p{M}\s]/gu, " ").replace(/\s+/g, " ").trim();
  text = collapseSpelledLetters(text);
  for (const [pattern, replacement] of VARIANTS) text = text.replace(pattern, replacement);
  return text.replace(/\s+/g, " ").trim();
}

const LATIN_ONLY = /^[a-z0-9]+$/;

/**
 * Phonetic skeleton for Latin tokens so "arrest"/"arest", "paise"/"paisa", "bheejo"/"bhejo"
 * compare equal. Non-Latin tokens are returned unchanged.
 */
export function fold(token: string): string {
  if (!LATIN_ONLY.test(token)) return token;
  return token
    .replace(/ph/g, "f")
    .replace(/w/g, "v")
    .replace(/[ck]+/g, "k")
    .replace(/q/g, "k")
    .replace(/(.)\1+/g, "$1");
}

export function tokenize(normalized: string): string[] {
  return normalized.length === 0 ? [] : normalized.split(" ");
}

export function countWords(text: string): number {
  return tokenize(normalize(text)).length;
}

/** Levenshtein distance with an early exit once it exceeds `max` (returns max + 1). */
export function levenshtein(a: string, b: string, max = Infinity): number {
  if (a === b) return 0;
  const la = a.length;
  const lb = b.length;
  if (Math.abs(la - lb) > max) return max + 1;
  let prev = Array.from({ length: lb + 1 }, (_, i) => i);
  for (let i = 1; i <= la; i++) {
    const cur = [i];
    let rowMin = i;
    for (let j = 1; j <= lb; j++) {
      const cost = a.charCodeAt(i - 1) === b.charCodeAt(j - 1) ? 0 : 1;
      const v = Math.min((prev[j] ?? 0) + 1, (cur[j - 1] ?? 0) + 1, (prev[j - 1] ?? 0) + cost);
      cur.push(v);
      if (v < rowMin) rowMin = v;
    }
    if (rowMin > max) return max + 1;
    prev = cur;
  }
  return prev[lb] ?? max + 1;
}
