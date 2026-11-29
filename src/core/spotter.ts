import { COMPILED_LEXICON, type CompiledTerm, type Signal } from "./lexicon";
import { fold, levenshtein, normalize, tokenize } from "./normalize";
import { applyRules } from "./rules";
import {
  HIGH_SCORE,
  MEDIUM_SCORE,
  MIN_WORDS,
  SCAM_CATEGORIES,
  STRONG_SAFE_SCORE,
  type DetectionResult,
  type Language,
  type ScamCategory,
} from "./types";

export interface Match {
  term: CompiledTerm;
  /** The matched span as it appears in the (normalised) transcript. */
  text: string;
}

export interface DetectOptions {
  /** Reserved: the lexicon is multilingual, so detection does not depend on the chosen language. */
  language?: Language;
}

const MAX_FLAGS = 6;
/** Longest phrase in tokens that the lexicon contains; windows beyond this are never tried. */
const MAX_PHRASE_TOKENS = 5;
/** Extra characters a token may carry beyond a term and still count as that term (suffixes). */
const MAX_SUFFIX_LATIN = 4;
const MAX_SUFFIX_INDIC = 7;
const MIN_PREFIX_LEN = 4;

/** Allowed edit distance by phrase length: exact for tiny words, 1 for 5-6, 2 for 7+. */
function allowedDistance(length: number): number {
  if (length >= 7) return 2;
  if (length >= 5) return 1;
  return 0;
}

/** Weak (weight 1) terms such as "bank" or "gate" must match exactly: too many near-words. */
function isFuzzyAllowed(term: CompiledTerm): boolean {
  return term.weight >= 2 || term.signal === "authority" || term.signal === "distress";
}

function tokenMatches(term: CompiledTerm, windowFolded: string, windowTokens: string[]): boolean {
  if (windowFolded === term.folded) return true;
  const max = allowedDistance(term.folded.replace(/ /g, "").length);
  // Fuzzy only for meaningful terms and only when the first letter agrees: this keeps
  // "dinner" from matching "winner" and "paanch" from matching "jaanch".
  if (
    max > 0 &&
    isFuzzyAllowed(term) &&
    windowFolded[0] === term.folded[0] &&
    levenshtein(windowFolded, term.folded, max) <= max
  ) {
    return true;
  }
  // Single-word terms also match as the start of a longer token (Tamil/Bengali/Marathi suffixes, "arrested").
  if (term.tokens.length === 1 && windowTokens.length === 1) {
    const token = windowTokens[0] ?? "";
    const base = term.folded;
    const maxSuffix = term.latin ? MAX_SUFFIX_LATIN : MAX_SUFFIX_INDIC;
    if (
      [...base].length >= MIN_PREFIX_LEN &&
      token.startsWith(base) &&
      token.length - base.length <= maxSuffix
    ) {
      return true;
    }
  }
  return false;
}

/** Find every lexicon term in the transcript, tolerating misspellings and suffixes. */
export function findMatches(text: string): Match[] {
  const normalized = normalize(text);
  const tokens = tokenize(normalized);
  const foldedTokens = tokens.map(fold);
  const byLength = new Map<number, CompiledTerm[]>();
  for (const term of COMPILED_LEXICON) {
    const bucket = byLength.get(term.tokens.length) ?? [];
    bucket.push(term);
    byLength.set(term.tokens.length, bucket);
  }

  const matches: Match[] = [];
  const seen = new Set<string>();
  for (let size = 1; size <= MAX_PHRASE_TOKENS; size++) {
    const terms = byLength.get(size);
    if (!terms) continue;
    for (let start = 0; start + size <= tokens.length; start++) {
      const windowFolded = foldedTokens.slice(start, start + size).join(" ");
      const windowTokens = foldedTokens.slice(start, start + size);
      for (const term of terms) {
        const key = `${term.phrase}|${term.category}|${term.signal ?? ""}`;
        if (seen.has(key)) continue;
        if (tokenMatches(term, windowFolded, windowTokens)) {
          seen.add(key);
          matches.push({ term, text: tokens.slice(start, start + size).join(" ") });
        }
      }
    }
  }
  return matches;
}

const SCORING_SIGNALS: ReadonlySet<Signal | undefined> = new Set([undefined, "otp", "videocall"]);
const GENERIC_SIGNALS = ["money", "urgency", "secrecy"] as const;

