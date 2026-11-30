"use client";

import { useId, useState } from "react";
import type { Contact } from "@/lib/storage";
import { MAX_CONTACTS } from "@/lib/storage";
import {
  NAME_MAX,
  PHONE_DIGITS,
  sanitizeNameInput,
  sanitizePhoneInput,
  type ContactErrors,
  type NameError,
  type PhoneError,
} from "@/lib/validation";
import type { Dict } from "@/i18n";
import { useI18n } from "./I18nProvider";
import { Button } from "./ui";

export const inputClass =
  "w-full min-h-[56px] rounded-2xl bg-surface px-4 py-3 text-lg outline-none ring-1 ring-ink/15 transition placeholder:text-muted/70 focus:ring-2 focus:ring-accent";

const invalidRing = "ring-2 ring-red-600 focus:ring-red-600 focus-within:ring-red-600 dark:ring-red-400 dark:focus:ring-red-400 dark:focus-within:ring-red-400";

export function nameErrorText(t: Dict, error: NameError): string {
  return error === "required" ? t.errNameRequired : t.errNameChars;
}

export function phoneErrorText(t: Dict, error: PhoneError): string {
  if (error === "required") return t.errNumberRequired;
  return error === "start" ? t.errPhoneStart : t.errPhoneLength;
}

/** An error line tied to its field (aria-describedby), with a mark so colour is not the only signal. */
export function FieldError({ id, children }: { id: string; children: string }) {
  return (
    <p id={id} className="flex items-start gap-1.5 px-1 text-base font-medium text-red-700 dark:text-red-400">
      <span aria-hidden="true">⚠</span>
      {children}
    </p>
  );
}

interface NameFieldProps {
  value: string;
  onChange: (v: string) => void;
  onBlur?: () => void;
  error?: NameError | null;
}

