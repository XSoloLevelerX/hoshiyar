"use client";

import type { Contact } from "@/lib/storage";
import { MAX_CONTACTS } from "@/lib/storage";
import { useI18n } from "./I18nProvider";
import { Button } from "./ui";

export const inputClass =
  "w-full min-h-[56px] rounded-2xl bg-surface px-4 py-3 text-lg outline-none ring-1 ring-ink/15 transition placeholder:text-muted/70 focus:ring-2 focus:ring-accent";

export function NameField({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const { t } = useI18n();
  return (
    <label className="flex flex-col gap-2 px-1 text-base font-semibold text-muted">
      {t.nameLabel}
      <input value={value} onChange={(e) => onChange(e.target.value)} placeholder={t.namePlaceholder} maxLength={60} autoComplete="name" className={`${inputClass} font-normal text-ink`} />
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
    <div className="flex flex-col gap-3">
      {rows.map((contact, index) => (
        <fieldset key={index} className="flex flex-col gap-3 rounded-4xl bg-surface p-4 shadow-card ring-1 ring-ink/[0.06]">
          <label className="flex flex-col gap-1.5 text-base font-semibold text-muted">
            {t.contactNameLabel}
            <input
              value={contact.name}
              onChange={(e) => set(index, { name: e.target.value })}
              maxLength={60}
              className={`${inputClass} bg-fill/60 font-normal text-ink ring-ink/10 focus:bg-surface`}
            />
          </label>
          <label className="flex flex-col gap-1.5 text-base font-semibold text-muted">
            {t.contactNumberLabel}
            <span className="flex items-stretch overflow-hidden rounded-2xl bg-fill/60 ring-1 ring-ink/10 transition focus-within:bg-surface focus-within:ring-2 focus-within:ring-accent">
              <span className="flex items-center border-r border-ink/10 px-4 text-lg font-semibold text-ink" aria-hidden="true">
                +91
              </span>
              <input
                value={contact.number}
                onChange={(e) => set(index, { number: e.target.value })}
                inputMode="tel"
                autoComplete="tel-national"
                maxLength={20}
                placeholder="98765 43210"
                className="min-h-[56px] w-full bg-transparent px-4 text-lg font-normal text-ink outline-none placeholder:text-muted/70"
              />
            </span>
          </label>
          {rows.length > 1 && (
            <Button variant="ghost" onClick={() => onChange(rows.filter((_, i) => i !== index))} className="text-red-600 hover:bg-red-500/10 dark:text-red-400">
              {t.removeContact}
            </Button>
          )}
        </fieldset>
      ))}
      {rows.length < MAX_CONTACTS && (
        <Button variant="tinted" onClick={() => onChange([...rows, { name: "", number: "" }])}>
          + {t.addContact}
        </Button>
      )}
    </div>
  );
}
