import type enShape from './en.json';
import ta from './ta.json';
import type { Language } from '../types/index.ts';

export type Dictionary = typeof enShape;

export const STORAGE_LANG_KEY = 'uyir-veli:lang';

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/**
 * Recursively merges a target locale object over the canonical English base
 * so missing or empty keys always fall back gracefully to English.
 */
export function mergeWithFallback<T extends Record<string, unknown>>(
  base: T,
  override: Record<string, unknown>
): T {
  const result: Record<string, unknown> = {};
  for (const key of Object.keys(base)) {
    const baseVal = base[key];
    const overrideVal = override[key];
    if (isPlainObject(baseVal)) {
      result[key] = mergeWithFallback(
        baseVal,
        isPlainObject(overrideVal) ? overrideVal : {}
      );
    } else if (typeof overrideVal === 'string' && overrideVal.length > 0) {
      result[key] = overrideVal;
    } else {
      result[key] = baseVal;
    }
  }
  return result as T;
}

const taDict = ta as unknown as Dictionary;
let cachedEn: Dictionary | null = null;
let inflightEn: Promise<Dictionary> | null = null;

export function getCachedDictionary(lang: Language): Dictionary | null {
  return lang === 'ta' ? taDict : cachedEn;
}

export function loadDictionary(lang: Language): Promise<Dictionary> {
  if (lang === 'ta') return Promise.resolve(taDict);
  if (cachedEn) return Promise.resolve(cachedEn);
  if (inflightEn) return inflightEn;

  inflightEn = import('./en.json')
    .then((m) => {
      cachedEn = m.default as Dictionary;
      inflightEn = null;
      return cachedEn;
    })
    .catch((err) => {
      inflightEn = null;
      throw err;
    });

  return inflightEn;
}

export function prefetchDictionary(lang: Language): void {
  if (lang === 'ta' || cachedEn) return;
  loadDictionary(lang).catch(() => {
    // Ignore speculative prefetch errors
  });
}

/**
 * Replaces `{{key}}` placeholders inside translated template strings.
 */
export function formatMessage(
  template: string,
  vars?: Record<string, string | number>
): string {
  if (!vars) return template;
  return template.replace(/\{\{\s*(\w+)\s*\}\}/g, (_, key: string) =>
    key in vars ? String(vars[key]) : ''
  );
}

/**
 * Detects Tamil vs English from navigator.language / navigator.languages.
 */
export function detectBrowserLanguage(
  navigatorLang?: string,
  navigatorLangs?: readonly string[]
): Language {
  const candidates = [
    ...(navigatorLangs ?? []),
    ...(navigatorLang ? [navigatorLang] : []),
  ];
  for (const locale of candidates) {
    if (locale.toLowerCase().startsWith('ta')) {
      return 'ta';
    }
  }
  return 'en';
}

/**
 * Resolves initial language from saved localStorage preference or browser locale.
 */
export function detectInitialLanguage(): Language {
  if (typeof window === 'undefined') return 'ta';
  try {
    const saved = window.localStorage.getItem(STORAGE_LANG_KEY);
    if (saved === 'en' || saved === 'ta') return saved;
  } catch {
    // Ignore storage access errors in restricted browsing modes
  }
  if (typeof navigator !== 'undefined') {
    return detectBrowserLanguage(navigator.language, navigator.languages);
  }
  return 'en';
}
