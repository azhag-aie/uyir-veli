'use client';

import dynamic from 'next/dynamic';
import { useRouter } from 'next/navigation';
import React, { useEffect } from 'react';
import { CANONICAL_RULES, useAppState } from '../../context/AppStateContext.tsx';
import { useI18n } from '../../i18n/I18nContext.tsx';
import { DashboardScreen } from '../../ui/screens/DashboardScreen.tsx';

const PrintReport = dynamic(
  () => import('../../ui/components/PrintReport.tsx').then((m) => m.PrintReport),
  { ssr: false }
);

export default function BlueprintPage() {
  const router = useRouter();
  const { lang, t } = useI18n();
  const { userInput, plan, ensurePlanLoaded, startOver } = useAppState();

  useEffect(() => {
    if (!plan) {
      ensurePlanLoaded();
    }
  }, [plan, ensurePlanLoaded]);

  if (!plan) {
    return (
      <main className="mx-auto max-w-6xl px-4 sm:px-6 py-10">
        <div className="rounded-2xl border border-subtle bg-elevated p-6 text-sm text-ink-secondary">
          {t.book.loading}
        </div>
      </main>
    );
  }

  return (
    <>
      <DashboardScreen
        lang={lang}
        t={t}
        input={userInput}
        result={plan}
        rules={CANONICAL_RULES}
        onEditInputs={() => router.push('/wizard/')}
        onStartOver={startOver}
      />
      <PrintReport
        lang={lang}
        t={t}
        input={userInput}
        result={plan}
        rules={CANONICAL_RULES}
      />
    </>
  );
}
