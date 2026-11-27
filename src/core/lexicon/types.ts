import type { ScamCategory } from "../types";

/**
 * Generic signals that cut across categories. The rules module combines them
 * (e.g. money + urgency + secrecy is high on its own).
 */
export type Signal =
  | "money"
  | "urgency"
  | "secrecy"
  | "otp"
  | "authority"
  | "videocall"
  | "relative"
  | "distress";

export interface LexiconEntry {
  /** Phrase in any script; normalised when the lexicon is compiled. */
  term: string;
  /** Category it votes for; "safe" entries vote for green. */
  category: ScamCategory;
  weight: number;
  signal?: Signal;
}

/** Compact builder: one weight and category for many phrases. */
export function words(
  category: ScamCategory,
  weight: number,
  terms: string[],
  signal?: Signal,
): LexiconEntry[] {
  return terms.map((term) => (signal ? { term, category, weight, signal } : { term, category, weight }));
}
