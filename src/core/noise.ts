/**
 * Seeded simulator of a noisy speech-recognition transcript, used by /demo and tests.
 * Same seed + same input always gives the same output, so accuracy numbers are repeatable.
 */

const CHAR_SUBSTITUTION_RATE = 0.12;
const WORD_DROP_RATE = 0.1;
const MISHEARING_RATE = 0.5;
export const DEFAULT_NOISE_SEED = 7;

/** Common ways a recogniser garbles Indian-English and Hinglish words. */
const MISHEARINGS: Record<string, string[]> = {
  otp: ["oh tea pee", "hotel", "o t b"],
  cbi: ["see be i", "sea bee eye"],
  police: ["palace", "polish"],
  arrest: ["a rest", "arrears"],
  digital: ["digit all", "digitally"],
  account: ["a count", "recount"],
  transfer: ["transport", "trans far"],
  kyc: ["k y see", "cake why see"],
  paise: ["pays", "pace"],
  bhejo: ["beju", "bhej"],
  lottery: ["lottery", "lorry"],
  parcel: ["partial", "parsal"],
  custody: ["costly", "custard"],
};

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const VOWELS = "aeiou";
const CONSONANTS = "bcdfghjklmnpqrstvwxyz";

function substituteChar(ch: string, rand: () => number): string {
  if (/[a-z]/i.test(ch)) {
    const pool = VOWELS.includes(ch.toLowerCase()) ? VOWELS : CONSONANTS;
    return pool[Math.floor(rand() * pool.length)] ?? ch;
  }
  // Indic scripts: nudge to the next code point in the same block (a nearby letter or matra).
  if (/\p{L}|\p{M}/u.test(ch)) return String.fromCodePoint((ch.codePointAt(0) ?? 0) + 1);
  return ch;
}

/**
 * @param text A clean transcript.
 * @param seed Any integer; defaults to a fixed seed.
 * @returns A degraded transcript: ~12% characters substituted, ~10% words dropped, some mishearings.
 */
export function simulateNoise(text: string, seed: number = DEFAULT_NOISE_SEED): string {
  const rand = mulberry32(seed);
  const words = text.split(/\s+/).filter(Boolean);
  const out: string[] = [];
  for (const word of words) {
    if (rand() < WORD_DROP_RATE) continue;
    const key = word.toLowerCase().replace(/[^a-z]/g, "");
    const alternatives = MISHEARINGS[key];
    if (alternatives && rand() < MISHEARING_RATE) {
      out.push(alternatives[Math.floor(rand() * alternatives.length)] ?? word);
      continue;
    }
    let garbled = "";
    for (const ch of word) garbled += rand() < CHAR_SUBSTITUTION_RATE ? substituteChar(ch, rand) : ch;
    out.push(garbled);
  }
  return out.join(" ");
}
