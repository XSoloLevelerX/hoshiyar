"use client";

import { useState } from "react";
import { isValidWhatsAppNumber } from "@/lib/whatsapp";
import type { Contact, Settings } from "@/lib/storage";
import type { Language } from "@/core";
import { useI18n } from "./I18nProvider";
import { InstallCard } from "./InstallCard";
import { LanguagePicker } from "./LanguagePicker";
import { ContactsEditor, NameField } from "./ProfileForm";
import { Button } from "./ui";

export function SettingsView({ settings, onSave, onBack }: { settings: Settings; onSave: (patch: Partial<Settings>) => void; onBack: () => void }) {
  const { t } = useI18n();
  const [language, setLanguage] = useState<Language>(settings.language);
  const [name, setName] = useState(settings.name);
  const [contacts, setContacts] = useState<Contact[]>(settings.contacts);
  const [saved, setSaved] = useState(false);

  return (
    <form
      className="flex flex-col gap-6 px-5 py-6"
      onSubmit={(e) => {
        e.preventDefault();
        onSave({ language, name: name.trim(), contacts: contacts.filter((c) => isValidWhatsAppNumber(c.number)) });
        setSaved(true);
      }}
    >
      <h1 className="text-4xl font-extrabold text-calm-800">{t.settingsTitle}</h1>
      <section className="flex flex-col gap-3">
        <h2 className="text-2xl font-bold">{t.languageLabel}</h2>
        <LanguagePicker value={language} onChange={(l) => { setLanguage(l); setSaved(false); }} />
      </section>
      <NameField value={name} onChange={(v) => { setName(v); setSaved(false); }} />
      <section className="flex flex-col gap-3">
        <h2 className="text-2xl font-bold">{t.contactsLabel}</h2>
        <ContactsEditor contacts={contacts} onChange={(c) => { setContacts(c); setSaved(false); }} />
      </section>
      <InstallCard />
      <Button type="submit" className="w-full">
        {t.save}
      </Button>
      <p className="min-h-[1.5rem] text-center text-xl font-semibold text-green-800" role="status">
        {saved ? t.saved : ""}
      </p>
      <Button variant="ghost" onClick={onBack}>
        {t.back}
      </Button>
    </form>
  );
}
