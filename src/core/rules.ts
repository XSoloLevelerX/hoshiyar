import type { Signal } from "./lexicon";
import { HIGH_SCORE, type ScamCategory } from "./types";

export interface RuleInput {
  signals: ReadonlySet<Signal>;
  categoryScore: ReadonlyMap<ScamCategory, number>;
  /** Sum of the strongest money, urgency and secrecy phrase found. */
  genericScore: number;
}

export interface RuleOutput {
  categoryBoost: Map<ScamCategory, number>;
  /** Added to the total regardless of category. */
  generalBoost: number;
  /** Signals whose phrases should be shown as red flags even though their own weight is 0. */
  flagSignals: Set<Signal>;
}

const AUTHORITY_PLUS_PRESSURE_BOOST = 4;
const AUTHORITY_PLUS_SECRECY_BOOST = 3;
const RELATIVE_IN_TROUBLE_BOOST = 4;
const SECRECY_WITH_PRESSURE_BOOST = 3;

/**
 * Combination rules. Single words are weak; combinations are how real scams sound,
 * e.g. "police" + "video call" + "paise", or money + urgency + secrecy together.
 */
export function applyRules(input: RuleInput): RuleOutput {
  const { signals } = input;
  const out: RuleOutput = { categoryBoost: new Map(), generalBoost: 0, flagSignals: new Set() };
  const boost = (category: ScamCategory, amount: number) =>
    out.categoryBoost.set(category, (out.categoryBoost.get(category) ?? 0) + amount);

  const money = signals.has("money");
  const urgency = signals.has("urgency");
  const secrecy = signals.has("secrecy");
  const authority = signals.has("authority");

  // Any request for OTP / PIN / CVV is high on its own.
  if (signals.has("otp")) boost("kyc_otp", HIGH_SCORE);

  // Money + urgency + secrecy: the shape of nearly every pressure scam.
  if (money && urgency && secrecy) out.generalBoost += HIGH_SCORE;

  if (authority && signals.has("videocall")) boost("digital_arrest", AUTHORITY_PLUS_PRESSURE_BOOST);
  if (authority && money) boost("digital_arrest", AUTHORITY_PLUS_PRESSURE_BOOST);
  if (authority && secrecy) boost("digital_arrest", AUTHORITY_PLUS_SECRECY_BOOST);

  // A family member plus police/hospital/accident language: "your son is in custody".
  if (signals.has("relative") && signals.has("distress")) {
    boost("relative_emergency", RELATIVE_IN_TROUBLE_BOOST);
    out.flagSignals.add("relative");
  }

  // Secrecy on its own is a strong signal; with money or urgency it is decisive.
  if (secrecy && (money || urgency || authority)) out.generalBoost += SECRECY_WITH_PRESSURE_BOOST;

  return out;
}
