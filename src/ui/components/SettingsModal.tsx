'use client';

import React from 'react';
import { Check, Globe, Palette, RotateCcw } from 'lucide-react';
import { prefetchDictionary } from '../../i18n/index.ts';
import { useI18n } from '../../i18n/I18nContext.tsx';
import { THEME_META, THEME_ORDER, useTheme } from '../../theme/ThemeContext.tsx';
import type { Language } from '../../types/index.ts';
import { Modal } from './Modal.tsx';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const LANGUAGE_OPTIONS: Array<{
  id: Language;
  nativeLabel: string;
  badge: string;
}> = [
  { id: 'ta', nativeLabel: 'தமிழ்', badge: 'TA' },
  { id: 'en', nativeLabel: 'English', badge: 'EN' },
];

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  onClose,
}) => {
  const { lang, setLang, resetToBrowserLanguage, t } = useI18n();
  const { theme, setTheme } = useTheme();

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={t.settings.title}
      closeLabel={t.app.close}
      maxWidthClass="max-w-lg"
    >
      <div className="p-5 space-y-6 overflow-y-auto">
        <section aria-labelledby="settings-theme-heading">
          <div className="flex items-center gap-2">
            <Palette className="w-4 h-4 text-accent shrink-0" aria-hidden="true" />
            <h4
              id="settings-theme-heading"
              className="text-sm font-bold text-ink"
            >
              {t.settings.themeHeading}
            </h4>
          </div>
          <p className="mt-1.5 text-xs sm:text-sm text-ink-secondary leading-relaxed">
            {t.settings.themeDesc}
          </p>

          <div
            role="radiogroup"
            aria-labelledby="settings-theme-heading"
            className="mt-3.5 grid grid-cols-2 gap-2.5"
          >
            {THEME_ORDER.map((id) => {
              const selected = theme === id;
              const swatch = THEME_META[id];
              const meta = t.settings.themes[id];
              return (
                <button
                  key={id}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  onClick={() => setTheme(id)}
                  className={`tactile-press text-left rounded-xl border p-3 flex items-center gap-3 min-h-[64px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
                    selected
                      ? 'border-accent bg-accent-subtle/40 ring-1 ring-accent'
                      : 'border-subtle bg-elevated hover:border-strong'
                  }`}
                >
                  <span
                    className="h-9 w-9 rounded-lg border border-black/15 shrink-0 flex items-center justify-center shadow-2xs"
                    style={{ backgroundColor: swatch.bg }}
                    aria-hidden="true"
                  >
                    <span
                      className="h-4 w-4 rounded-full border border-black/10"
                      style={{ backgroundColor: swatch.accent }}
                    />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="text-sm font-bold text-ink truncate">
                      {meta.label}
                    </div>
                    <div className="text-xs text-ink-muted truncate">
                      {meta.desc}
                    </div>
                  </div>
                  {selected && (
                    <Check
                      className="w-4 h-4 text-accent shrink-0"
                      aria-hidden="true"
                    />
                  )}
                </button>
              );
            })}
          </div>
        </section>

        <section
          aria-labelledby="settings-language-heading"
          className="pt-5 border-t border-subtle"
        >
          <div className="flex items-center gap-2">
            <Globe className="w-4 h-4 text-accent shrink-0" aria-hidden="true" />
            <h4
              id="settings-language-heading"
              className="text-sm font-bold text-ink"
            >
              {t.settings.languageHeading}
            </h4>
          </div>
          <p className="mt-1.5 text-xs sm:text-sm text-ink-secondary leading-relaxed">
            {t.settings.languageDesc}
          </p>

          <div
            role="radiogroup"
            aria-labelledby="settings-language-heading"
            className="mt-4 space-y-2.5"
          >
            {LANGUAGE_OPTIONS.map((option) => {
              const selected = lang === option.id;
              const titleText =
                option.id === 'ta'
                  ? t.settings.tamilOption
                  : t.settings.englishOption;
              const subText =
                option.id === 'ta'
                  ? t.settings.tamilSub
                  : t.settings.englishSub;

              return (
                <button
                  key={option.id}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  onPointerEnter={() => prefetchDictionary(option.id)}
                  onFocus={() => prefetchDictionary(option.id)}
                  onClick={() => setLang(option.id)}
                  className={`tactile-press w-full text-left rounded-xl border p-4 flex items-center justify-between gap-3 min-h-[68px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
                    selected
                      ? 'border-accent bg-accent-subtle/40 ring-1 ring-accent'
                      : 'border-subtle bg-elevated hover:border-strong'
                  }`}
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="inline-flex items-center justify-center rounded-md border border-subtle bg-secondary px-2 py-0.5 text-[11px] font-bold text-ink-secondary">
                        {option.badge}
                      </span>
                      <span className="text-sm sm:text-base font-bold text-ink">
                        {titleText}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-ink-secondary leading-relaxed">
                      {subText}
                    </p>
                  </div>

                  <span
                    className={`flex h-6 w-6 items-center justify-center rounded-full shrink-0 border ${
                      selected
                        ? 'border-accent bg-accent text-white'
                        : 'border-strong bg-elevated'
                    }`}
                    aria-hidden="true"
                  >
                    {selected && <Check className="w-3.5 h-3.5" />}
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        <div className="pt-4 border-t border-subtle flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <p className="text-xs text-ink-muted leading-relaxed">
            {t.settings.autoDetectHint}
          </p>
          <button
            type="button"
            onClick={resetToBrowserLanguage}
            className="tactile-press cursor-pointer inline-flex items-center justify-center gap-1.5 rounded-lg border border-strong bg-secondary px-3 py-2 text-xs font-semibold text-ink-secondary hover:border-accent hover:text-accent whitespace-nowrap shrink-0 min-h-[44px]"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{t.settings.resetLanguage}</span>
          </button>
        </div>
      </div>
    </Modal>
  );
};
