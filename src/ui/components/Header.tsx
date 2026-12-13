'use client';

import dynamic from 'next/dynamic';
import React, { useState } from 'react';
import { CloudCheck, Palette, Settings, WifiOff } from 'lucide-react';
import { prefetchDictionary, type Dictionary } from '../../i18n/index.ts';
import { useI18n } from '../../i18n/I18nContext.tsx';
import { cycleTheme, useThemeValue } from '../../theme/ThemeContext.tsx';
import {
  prefetchBook,
  prefetchDashboard,
  prefetchSettings,
  prefetchWizard,
} from '../../utils/prefetch.ts';
import { BrandLogo } from './BrandLogo.tsx';
import { PWAInstallButton } from './PWAInstallButton.tsx';

const SettingsModal = dynamic(
  () => import('./SettingsModal.tsx').then((m) => m.SettingsModal),
  { ssr: false }
);

export type AppScreen = 'home' | 'wizard' | 'dashboard' | 'book';

const ThemeCycleButton: React.FC<{
  quickThemeAria: string;
  themes: Dictionary['settings']['themes'];
}> = ({ quickThemeAria, themes }) => {
  const theme = useThemeValue();
  const label = themes[theme].label;
  return (
    <button
      type="button"
      onClick={cycleTheme}
      aria-label={`${quickThemeAria}: ${label}`}
      title={`${label} — ${quickThemeAria}`}
      className="tactile-press cursor-pointer inline-flex items-center justify-center rounded-lg border border-subtle bg-elevated text-ink-secondary hover:border-accent hover:text-accent min-h-[40px] min-w-[40px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
    >
      <Palette className="w-4 h-4" aria-hidden="true" />
    </button>
  );
};

interface HeaderProps {
  screen: AppScreen;
  hasPlan: boolean;
  onNavigate: (target: AppScreen) => void;
  isOnline: boolean;
  swReady: boolean;
}

