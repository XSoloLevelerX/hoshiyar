const INDIA_CODE = "91";
const LOCAL_LENGTH = 10;

/** Digits only, with +91 added for 10-digit Indian numbers. Returns "" if nothing usable. */
export function normalizeWhatsAppNumber(input: string): string {
  const digits = input.replace(/\D/g, "").replace(/^0+/, "");
  if (digits.length === 0) return "";
  if (digits.length === LOCAL_LENGTH) return INDIA_CODE + digits;
  return digits;
}

export function isValidWhatsAppNumber(input: string): boolean {
  const n = normalizeWhatsAppNumber(input);
  return n.length >= 11 && n.length <= 15;
}

/** `https://wa.me/<number>?text=<encoded>`; without a number WhatsApp lets the user pick a contact. */
export function buildWhatsAppLink(number: string, message: string): string {
  const n = normalizeWhatsAppNumber(number);
  return `https://wa.me/${n}?text=${encodeURIComponent(message)}`;
}
