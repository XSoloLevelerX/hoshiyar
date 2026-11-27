"use client";

import { useState } from "react";
import type { Language } from "@/core";
import { ONBOARD_GREETING, ONBOARD_GREETING_ROMAN } from "@/i18n";
import { isValidWhatsAppNumber } from "@/lib/whatsapp";
import type { Contact, Settings } from "@/lib/storage";
import { useI18n } from "./I18nProvider";
import { LanguagePicker } from "./LanguagePicker";
import { ContactsEditor, NameField } from "./ProfileForm";
import { Button } from "./ui";

interface OnboardingProps {
  settings: Settings;
  onLanguage: (language: Language) => void;
  onFinish: (patch: Partial<Settings>) => void;
}

/** First launch only: language, name, one or two family contacts. Every step after language can be skipped. */
export function Onboarding({ settings, onLanguage, onFinish }: OnboardingProps) {
  const { t } = useI18n();
  const [step, setStep] = useState(0);
  const [picked, setPicked] = useState<Language | null>(null);
  const [name, setName] = useState("");
  const [contacts, setContacts] = useState<Contact[]>([]);

  const finish = (withContacts: boolean) => {
    const cleaned = withContacts ? contacts.filter((c) => isValidWhatsAppNumber(c.number)) : [];
    onFinish({ name: name.trim(), contacts: cleaned, onboarded: true, language: picked ?? settings.language });
  };

  if (step === 0) {
    return (
      <div className="flex flex-col gap-5 px-5 py-8">
        <h1 className="text-4xl font-extrabold leading-tight text-calm-800">
          {ONBOARD_GREETING}
          <span className="block text-2xl font-semibold text-stone-700">{ONBOARD_GREETING_ROMAN}</span>
        </h1>
        <LanguagePicker
          value={picked}
          onChange={(l) => {
            setPicked(l);
            onLanguage(l);
          }}
        />
        <p className="text-lg text-stone-700">{t.onboardLanguageHint}</p>
        <Button disabled={!picked} onClick={() => setStep(1)} className="w-full">
          {t.nextStep}
        </Button>
      </div>
    );
  }

  if (step === 1) {
    return (
      <div className="flex flex-col gap-5 px-5 py-8">
        <h1 className="text-4xl font-extrabold text-calm-800">{t.namePrompt}</h1>
        <NameField value={name} onChange={setName} />
        <Button onClick={() => setStep(2)} className="w-full">
          {t.nextStep}
        </Button>
        <Button variant="ghost" onClick={() => setStep(0)}>
          {t.back}
        </Button>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-5 px-5 py-8">
      <h1 className="text-4xl font-extrabold text-calm-800">{t.contactsPrompt}</h1>
      <p className="text-xl">{t.contactsHint}</p>
      <ContactsEditor contacts={contacts} onChange={setContacts} />
      <Button onClick={() => finish(true)} className="w-full">
        {t.finish}
      </Button>
      <Button variant="ghost" onClick={() => finish(false)}>
        {t.skip}
      </Button>
      <Button variant="ghost" onClick={() => setStep(1)}>
        {t.back}
      </Button>
    </div>
  );
}
