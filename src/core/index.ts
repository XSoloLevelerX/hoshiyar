/**
 * Public API of the Hoshiyar detection engine. Pure TypeScript: no network, no DOM,
 * no environment access. Depends only on zod, so it can run on-device or be published
 * as `@hoshiyar/core`.
 */
export { detectScam, findMatches } from "./spotter";
export type { DetectOptions, Match } from "./spotter";
export { mergeResults } from "./merge";
export type { LlmVerdict, MergeOptions } from "./merge";
export { getAdvice, getCategoryLabel } from "./advice";
export { simulateNoise, DEFAULT_NOISE_SEED } from "./noise";
export { normalize, fold, tokenize, countWords, levenshtein } from "./normalize";
export { guessLanguage, LANGUAGE_BCP47, LANGUAGE_NAMES } from "./language";
export * from "./types";