export function NameField({ value, onChange, onBlur, error }: NameFieldProps) {
  const { t } = useI18n();
  const id = useId();
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={`${id}-name`} className="px-1 text-base font-semibold text-muted">
        {t.nameLabel}
      </label>
      <input
        id={`${id}-name`}
        value={value}
        onChange={(e) => onChange(sanitizeNameInput(e.target.value))}
        onBlur={onBlur}
        placeholder={t.namePlaceholder}
        maxLength={NAME_MAX}
        autoComplete="name"
        autoCapitalize="words"
        spellCheck={false}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${id}-name-err` : undefined}
        className={`${inputClass} font-normal text-ink ${error ? invalidRing : ""}`}
      />
      {error && <FieldError id={`${id}-name-err`}>{nameErrorText(t, error)}</FieldError>}
    </div>
  );
}

interface ContactsEditorProps {
  contacts: Contact[];
  onChange: (c: Contact[]) => void;
  /** Errors per row, from validateContact. */
  errors: ContactErrors[];
  /** Show every error (after a submit attempt), not only for fields the user has left. */
  showAll: boolean;
}

/** One or two family contacts: name + 10-digit Indian mobile number (shown with a fixed +91). */
export function ContactsEditor({ contacts, onChange, errors, showAll }: ContactsEditorProps) {
  const { t, fmt } = useI18n();
  const id = useId();
  const [touched, setTouched] = useState<Set<string>>(new Set());
  const rows = contacts.length > 0 ? contacts : [{ name: "", number: "" }];
  const set = (index: number, patch: Partial<Contact>) => onChange(rows.map((c, i) => (i === index ? { ...c, ...patch } : c)));
  const touch = (key: string) => setTouched((prev) => new Set(prev).add(key));

  return (
    <div className="flex flex-col gap-3">
      {rows.map((contact, index) => {
        const rowErrors = errors[index] ?? {};
        const nameErr = (showAll || touched.has(`${index}-name`)) && rowErrors.name ? rowErrors.name : null;
        // A wrong first digit is shown at once; a short number only after leaving the field.
        const numberErr =
          rowErrors.number && (showAll || touched.has(`${index}-number`) || rowErrors.number === "start") ? rowErrors.number : null;
        const nameId = `${id}-${index}-name`;
        const numberId = `${id}-${index}-number`;
        return (
          <fieldset key={index} className="flex flex-col gap-3 rounded-4xl bg-surface p-4 shadow-card ring-1 ring-ink/[0.06]">
            <legend className="sr-only">{fmt(t.contactLegend, { n: String(index + 1) })}</legend>
            <div className="flex flex-col gap-1.5">
              <label htmlFor={nameId} className="px-1 text-base font-semibold text-muted">
                {t.contactNameLabel}
              </label>
              <input
                id={nameId}
                value={contact.name}
                onChange={(e) => set(index, { name: sanitizeNameInput(e.target.value) })}
                onBlur={() => touch(`${index}-name`)}
                maxLength={NAME_MAX}
                autoComplete="off"
                autoCapitalize="words"
                spellCheck={false}
                aria-invalid={nameErr ? true : undefined}
                aria-describedby={nameErr ? `${nameId}-err` : undefined}
                className={`${inputClass} bg-fill/60 font-normal text-ink ring-ink/10 focus:bg-surface ${nameErr ? invalidRing : ""}`}
              />
              {nameErr && <FieldError id={`${nameId}-err`}>{nameErrorText(t, nameErr)}</FieldError>}
            </div>
            <div className="flex flex-col gap-1.5">
              <label htmlFor={numberId} className="flex items-baseline justify-between px-1 text-base font-semibold text-muted">
                <span>{t.contactNumberLabel}</span>
                <span className="text-sm font-medium tabular-nums" aria-hidden="true">
                  {contact.number.length}/{PHONE_DIGITS}
                </span>
              </label>
              <span
                className={`flex items-stretch overflow-hidden rounded-2xl bg-fill/60 ring-1 ring-ink/10 transition focus-within:bg-surface focus-within:ring-2 focus-within:ring-accent ${numberErr ? invalidRing : ""}`}
              >
                <span className="flex items-center border-r border-ink/10 px-4 text-lg font-semibold text-ink" aria-hidden="true">
                  +91
                </span>
                <input
                  id={numberId}
                  type="tel"
                  value={contact.number}
                  onChange={(e) => set(index, { number: sanitizePhoneInput(e.target.value) })}
                  onBlur={() => touch(`${index}-number`)}
                  inputMode="numeric"
                  autoComplete="tel-national"
                  placeholder="98765 43210"
                  aria-invalid={numberErr ? true : undefined}
                  aria-describedby={numberErr ? `${numberId}-err` : `${numberId}-hint`}
                  className="min-h-[56px] w-full bg-transparent px-4 text-lg font-normal tracking-wide text-ink outline-none placeholder:text-muted/70"
                />
              </span>
              {numberErr ? (
                <FieldError id={`${numberId}-err`}>{phoneErrorText(t, numberErr)}</FieldError>
              ) : (
                <p id={`${numberId}-hint`} className="sr-only">
                  {t.errPhoneLength}
                </p>
              )}
            </div>
            {rows.length > 1 && (
              <Button
                variant="ghost"
                onClick={() => {
                  setTouched(new Set());
                  onChange(rows.filter((_, i) => i !== index));
                }} className="text-red-600 hover:bg-red-500/10 dark:text-red-400">
                {t.removeContact}
              </Button>
            )}
          </fieldset>
        );
      })}
      {rows.length < MAX_CONTACTS && (
        <Button variant="tinted" onClick={() => onChange([...rows, { name: "", number: "" }])}>
          + {t.addContact}
        </Button>
      )}
    </div>
  );
}

/** After a failed submit, move focus to the first field that needs fixing. */
export function focusFirstInvalid(): void {
  setTimeout(() => {
    const el = document.querySelector<HTMLElement>('[aria-invalid="true"]');
    el?.focus();
    el?.scrollIntoView({ block: "center", behavior: "smooth" });
  }, 0);
}
