'use client';

import { useRouter } from 'next/navigation';
import React from 'react';
import { CANONICAL_RULES, useAppState } from '../../context/AppStateContext.tsx';
import { useI18n } from '../../i18n/I18nContext.tsx';
import { WizardScreen } from '../../ui/screens/WizardScreen.tsx';

export default function WizardPage() {
  const router = useRouter();
  const { lang, t } = useI18n();
  const {
    wizardStep,
    setWizardStep,
    userInput,
    setUserInput,
    generatePlan,
  } = useAppState();

  return (
    <WizardScreen
      lang={lang}
      rules={CANONICAL_RULES}
      t={t}
      step={wizardStep}
      onStepChange={setWizardStep}
      value={userInput}
      onChange={setUserInput}
      onBackHome={() => router.push('/')}
      onGenerate={generatePlan}
    />
  );
}
