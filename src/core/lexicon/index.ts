import { fold, normalize, tokenize } from "../normalize";
import { bengaliLexicon, bengaliSafe } from "./bn";
import { hindiLexicon, hindiSafe } from "./hi";
import { marathiLexicon, marathiSafe } from "./mr";
import { romanisedLexicon } from "./romanised";
import { safeLexicon } from "./safe";
import { tamilLexicon, tamilSafe } from "./ta";
import type { LexiconEntry, Signal } from "./types";

export type { LexiconEntry, Signal } from "./types";

/** A lexicon entry prepared for matching: normalised, folded and split into tokens. */
export interface CompiledTerm {
  /** Normalised phrase (display form when no original text is found). */
  phrase: string;
  /** Folded tokens used for comparison. */
  tokens: string[];
  /** Folded phrase with single spaces. */
  folded: string;
  category: LexiconEntry["category"];
  weight: number;
  signal: Signal | undefined;
  /** True when the phrase is entirely Latin script (controls fuzziness and prefix rules). */
  latin: boolean;
}

const ALL_ENTRIES: LexiconEntry[] = [
  ...romanisedLexicon,
  ...hindiLexicon,
  ...marathiLexicon,
  ...tamilLexicon,
  ...bengaliLexicon,
  ...safeLexicon,
  ...hindiSafe,
  ...marathiSafe,
  ...tamilSafe,
  ...bengaliSafe,
];

function compile(entries: LexiconEntry[]): CompiledTerm[] {
  const seen = new Set<string>();
  const out: CompiledTerm[] = [];
  for (const entry of entries) {
    const phrase = normalize(entry.term);
    if (phrase.length === 0) continue;
    const key = `${phrase}|${entry.category}|${entry.weight}|${entry.signal ?? ""}`;
    if (seen.has(key)) continue;
    seen.add(key);
    const tokens = tokenize(phrase).map(fold);
    out.push({
      phrase,
      tokens,
      folded: tokens.join(" "),
      category: entry.category,
      weight: entry.weight,
      signal: entry.signal,
      latin: /^[a-z0-9 ]+$/.test(phrase),
    });
  }
  return out;
}

/** Compiled once at module load; the matcher only reads it. */
export const COMPILED_LEXICON: CompiledTerm[] = compile(ALL_ENTRIES);
