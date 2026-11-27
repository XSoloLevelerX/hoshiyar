"use client";

import type { Contact } from "@/lib/storage";
import { MAX_CONTACTS } from "@/lib/storage";
import { useI18n } from "./I18nProvider";
import { Button } from "./ui";

const inputClass = "w-full rounded-2xl border-2 border-calm-600 bg-white p-4 text-xl";

export function NameField({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const { t } = useI18n();
  return (
    <label className="flex flex-col gap-2 text-xl font-semibold text-calm-800">
      {t.nameLabel}
      <input value={value} onChange={(e) => onChange(e.target.value)} placeholder={t.namePlaceholder} maxLength={60} autoComplete="name" className={inputClass} />
    </label>
  );
}

/** One or two family contacts: name + WhatsApp number (+91 added for 10-digit numbers). */
export function ContactsEditor({ contacts, onChange }: { contacts: Contact[]; onChange: (c: Contact[]) => void }) {
  const { t } = useI18n();
  const rows = contacts.length > 0 ? contacts : [{ name: "", number: "" }];
  const set = (index: number, patch: Partial<Contact>) =>
    onChange(rows.map((c, i) => (i === index ? { ...c, ...patch } : c)));

  return (
    <div className="flex flex-col gap-4">
      {rows.map((contact, index) => (
        <fieldset key={index} className="flex flex-col gap-3 rounded-3xl bg-white p-4 ring-1 ring-calm-100">
          <label className="flex flex-col gap-1 text-lg font-semibold">
            {t.contactNameLabel}
            <input value={contact.name} onChange={(e) => set(index, { name: e.target.value })} maxLength={60} className={inputClass} />
          </label>
          <label className="flex flex-col gap-1 text-lg font-semibold">
            {t.contactNumberLabel}
            <div className="flex items-center gap-2">
              <span className="rounded-2xl bg-calm-100 px-3 py-4 text-xl font-bold" aria-hidden="true">
                +91
              </span>
              <input
                value={contact.number}
                onChange={(e) => set(index, { number: e.target.value })}
                inputMode="tel"
                autoComplete="tel-national"
                maxLength={20}
                placeholder="98765 43210"
                className={inputClass}
              />
            </div>
          </label>
          {rows.length > 1 && (
            <Button variant="ghost" onClick={() => onChange(rows.filter((_, i) => i !== index))}>
              {t.removeContact}
            </Button>
          )}
        </fieldset>
      ))}
      {rows.length < MAX_CONTACTS && (
        <Button variant="secondary" onClick={() => onChange([...rows, { name: "", number: "" }])}>
          {t.addContact}
        </Button>
      )}
    </div>
  );
}