export const Header: React.FC<HeaderProps> = ({
  screen,
  hasPlan,
  onNavigate,
  isOnline,
  swReady,
}) => {
  const { lang, setLang, t } = useI18n();
  const [showSettings, setShowSettings] = useState(false);

  const statusLabel = !isOnline
    ? t.app.offlineMode
    : swReady
      ? t.app.offlineReady
      : t.app.cachingOffline;

  return (
    <header className="no-print sticky top-0 z-30 border-b border-subtle bg-primary/95 backdrop-blur-sm transition-colors duration-200">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 sm:gap-4 px-3 sm:px-6 h-16">
        {/* Zone 1: Brand wordmark (single-line) */}
        <button
          type="button"
          onClick={() => onNavigate('home')}
          className="tactile-press cursor-pointer inline-flex items-center gap-2 sm:gap-2.5 text-left text-ink hover:text-accent whitespace-nowrap shrink-0 min-h-[44px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent rounded-lg"
        >
          <BrandLogo className="h-8 w-8 sm:h-9 sm:w-9 shrink-0 rounded-full" compact decorative />
          <span className="text-base sm:text-lg font-bold tracking-tight">
            {t.app.title}
          </span>
        </button>

        {/* Zone 2: Step navigation + subtle offline readiness */}
        <nav
          aria-label={t.nav.primaryNavAria}
          className="hidden md:flex items-center gap-3 lg:gap-5 text-sm font-medium min-w-0"
        >
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className={`cursor-pointer whitespace-nowrap shrink-0 py-1 transition-colors ${
              screen === 'home'
                ? 'text-accent font-semibold underline underline-offset-8 decoration-2'
                : 'text-ink-secondary hover:text-ink'
            }`}
          >
            {t.nav.home}
          </button>
          <button
            type="button"
            onPointerEnter={prefetchWizard}
            onFocus={prefetchWizard}
            onClick={() => onNavigate('wizard')}
            className={`cursor-pointer whitespace-nowrap shrink-0 py-1 transition-colors ${
              screen === 'wizard'
                ? 'text-accent font-semibold underline underline-offset-8 decoration-2'
                : 'text-ink-secondary hover:text-ink'
            }`}
          >
            {t.nav.wizard}
          </button>
          <button
            type="button"
            onPointerEnter={() => hasPlan && prefetchDashboard()}
            onFocus={() => hasPlan && prefetchDashboard()}
            onClick={() => hasPlan && onNavigate('dashboard')}
            disabled={!hasPlan}
            className={`whitespace-nowrap shrink-0 py-1 transition-colors ${
              screen === 'dashboard'
                ? 'cursor-pointer text-accent font-semibold underline underline-offset-8 decoration-2'
                : hasPlan
                  ? 'cursor-pointer text-ink-secondary hover:text-ink'
                  : 'text-ink-muted/60 cursor-not-allowed'
            }`}
          >
            {t.nav.blueprint}
          </button>
          <button
            type="button"
            onPointerEnter={prefetchBook}
            onFocus={prefetchBook}
            onClick={() => onNavigate('book')}
            className={`cursor-pointer whitespace-nowrap shrink-0 py-1 transition-colors ${
              screen === 'book'
                ? 'text-accent font-semibold underline underline-offset-8 decoration-2'
                : 'text-ink-secondary hover:text-ink'
            }`}
          >
            {t.nav.book}
          </button>
          <span
            className="inline-flex items-center gap-1.5 text-xs text-ink-muted whitespace-nowrap shrink-0 pl-2.5 border-l border-subtle"
            title={statusLabel}
          >
            {isOnline ? (
              <CloudCheck
                className={`w-3.5 h-3.5 ${swReady ? 'text-accent' : 'text-ink-muted'}`}
                aria-hidden="true"
              />
            ) : (
              <WifiOff
                className="w-3.5 h-3.5 text-turmeric"
                aria-hidden="true"
              />
            )}
            <span className="hidden xl:inline max-w-[180px] truncate">{statusLabel}</span>
          </span>
        </nav>

        {/* Zone 3: Language Switcher + Settings + PWA Install Action */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <span
            className="md:hidden inline-flex items-center justify-center text-ink-muted"
            title={statusLabel}
            aria-label={statusLabel}
          >
            {isOnline ? (
              <CloudCheck
                className={`w-4 h-4 ${swReady ? 'text-accent' : 'text-ink-muted'}`}
                aria-hidden="true"
              />
            ) : (
              <WifiOff
                className="w-4 h-4 text-turmeric"
                aria-hidden="true"
              />
            )}
          </span>
          <PWAInstallButton t={t} />
          <div
            role="group"
            aria-label={t.nav.languageSwitcherAria}
            className="inline-flex items-center rounded-lg border border-subtle bg-elevated p-0.5"
          >
            <button
              type="button"
              onClick={() => setLang('ta')}
              aria-pressed={lang === 'ta'}
              className={`cursor-pointer px-2 sm:px-3 py-1.5 text-xs sm:text-sm font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 min-h-[36px] ${
                lang === 'ta'
                  ? 'bg-accent text-white'
                  : 'text-ink-secondary hover:text-ink'
              }`}
            >
              தமிழ்
            </button>
            <button
              type="button"
              onPointerEnter={() => prefetchDictionary('en')}
              onFocus={() => prefetchDictionary('en')}
              onClick={() => setLang('en')}
              aria-pressed={lang === 'en'}
              className={`cursor-pointer px-2 sm:px-3 py-1.5 text-xs sm:text-sm font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 min-h-[36px] ${
                lang === 'en'
                  ? 'bg-accent text-white'
                  : 'text-ink-secondary hover:text-ink'
              }`}
            >
              English
            </button>
          </div>
          <ThemeCycleButton
            quickThemeAria={t.settings.quickThemeAria}
            themes={t.settings.themes}
          />
          <button
            type="button"
            onPointerEnter={prefetchSettings}
            onFocus={prefetchSettings}
            onClick={() => setShowSettings(true)}
            aria-label={t.settings.buttonLabel}
            title={t.settings.title}
            className="tactile-press cursor-pointer inline-flex items-center justify-center rounded-lg border border-subtle bg-elevated text-ink-secondary hover:border-accent hover:text-accent min-h-[40px] min-w-[40px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            <Settings className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Mobile Step Navigation Bar (< md) */}
      <nav
        aria-label={t.nav.mobileNavAria}
        className="md:hidden border-t border-subtle bg-elevated/95 px-2 py-1.5 grid grid-cols-4 gap-1 text-xs font-medium"
      >
        <button
          type="button"
          onClick={() => onNavigate('home')}
          aria-current={screen === 'home' ? 'step' : undefined}
          className={`cursor-pointer rounded-lg py-2 px-1.5 text-center leading-snug truncate transition-colors min-h-[38px] ${
            screen === 'home'
              ? 'bg-accent-subtle text-accent font-bold'
              : 'text-ink-secondary hover:text-ink'
          }`}
        >
          1. {t.nav.home}
        </button>
        <button
          type="button"
          onPointerEnter={prefetchWizard}
          onFocus={prefetchWizard}
          onClick={() => onNavigate('wizard')}
          aria-current={screen === 'wizard' ? 'step' : undefined}
          className={`cursor-pointer rounded-lg py-2 px-1.5 text-center leading-snug truncate transition-colors min-h-[38px] ${
            screen === 'wizard'
              ? 'bg-accent-subtle text-accent font-bold'
              : 'text-ink-secondary hover:text-ink'
          }`}
        >
          2. {t.nav.wizard}
        </button>
        <button
          type="button"
          onPointerEnter={() => hasPlan && prefetchDashboard()}
          onFocus={() => hasPlan && prefetchDashboard()}
          onClick={() => hasPlan && onNavigate('dashboard')}
          disabled={!hasPlan}
          aria-current={screen === 'dashboard' ? 'step' : undefined}
          className={`rounded-lg py-2 px-1.5 text-center leading-snug truncate transition-colors min-h-[38px] ${
            screen === 'dashboard'
              ? 'cursor-pointer bg-accent-subtle text-accent font-bold'
              : hasPlan
                ? 'cursor-pointer text-ink-secondary hover:text-ink'
                : 'text-ink-muted/60 cursor-not-allowed'
          }`}
        >
          3. {t.nav.blueprint}
        </button>
        <button
          type="button"
          onPointerEnter={prefetchBook}
          onFocus={prefetchBook}
          onClick={() => onNavigate('book')}
          aria-current={screen === 'book' ? 'step' : undefined}
          className={`cursor-pointer rounded-lg py-2 px-1.5 text-center leading-snug truncate transition-colors min-h-[38px] ${
            screen === 'book'
              ? 'bg-accent-subtle text-accent font-bold'
              : 'text-ink-secondary hover:text-ink'
          }`}
        >
          4. {t.nav.book}
        </button>
      </nav>

      {/* Non-blocking offline banner when device loses network */}
      {!isOnline && (
        <div
          role="status"
          className="border-t border-amber-300/60 bg-amber-50 dark:bg-amber-950/60 px-4 py-1.5 text-center text-xs font-medium text-turmeric-dark dark:text-amber-300"
        >
          <span className="inline-flex items-center gap-1.5">
            <WifiOff className="w-3.5 h-3.5" aria-hidden="true" />
            {t.app.offlineMode}
          </span>
        </div>
      )}

      {showSettings && (
        <SettingsModal
          isOpen={showSettings}
          onClose={() => setShowSettings(false)}
        />
      )}
    </header>
  );
};
