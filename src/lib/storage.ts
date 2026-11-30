import { z } from "zod";
import { CategorySchema, LanguageSchema, RiskSchema } from "@/core";
import { NAME_MAX, cleanName, contactsToSave } from "./validation";

const SETTINGS_KEY = "hoshiyar.settings.v1";
const HISTORY_KEY = "hoshiyar.history.v1";
export const MAX_HISTORY = 100;
export const MAX_CONTACTS = 2;

/** A saved contact: a cleaned name and a 10-digit Indian mobile number (no +91). */
export const ContactSchema = z.object({ name: z.string().min(1).max(NAME_MAX), number: z.string().regex(/^[6-9]\d{9}$/) });
export type Contact = z.infer<typeof ContactSchema>;

export const SettingsSchema = z.object({
  language: LanguageSchema,
  name: z.string().max(NAME_MAX),
  contacts: z.array(ContactSchema).max(MAX_CONTACTS),
  onboarded: z.boolean(),
});
export type Settings = z.infer<typeof SettingsSchema>;

export const HistoryItemSchema = z.object({
  id: z.string(),
  at: z.string(),
  category: CategorySchema,
  risk: RiskSchema,
  advice: z.string(),
  language: LanguageSchema,
  redFlags: z.array(z.string()),
});
export type HistoryItem = z.infer<typeof HistoryItemSchema>;

export const DEFAULT_SETTINGS: Settings = { language: "hi", name: "", contacts: [], onboarded: false };

function read<T>(key: string, schema: z.ZodType<T>, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = schema.safeParse(JSON.parse(raw));
    return parsed.success ? parsed.data : fallback;
  } catch {
    return fallback;
  }
}

function write(key: string, value: unknown): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Private mode or full storage: the app keeps working without persistence.
  }
}

/**
 * Older versions saved numbers like "+91 98765-43210" and names with any characters. Clean
 * those up on load, dropping only a contact that cannot be repaired, never the whole profile.
 */
const StoredSettingsSchema = z
  .object({
    language: LanguageSchema.catch(DEFAULT_SETTINGS.language),
    name: z.string().catch(""),
    contacts: z.array(z.object({ name: z.string().catch(""), number: z.string().catch("") })).catch([]),
    onboarded: z.boolean().catch(false),
  })
  .transform(
    (s): Settings => ({
      language: s.language,
      name: cleanName(s.name),
      contacts: contactsToSave(s.contacts).slice(0, MAX_CONTACTS),
      onboarded: s.onboarded,
    }),
  );

export const loadSettings = (): Settings => read(SETTINGS_KEY, StoredSettingsSchema, DEFAULT_SETTINGS);
export const saveSettings = (settings: Settings): void => write(SETTINGS_KEY, settings);
export const loadHistory = (): HistoryItem[] => read(HISTORY_KEY, z.array(HistoryItemSchema), []);
export const saveHistory = (items: HistoryItem[]): void => write(HISTORY_KEY, items.slice(0, MAX_HISTORY));