/** Show the phrase as the user said it, falling back to the normalised span. */
function displayFlag(original: string, span: string): string {
  const lower = original.toLowerCase();
  const idx = lower.indexOf(span);
  const shown = idx >= 0 ? original.slice(idx, idx + span.length) : span;
  // A fuzzy multi-word match can swallow a stray one-letter word ("police i"); don't show it.
  const words = shown.split(/\s+/).filter(Boolean);
  while (words.length > 1 && (words.at(-1)?.length ?? 0) <= 1) words.pop();
  while (words.length > 1 && (words[0]?.length ?? 0) <= 1) words.shift();
  return words.join(" ");
}

/**
 * Detect scam signals in a transcript with no network and no LLM. This is the product's
 * backbone: it must stay useful when speech recognition garbles words.
 *
 * @param text Transcript as spoken (any of Hindi, English, Marathi, Tamil, Bengali, mixed).
 * @returns Category, risk, confidence and the phrases that triggered it. "Unsure" is never green.
 */
export function detectScam(text: string, _options: DetectOptions = {}): DetectionResult {
  const matches = findMatches(text);
  const wordCount = tokenize(normalize(text)).length;

  const categoryScore = new Map<ScamCategory, number>();
  const signalMax = new Map<Signal, number>();
  const signalsPresent = new Set<Signal>();
  let safeScore = 0;

  for (const { term } of matches) {
    if (term.signal) {
      signalsPresent.add(term.signal);
      if ((GENERIC_SIGNALS as readonly string[]).includes(term.signal)) {
        signalMax.set(term.signal, Math.max(signalMax.get(term.signal) ?? 0, term.weight));
        continue;
      }
    }
    if (term.category === "safe") {
      safeScore += term.weight;
    } else if (SCORING_SIGNALS.has(term.signal) && term.weight > 0) {
      categoryScore.set(term.category, (categoryScore.get(term.category) ?? 0) + term.weight);
    }
  }

  const genericScore = GENERIC_SIGNALS.reduce((sum, s) => sum + (signalMax.get(s) ?? 0), 0);
  const boosts = applyRules({ signals: signalsPresent, categoryScore, genericScore });
  for (const [category, boost] of boosts.categoryBoost) {
    categoryScore.set(category, (categoryScore.get(category) ?? 0) + boost);
  }

  let best: ScamCategory = "unsure";
  let bestScore = 0;
  for (const category of SCAM_CATEGORIES) {
    const score = categoryScore.get(category) ?? 0;
    if (score > bestScore) {
      best = category;
      bestScore = score;
    }
  }
  const total = bestScore + genericScore + boosts.generalBoost;

  const flagPool = matches
    .filter(({ term }) => term.category !== "safe" && (term.weight > 0 || boosts.flagSignals.has(term.signal as Signal)))
    .sort((a, b) => b.term.weight - a.term.weight);
  const redFlags: string[] = [];
  for (const m of flagPool) {
    const flag = displayFlag(text, m.text);
    const lower = flag.toLowerCase();
    // Skip a flag that is part of one already shown ("arrest" inside "digital arrest").
    if (!redFlags.some((f) => f.toLowerCase().includes(lower))) {
      for (let i = redFlags.length - 1; i >= 0; i--) if (lower.includes((redFlags[i] ?? "").toLowerCase())) redFlags.splice(i, 1);
      redFlags.push(flag);
    }
    if (redFlags.length >= MAX_FLAGS) break;
  }

  if (total >= HIGH_SCORE) {
    const category = bestScore > 0 ? best : "unsure";
    return { category, risk: "high", confidence: Math.min(0.97, 0.7 + total / 60), redFlags };
  }
  if (total >= MEDIUM_SCORE) {
    const category = bestScore > 0 ? best : "unsure";
    return { category, risk: "medium", confidence: Math.min(0.85, 0.45 + total / 20), redFlags };
  }
  // No real scam signal. Green needs strong evidence of an ordinary call AND enough words to judge.
  if (safeScore >= STRONG_SAFE_SCORE && wordCount >= MIN_WORDS && total < MEDIUM_SCORE) {
    return { category: "safe", risk: "low", confidence: Math.min(0.9, 0.5 + safeScore / 20), redFlags: [] };
  }
  return { category: "unsure", risk: "medium", confidence: 0.3, redFlags };
}
