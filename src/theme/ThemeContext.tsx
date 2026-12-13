'use client';

import React, { useSyncExternalStore } from 'react';

export type ThemeId = 'light' | 'dark' | 'paper' | 'abyss';

export const THEME_STORAGE_KEY = 'app-theme';

export const THEME_ORDER: ThemeId[] = ['light', 'dark', 'paper', 'abyss'];

export const THEME_META: Record<
  ThemeId,
  {
    bg: string;
    card: string;
    accent: string;
    text: string;
    themeColor: string;
    isDark: boolean;
  }
> = {
  light: {
    bg: '#F8FAFC',
    card: '#FFFFFF',
    accent: '#1B5E20',
    text: '#0F172A',
    themeColor: '#1B5E20',
    isDark: false,
  },
  dark: {
    bg: '#111318',
    card: '#1E222B',
    accent: '#34D399',
    text: '#F1F5F9',
    themeColor: '#111318',
    isDark: true,
  },
  paper: {
    bg: '#F7F3E8',
    card: '#FBF8F1',
    accent: '#A0522D',
    text: '#292524',
    themeColor: '#F7F3E8',
    isDark: false,
  },
  abyss: {
    bg: '#04070D',
    card: '#0C1220',
    accent: '#38BDF8',
    text: '#E2E8F0',
    themeColor: '#04070D',
    isDark: true,
  },
};

function isThemeId(value: string | null | undefined): value is ThemeId {
  return (
    value === 'light' ||
    value === 'dark' ||
    value === 'paper' ||
    value === 'abyss'
  );
}

function detectInitialTheme(): ThemeId {
  if (typeof document !== 'undefined') {
    const attr = document.documentElement.dataset.theme;
    if (isThemeId(attr)) return attr;
  }
  if (typeof window !== 'undefined') {
    try {
      const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
      if (isThemeId(saved)) return saved;
    } catch {
      // Ignore storage failures
    }
    if (
      window.matchMedia &&
      window.matchMedia('(prefers-color-scheme: dark)').matches
    ) {
      return 'dark';
    }
  }
  return 'light';
}

let currentTheme: ThemeId = 'light';
let initialized = false;
const listeners = new Set<() => void>();

function applyThemeToDom(next: ThemeId): void {
  const meta = THEME_META[next];
  if (typeof document !== 'undefined') {
    document.documentElement.dataset.theme = next;
    document.documentElement.style.colorScheme = meta.isDark ? 'dark' : 'light';
    const themeMeta = document.querySelector('meta[name="theme-color"]');
    if (themeMeta) {
      themeMeta.setAttribute('content', meta.themeColor);
    }
  }
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, next);
    } catch {
      // Ignore storage failures
    }
  }
}

function getSnapshot(): ThemeId {
  if (typeof document === 'undefined') return 'light';
  if (!initialized) {
    initialized = true;
    currentTheme = detectInitialTheme();
    const meta = THEME_META[currentTheme];
    document.documentElement.dataset.theme = currentTheme;
    document.documentElement.style.colorScheme = meta.isDark ? 'dark' : 'light';
    const themeMeta = document.querySelector('meta[name="theme-color"]');
    if (themeMeta) {
      themeMeta.setAttribute('content', meta.themeColor);
    }
  }
  return currentTheme;
}

function getServerSnapshot(): ThemeId {
  return 'light';
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function setTheme(next: ThemeId): void {
  const prev = getSnapshot();
  if (prev === next && document.documentElement.dataset.theme === next) return;
  initialized = true;
  currentTheme = next;
  applyThemeToDom(next);
  for (const listener of listeners) {
    listener();
  }
}

export function cycleTheme(): void {
  const prev = getSnapshot();
  const idx = THEME_ORDER.indexOf(prev);
  setTheme(THEME_ORDER[(idx + 1) % THEME_ORDER.length]);
}

export function useThemeValue(): ThemeId {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

interface ThemeContextValue {
  theme: ThemeId;
  setTheme: (next: ThemeId) => void;
  cycleTheme: () => void;
}

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => <>{children}</>;

export function useTheme(): ThemeContextValue {
  const theme = useThemeValue();
  return { theme, setTheme, cycleTheme };
}
