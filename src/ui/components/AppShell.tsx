'use client';

import React from 'react';
import { AppStateProvider, useAppState } from '../../context/AppStateContext.tsx';
import { CANONICAL_SPECIES_COUNT } from '../../data/plantsLoader.ts';
import { useI18n } from '../../i18n/I18nContext.tsx';
import type { SearchDocumentItem } from '../../lib/chapters.ts';
import { Header } from './Header.tsx';

interface AppShellProps {
  bookSearchItems: SearchDocumentItem[];
  children: React.ReactNode;
}

const ShellInner: React.FC<AppShellProps> = ({ bookSearchItems, children }) => {
  const { plan, isOnline, swReady } = useAppState();
  const { t, format } = useI18n();

  return (
    <div className="min-h-dvh overflow-x-clip flex flex-col bg-primary text-ink transition-colors duration-150">
      <Header
        hasPlan={!!plan}
        isOnline={isOnline}
        swReady={swReady}
        bookSearchItems={bookSearchItems}
      />

      <div className="flex-1">{children}</div>

      <footer className="no-print border-t border-subtle bg-elevated mt-12 transition-colors duration-150">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 py-5 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-ink-muted">
          <span>
            {t.app.title} ({t.app.subtitle}) ·{' '}
            {format(t.app.speciesFooter, { count: CANONICAL_SPECIES_COUNT })}
          </span>
          <span>MIT License · Botanical Dataset CC BY-SA 4.0</span>
        </div>
      </footer>
    </div>
  );
};

export const AppShell: React.FC<AppShellProps> = ({
  bookSearchItems,
  children,
}) => (
  <AppStateProvider>
    <ShellInner bookSearchItems={bookSearchItems}>{children}</ShellInner>
  </AppStateProvider>
);
