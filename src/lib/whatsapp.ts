import { isValidMobile, sanitizePhoneInput } from "./validation";

const INDIA_CODE = "91";

/** International digits for wa.me ("919876543210"), or "" when the number is not a valid Indian mobile. */
export function normalizeWhatsAppNumber(input: string): string {
  const local = sanitizePhoneInput(input);
  return isValidMobile(local) ? INDIA_CODE + local : "";
}

export function isValidWhatsAppNumber(input: string): boolean {
  return normalizeWhatsAppNumber(input).length > 0;
}

/** `https://wa.me/<number>?text=<encoded>`; without a valid number WhatsApp lets the user pick a contact. */
export function buildWhatsAppLink(number: string, message: string): string {
  return `https://wa.me/${normalizeWhatsAppNumber(number)}?text=${encodeURIComponent(message)}`;
}
