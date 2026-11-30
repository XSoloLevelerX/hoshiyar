"use client";

import { useState } from "react";
import type { Language } from "@/core";
import { ONBOARD_GREETING, ONBOARD_GREETING_ROMAN } from "@/i18n";
import { cleanName, contactsToSave, hasErrors, validateContact, validateName } from "@/lib/validation";
import type { Contact, Settings } from "@/lib/storage";
import { useI18n } from "./I18nProvider";
import { LanguagePicker } from "./LanguagePicker";
import { ContactsEditor, NameField, focusFirstInvalid } from "./ProfileForm";
import { BackButton, Button, StickyActions } from "./ui";

interface OnboardingProps {
  settings: Settings;
  onLanguage: (language: Language) => void;
  onFinish: (patch: Partial<Settings>) => void;
}

/** First launch only: language, name, one or two family contacts. Every step after language can be skipped. */
export function Onboarding({ settings, onLanguage, onFinish }: OnboardingProps) {
  const { t, fmt } = useI18n();
  const [step, setStep] = useState(0);
  const [picked, setPicked] = useState<Language | null>(null);
  const [name, setName] = useState("");
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [nameTouched, setNameTouched] = useState(false);
  const [showAll, setShowAll] = useState(false);

  const nameError = validateName(name);
  const contactErrors = contacts.map(validateContact);

  const finish = (withContacts: boolean) => {
    if (withContacts && hasErrors(contactErrors)) {
      setShowAll(true);
      focusFirstInvalid();
      return;
    }
    onFinish({ name: cleanName(name), contacts: withContacts ? contactsToSave(contacts) : [], onboarded: true, language: picked ?? settings.language });
  };

  const progress = (
    <div className="flex items-center gap-3" aria-label={fmt(t.stepOf, { n: String(step + 1), total: "3" })}>
      <div className="flex gap-1.5" aria-hidden="true">
        {[0, 1, 2].map((i) => (
          <span key={i} className={`h-1.5 rounded-full transition-all ${i === step ? "w-8 bg-accent" : i < step ? "w-4 bg-accent/50" : "w-4 bg-ink/15"}`} />
        ))}
      </div>
      <span className="text-sm font-semibold text-muted">{fmt(t.stepOf, { n: String(step + 1), total: "3" })}</span>
    </div>
  );

  if (step === 0) {
    return (
      <div className="flex flex-1 flex-col gap-4 px-5 pt-5">
        {progress}
        <h1 className="text-[1.75rem] font-bold leading-tight">
          {ONBOARD_GREETING}
          <span className="mt-1 block font-sans text-base font-medium text-muted">{ONBOARD_GREETING_ROMAN}</span>
        </h1>
        <LanguagePicker
          value={picked}
          onChange={(l) => {
            setPicked(l);
            onLanguage(l);
          }}
        />
        <p className="px-1 text-base text-muted">{t.onboardLanguageHint}</p>
        <StickyActions>
          <Button disabled={!picked} onClick={() => setStep(1)} className="w-full">
            {t.nextStep}
          </Button>
        </StickyActions>
      </div>
    );
  }

  if (step === 1) {
    return (
      <div className="flex flex-1 flex-col gap-5 px-5 pt-3">
        <BackButton label={t.back} onClick={() => setStep(0)} />
        {progress}
        <h1 className="text-[2rem] font-bold leading-tight">{t.namePrompt}</h1>
        <NameField value={name} onChange={setName} onBlur={() => setNameTouched(true)} error={nameTouched ? nameError : null} />
        <StickyActions>
          <Button
            onClick={() => {
              if (nameError) {
                setNameTouched(true);
                focusFirstInvalid();
                return;
              }
              setStep(2);
            }}
            className="w-full"
          >
            {t.nextStep}
          </Button>
        </StickyActions>
      </div>
    );
  }

  return (
    <div className="flex flex-1 flex-col gap-5 px-5 pt-3">
      <BackButton label={t.back} onClick={() => setStep(1)} />
      {progress}
      <div>
        <h1 className="text-[2rem] font-bold leading-tight">{t.contactsPrompt}</h1>
        <p className="mt-2 text-lg leading-snug text-muted">{t.contactsHint}</p>
      </div>
      {showAll && hasErrors(contactErrors) && (
        <p role="alert" className="rounded-2xl bg-red-500/10 px-4 py-3 text-base font-semibold text-red-800 dark:text-red-300">
          {t.errFixFields}
        </p>
      )}
      <ContactsEditor contacts={contacts} onChange={setContacts} errors={contactErrors} showAll={showAll} />
      <StickyActions>
        <Button onClick={() => finish(true)} className="w-full">
          {t.finish}
        </Button>
        <Button variant="ghost" onClick={() => finish(false)} className="w-full">
          {t.skip}
        </Button>
      </StickyActions>
    </div>
  );
}
