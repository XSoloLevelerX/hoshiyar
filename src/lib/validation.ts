/**
 * Input rules for everything a person types into the app. Pure functions, so the same rules
 * run while typing, on submit, and when old saved data is loaded.
 */

/** Indian mobile numbers: 10 digits after +91. */
export const PHONE_DIGITS = 10;
export const NAME_MAX = 40;

export type PhoneError = "length" | "start" | "required";
export type NameError = "chars" | "required";

const INDIA_CODE = "91";
const VALID_MOBILE = /^[6-9]\d{9}$/;

/**
 * What the number field keeps as the user types or pastes: digits only, never more than 10.
 * A pasted "+91 98765 43210" or "098765 43210" becomes "9876543210". A leading 0 (trunk
 * prefix) is dropped because no Indian mobile number starts with 0.
 */
export function sanitizePhoneInput(raw: string): string {
  let digits = raw.replace(/\D/g, "");
  if (digits.length > PHONE_DIGITS && digits.startsWith(INDIA_CODE)) digits = digits.slice(INDIA_CODE.length);
  digits = digits.replace(/^0+/, "");
  return digits.slice(0, PHONE_DIGITS);
}

/** null when the number is a valid Indian mobile; empty counts as valid unless `required`. */
export function validatePhone(digits: string, required = false): PhoneError | null {
  if (digits.length === 0) return required ? "required" : null;
  if (!/^[6-9]/.test(digits)) return "start";
  if (digits.length !== PHONE_DIGITS) return "length";
  return null;
}

export function isValidMobile(digits: string): boolean {
  return VALID_MOBILE.test(digits);
}

/**
 * What a name field keeps as the user types: letters in any script (with their vowel signs),
 * spaces, and . ' - only. Digits, emoji and other symbols never make it into the field.
 */
export function sanitizeNameInput(raw: string): string {
  return raw
    .replace(/[^\p{L}\p{M} .'\-]/gu, "")
    .replace(/\s{2,}/g, " ")
    .replace(/^\s+/, "")
    .slice(0, NAME_MAX);
}

/** A saved name: sanitized and trimmed. */
export function cleanName(raw: string): string {
  return sanitizeNameInput(raw).trim();
}

/** null when fine; a name must contain at least one letter. */
export function validateName(name: string, required = false): NameError | null {
  const trimmed = name.trim();
  if (trimmed.length === 0) return required ? "required" : null;
  if (!/\p{L}/u.test(trimmed)) return "chars";
  return null;
}

export interface ContactDraft {
  name: string;
  number: string;
}

export interface ContactErrors {
  name?: NameError;
  number?: PhoneError;
}

/**
 * Errors for one contact row. A completely empty row is fine (it is simply not saved);
 * otherwise both a name and a valid number are needed, so an alert always reaches someone known.
 */
export function validateContact(contact: ContactDraft): ContactErrors {
  const name = contact.name.trim();
  const number = contact.number;
  if (name.length === 0 && number.length === 0) return {};
  const errors: ContactErrors = {};
  const nameError = validateName(name, true);
  if (nameError) errors.name = nameError;
  const numberError = validatePhone(number, true);
  if (numberError) errors.number = numberError;
  return errors;
}

export function hasErrors(errors: ContactErrors[]): boolean {
  return errors.some((e) => e.name !== undefined || e.number !== undefined);
}

/** Rows ready to save: valid ones only, empty rows dropped, values cleaned. */
export function contactsToSave(contacts: ContactDraft[]): ContactDraft[] {
  return contacts
    .map((c) => ({ name: cleanName(c.name), number: sanitizePhoneInput(c.number) }))
    .filter((c) => c.name.length > 0 && isValidMobile(c.number));
}
