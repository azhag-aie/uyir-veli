'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import React, { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import {
  BookOpen,
  Check,
  CloudCheck,
  Compass,
  FileSpreadsheet,
  Search,
  Settings,
  SlidersHorizontal,
  WifiOff,
  X,
} from 'lucide-react';
import { prefetchDictionary, type Dictionary } from '../../i18n/index.ts';
import { useI18n } from '../../i18n/I18nContext.tsx';
import { DEFAULT_BOOK_SLUG } from '../../lib/chapters.ts';
import {
  setTheme,
  THEME_META,
  THEME_ORDER,
  useThemeValue,
} from '../../theme/ThemeContext.tsx';
import { BrandLogo } from './BrandLogo.tsx';
import { PWAInstallButton } from './PWAInstallButton.tsx';

interface MobileNavDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  hasPlan: boolean;
  isOnline: boolean;
  swReady: boolean;
  onOpenSearch: () => void;
  onOpenSettings: () => void;
}

const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])';

export const MobileNavDrawer: React.FC<MobileNavDrawerProps> = ({
  isOpen,
  onClose,
  hasPlan,
  isOnline,
  swReady,
  onOpenSearch,
  onOpenSettings,
}) => {
  const pathname = usePathname();
  const { lang, setLang, t } = useI18n();
  const theme = useThemeValue();
  const drawerRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const prevPathRef = useRef(pathname);

  // Auto-close drawer on route change
  useEffect(() => {
    if (prevPathRef.current !== pathname) {
      prevPathRef.current = pathname;
      if (isOpen) onClose();
    }
  }, [pathname, isOpen, onClose]);

  useEffect(() => {
    if (!isOpen) return;
    const prevFocus =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeRef.current?.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.stopPropagation();
        onClose();
        return;
      }
      if (event.key === 'Tab' && drawerRef.current) {
        const focusables = Array.from(
          drawerRef.current.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)
        ).filter((el) => el.offsetParent !== null);
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = prevOverflow;
      prevFocus?.focus();
    };
  }, [isOpen, onClose]);

  if (!isOpen || typeof document === 'undefined') return null;

  const statusLabel = !isOnline
    ? t.app.offlineMode
    : swReady
      ? t.app.offlineReady
      : t.app.cachingOffline;

  const navItems: Array<{
    href: string;
    label: string;
    active: boolean;
    disabled?: boolean;
    icon: React.ReactNode;
  }> = [
    {
      href: '/',
      label: `1. ${t.nav.home}`,
      active: pathname === '/',
      icon: <Compass className="w-4 h-4 shrink-0" aria-hidden="true" />,
    },
    {
      href: '/wizard/',
      label: `2. ${t.nav.wizard}`,
      active: pathname.startsWith('/wizard'),
      icon: <SlidersHorizontal className="w-4 h-4 shrink-0" aria-hidden="true" />,
    },
    {
      href: '/blueprint/',
      label: `3. ${t.nav.blueprint}`,
      active: pathname.startsWith('/blueprint'),
      disabled: !hasPlan,
      icon: <FileSpreadsheet className="w-4 h-4 shrink-0" aria-hidden="true" />,
    },
    {
      href: `/book/${DEFAULT_BOOK_SLUG}/`,
      label: `4. ${t.nav.book}`,
      active: pathname.startsWith('/book'),
      icon: <BookOpen className="w-4 h-4 shrink-0" aria-hidden="true" />,
    },
  ];

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label={t.nav.drawerAria}
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-xs"
    >
      <div
        ref={drawerRef}
        className="flex h-dvh w-full max-w-xs flex-col border-l border-subtle bg-elevated text-ink shadow-2xl"
      >
        {/* Top bar */}
        <div className="flex items-center justify-between gap-3 border-b border-subtle px-4 py-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <BrandLogo className="h-8 w-8 shrink-0 rounded-full" decorative />
            <span className="truncate text-base font-bold text-ink">
              {t.app.title}
            </span>
          </div>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label={t.nav.closeMenu}
            className="tactile-press cursor-pointer inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-subtle bg-secondary text-ink-secondary hover:border-accent hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        {/* Scrollable body */}
        <div className="flex-1 overflow-y-auto px-4 py-4 space-y-6 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
          {/* Quick Search Trigger */}
          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenSearch();
            }}
            className="tactile-press cursor-pointer flex w-full min-h-[44px] items-center justify-between gap-2 rounded-xl border border-subtle bg-secondary px-3.5 py-2.5 text-sm text-ink-secondary hover:border-accent hover:text-ink"
          >
            <span className="inline-flex items-center gap-2 truncate">
              <Search className="w-4 h-4 text-accent shrink-0" aria-hidden="true" />
              <span className="truncate">{t.nav.searchTitle}</span>
            </span>
            <kbd className="rounded border border-subtle bg-elevated px-1.5 py-0.5 text-[10px] font-semibold text-ink-muted">
              Ctrl K
            </kbd>
          </button>

          {/* Navigation Links */}
          <nav aria-label={t.nav.mobileNavAria} className="space-y-1.5">
            {navItems.map((item) =>
              item.disabled ? (
                <span
                  key={item.href}
                  aria-disabled="true"
                  className="flex min-h-[48px] items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-ink-muted/60 cursor-not-allowed"
                >
                  {item.icon}
                  <span>{item.label}</span>
                </span>
              ) : (
                <Link
                  key={item.href}
                  href={item.href}
                  prefetch={true}
                  aria-current={item.active ? 'page' : undefined}
                  className={`tactile-press flex min-h-[48px] items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition-colors ${
                    item.active
                      ? 'bg-accent-subtle text-accent ring-1 ring-accent/30'
                      : 'text-ink-secondary hover:bg-secondary hover:text-ink'
                  }`}
                >
                  {item.icon}
                  <span>{item.label}</span>
                </Link>
              )
            )}
          </nav>

          {/* Language Switcher */}
          <div className="pt-4 border-t border-subtle">
            <div className="text-xs font-bold uppercase tracking-wider text-ink-muted mb-2.5">
              {t.settings.languageHeading}
            </div>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setLang('ta')}
                aria-pressed={lang === 'ta'}
                className={`tactile-press cursor-pointer min-h-[44px] rounded-xl border px-3 py-2 text-sm font-semibold ${
                  lang === 'ta'
                    ? 'border-accent bg-accent text-white'
                    : 'border-subtle bg-secondary text-ink-secondary hover:text-ink'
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
                className={`tactile-press cursor-pointer min-h-[44px] rounded-xl border px-3 py-2 text-sm font-semibold ${
                  lang === 'en'
                    ? 'border-accent bg-accent text-white'
                    : 'border-subtle bg-secondary text-ink-secondary hover:text-ink'
                }`}
              >
                English
              </button>
            </div>
          </div>

          {/* 4-Theme Selector */}
          <div className="pt-4 border-t border-subtle">
            <div className="text-xs font-bold uppercase tracking-wider text-ink-muted mb-2.5">
              {t.settings.themeHeading}
            </div>
            <div className="grid grid-cols-2 gap-2" role="radiogroup" aria-label={t.settings.themeHeading}>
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
                    className={`tactile-press cursor-pointer flex min-h-[48px] items-center gap-2 rounded-xl border px-2.5 py-2 text-left text-xs font-semibold ${
                      selected
                        ? 'border-accent bg-accent-subtle/40 text-ink ring-1 ring-accent'
                        : 'border-subtle bg-secondary text-ink-secondary hover:border-strong'
                    }`}
                  >
                    <span
                      className="h-5 w-5 rounded-md border border-black/15 shrink-0 flex items-center justify-center"
                      style={{ backgroundColor: swatch.bg }}
                      aria-hidden="true"
                    >
                      <span
                        className="h-2.5 w-2.5 rounded-full"
                        style={{ backgroundColor: swatch.accent }}
                      />
                    </span>
                    <span className="truncate flex-1">{meta.label}</span>
                    {selected && <Check className="w-3.5 h-3.5 text-accent shrink-0" aria-hidden="true" />}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Offline Status, Install & Settings */}
          <div className="pt-4 border-t border-subtle space-y-2.5">
            <div className="flex items-center gap-2 text-xs text-ink-muted">
              {isOnline ? (
                <CloudCheck className={`w-4 h-4 shrink-0 ${swReady ? 'text-accent' : 'text-ink-muted'}`} aria-hidden="true" />
              ) : (
                <WifiOff className="w-4 h-4 shrink-0 text-turmeric" aria-hidden="true" />
              )}
              <span>{statusLabel}</span>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <PWAInstallButton t={t} />
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenSettings();
                }}
                className="tactile-press cursor-pointer inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-subtle bg-secondary px-3.5 py-2 text-xs font-semibold text-ink hover:border-accent"
              >
                <Settings className="w-4 h-4" aria-hidden="true" />
                <span>{t.settings.title}</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
};
