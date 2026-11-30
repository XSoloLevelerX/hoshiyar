"use client";

import { useState } from "react";
import type { Language } from "@/core";
import type { ServiceStatus } from "@/hooks/useStatus";
import { cleanName, contactsToSave, hasErrors, validateContact, validateName } from "@/lib/validation";
import type { Contact, Settings } from "@/lib/storage";
import { useI18n } from "./I18nProvider";
import { CheckIcon } from "./icons";
import { InstallCard } from "./InstallCard";
import { LanguagePicker } from "./LanguagePicker";
import { ContactsEditor, NameField, focusFirstInvalid } from "./ProfileForm";
import { BackButton, Button, KeyBadge, ListGroup, SectionLabel, StickyActions } from "./ui";

interface SettingsViewProps {
  settings: Settings;
  status: ServiceStatus;
  onSave: (patch: Partial<Settings>) => void;
  onBack: () => void;
}

export function SettingsView({ settings, status, onSave, onBack }: SettingsViewProps) {
  const { t } = useI18n();
  const [language, setLanguage] = useState<Language>(settings.language);
  const [name, setName] = useState(settings.name);
  const [contacts, setContacts] = useState<Contact[]>(settings.contacts);
  const [saved, setSaved] = useState(false);
  const [showAll, setShowAll] = useState(false);
  const [nameTouched, setNameTouched] = useState(false);
  const nameError = validateName(name);
  const contactErrors = contacts.map(validateContact);
  const invalid = nameError !== null || hasErrors(contactErrors);
  const services: Array<[string, boolean]> = [
    [t.svcStt, status.stt],
    [t.svcLlm, status.llm],
    [t.svcTts, status.tts],
  ];

  return (
    <form
      className="flex flex-1 flex-col gap-7 px-5 pt-3"
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        if (invalid) {
          setShowAll(true);
          setNameTouched(true);
          setSaved(false);
          focusFirstInvalid();
          return;
        }
        const cleaned = contactsToSave(contacts);
        onSave({ language, name: cleanName(name), contacts: cleaned });
        setName(cleanName(name));
        setContacts(cleaned);
        setShowAll(false);
        setSaved(true);
      }}
    >
      <div className="flex flex-col gap-1">
        <BackButton label={t.back} onClick={onBack} />
        <h1 className="text-[2.1rem] font-bold leading-tight">{t.settingsTitle}</h1>
      </div>

      <section className="flex flex-col gap-2.5">
        <SectionLabel>{t.languageLabel}</SectionLabel>
        <LanguagePicker
          value={language}
          onChange={(l) => {
            setLanguage(l);
            setSaved(false);
          }}
        />
      </section>

      {showAll && invalid && (
        <p role="alert" className="rounded-2xl bg-red-500/10 px-4 py-3 text-base font-semibold text-red-800 dark:text-red-300">
          {t.errFixFields}
        </p>
      )}

      <NameField
        value={name}
        onChange={(v) => {
          setName(v);
          setSaved(false);
        }}
        onBlur={() => setNameTouched(true)}
        error={nameTouched || showAll ? nameError : null}
      />

      <section className="flex flex-col gap-2.5">
        <SectionLabel>{t.contactsLabel}</SectionLabel>
        <ContactsEditor
          contacts={contacts}
          errors={contactErrors}
          showAll={showAll}
          onChange={(c) => {
            setContacts(c);
            setSaved(false);
          }}
        />
      </section>

      <InstallCard />

      <section className="flex flex-col gap-2.5" aria-labelledby="services-title">
        <SectionLabel id="services-title">{t.servicesTitle}</SectionLabel>
        <ListGroup>
          {services.map(([label, on]) => (
            <div key={label} className="flex min-h-[60px] items-center justify-between gap-3 px-5 py-3">
              <span className="flex flex-col">
                <span className="text-lg font-semibold leading-snug">{label}</span>
                {!on && <span className="text-sm text-muted">{t.svcBrowser}</span>}
              </span>
              {on ? (
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-sm font-semibold text-emerald-900 dark:bg-emerald-400/15 dark:text-emerald-200">
                  <CheckIcon size={14} strokeWidth={3} />
                  {t.svcOn}
                </span>
              ) : (
                <KeyBadge label={t.keyNotSet} />
              )}
            </div>
          ))}
        </ListGroup>
      </section>

      <StickyActions>
        <Button type="submit" className="w-full">
          {saved && <CheckIcon size={22} strokeWidth={2.75} />}
          {saved ? t.saved : t.save}
        </Button>
        <span className="sr-only" role="status">
          {saved ? t.saved : ""}
        </span>
      </StickyActions>
    </form>
  );
}
