'use client';

import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import type { Language } from '../types/index.ts';
import {
  detectBrowserLanguage,
  detectInitialLanguage,
  formatMessage,
  getCachedDictionary,
  loadDictionary,
  STORAGE_LANG_KEY,
  type Dictionary,
} from './index.ts';

interface I18nContextValue {
  lang: Language;
  setLang: (next: Language) => void;
  resetToBrowserLanguage: () => void;
  t: Dictionary;
  format: (template: string, vars?: Record<string, string | number>) => string;
}

const I18nContext = createContext<I18nContextValue | null>(null);

export const I18nProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [state, setState] = useState<{ lang: Language; dict: Dictionary }>(() => ({
    lang: 'ta',
    dict: getCachedDictionary('ta')!,
  }));
  const hydratedRef = useRef(false);

  const applyLanguage = useCallback((next: Language, persist: boolean) => {
    const cached = getCachedDictionary(next);
    if (cached) {
      setState((prev) =>
        prev.lang === next && prev.dict === cached ? prev : { lang: next, dict: cached }
      );
    } else {
      void loadDictionary(next).then((dict) => {
        setState({ lang: next, dict });
      });
    }

    if (typeof document !== 'undefined') {
      document.documentElement.lang = next;
    }
    if (persist) {
      try {
        window.localStorage.setItem(STORAGE_LANG_KEY, next);
      } catch {
        // Ignore storage access errors
      }
    }
  }, []);

  useEffect(() => {
    hydratedRef.current = true;
    const initial = detectInitialLanguage();
    if (initial !== 'ta') {
      applyLanguage(initial, true);
    }
  }, [applyLanguage]);

  const setLang = useCallback(
    (next: Language) => {
      applyLanguage(next, hydratedRef.current);
    },
    [applyLanguage]
  );

  const resetToBrowserLanguage = useCallback(() => {
    try {
      window.localStorage.removeItem(STORAGE_LANG_KEY);
    } catch {
      // Ignore storage access errors
    }
    const detected =
      typeof navigator !== 'undefined'
        ? detectBrowserLanguage(navigator.language, navigator.languages)
        : 'en';
    applyLanguage(detected, false);
  }, [applyLanguage]);

  const value = useMemo<I18nContextValue>(
    () => ({
      lang: state.lang,
      setLang,
      resetToBrowserLanguage,
      t: state.dict,
      format: formatMessage,
    }),
    [state, setLang, resetToBrowserLanguage]
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
};

export function useI18n(): I18nContextValue {
  const ctx = useContext(I18nContext);
  if (!ctx) {
    throw new Error('useI18n must be used within an I18nProvider');
  }
  return ctx;
}
