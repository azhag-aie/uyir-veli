'use client';

import dynamic from 'next/dynamic';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import React, { useEffect, useRef, useState } from 'react';
import {
  Check,
  ChevronDown,
  CloudCheck,
  Menu,
  Search,
  Settings,
  WifiOff,
} from 'lucide-react';
import { prefetchDictionary, type Dictionary } from '../../i18n/index.ts';
import { useI18n } from '../../i18n/I18nContext.tsx';
import type { SearchDocumentItem } from '../../lib/chapters.ts';
import { DEFAULT_BOOK_SLUG } from '../../lib/chapters.ts';
import {
  setTheme,
  THEME_META,
  THEME_ORDER,
  useThemeValue,
} from '../../theme/ThemeContext.tsx';
import { prefetchSettings } from '../../utils/prefetch.ts';
import { BrandLogo } from './BrandLogo.tsx';
import { PWAInstallButton } from './PWAInstallButton.tsx';

const SettingsModal = dynamic(
  () => import('./SettingsModal.tsx').then((m) => m.SettingsModal),
  { ssr: false }
);
const MobileNavDrawer = dynamic(
  () => import('./MobileNavDrawer.tsx').then((m) => m.MobileNavDrawer),
  { ssr: false }
);
const SearchPalette = dynamic(
  () => import('./SearchPalette.tsx').then((m) => m.SearchPalette),
  { ssr: false }
);

const DesktopThemeMenu: React.FC<{
  quickThemeAria: string;
  themes: Dictionary['settings']['themes'];
}> = ({ quickThemeAria, themes }) => {
  const theme = useThemeValue();
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('mousedown', onPointerDown);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('mousedown', onPointerDown);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  const activeMeta = themes[theme];
  const activeSwatch = THEME_META[theme];

  return (
    <div ref={wrapRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-haspopup="menu"
        aria-label={`${quickThemeAria}: ${activeMeta.label}`}
        title={`${activeMeta.label} — ${quickThemeAria}`}
        className="tactile-press cursor-pointer inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-subtle bg-elevated px-2.5 py-2 text-xs font-semibold text-ink-secondary hover:border-accent hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
      >
        <span
          className="h-4 w-4 rounded-full border border-black/15 shrink-0"
          style={{ backgroundColor: activeSwatch.accent }}
          aria-hidden="true"
        />
        <span className="hidden xl:inline">{activeMeta.label}</span>
        <ChevronDown className="w-3.5 h-3.5 text-ink-muted" aria-hidden="true" />
      </button>

      {open && (
        <div
          role="menu"
          aria-label={quickThemeAria}
          className="absolute right-0 mt-2 w-48 rounded-2xl border border-subtle bg-elevated p-1.5 shadow-xl z-50"
        >
          {THEME_ORDER.map((id) => {
            const selected = id === theme;
            const swatch = THEME_META[id];
            const meta = themes[id];
            return (
              <button
                key={id}
                type="button"
                role="menuitemradio"
                aria-checked={selected}
                onClick={() => {
                  setTheme(id);
                  setOpen(false);
                }}
                className={`tactile-press cursor-pointer flex w-full min-h-[44px] items-center gap-2.5 rounded-xl px-2.5 py-2 text-left text-xs font-semibold ${
                  selected
                    ? 'bg-accent-subtle text-accent'
                    : 'text-ink-secondary hover:bg-secondary hover:text-ink'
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
                <span className="flex-1 truncate">{meta.label}</span>
                {selected && <Check className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};

interface HeaderProps {
  hasPlan: boolean;
  isOnline: boolean;
  swReady: boolean;
  bookSearchItems: SearchDocumentItem[];
}

export const Header: React.FC<HeaderProps> = ({
  hasPlan,
  isOnline,
  swReady,
  bookSearchItems,
}) => {
  const pathname = usePathname();
  const { lang, setLang, t } = useI18n();
  const [showSettings, setShowSettings] = useState(false);
  const [showDrawer, setShowDrawer] = useState(false);
  const [showSearch, setShowSearch] = useState(false);

  // Global Cmd/Ctrl + K shortcut
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setShowSearch((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const statusLabel = !isOnline
    ? t.app.offlineMode
    : swReady
      ? t.app.offlineReady
      : t.app.cachingOffline;

  const isHome = pathname === '/';
  const isWizard = pathname.startsWith('/wizard');
  const isBlueprint = pathname.startsWith('/blueprint');
  const isBook = pathname.startsWith('/book');

  return (
    <header className="no-print sticky top-0 z-40 border-b border-subtle bg-primary/85 backdrop-blur-md transition-colors duration-150">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 xl:gap-3 px-3 sm:px-6 h-16">
        {/* Left: Crisp logo + single-line concise title */}
        <Link
          href="/"
          prefetch={true}
          className="tactile-press inline-flex items-center gap-2 text-ink hover:text-accent whitespace-nowrap shrink-0 min-h-[44px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent rounded-lg"
        >
          <BrandLogo className="h-8 w-8 sm:h-9 sm:w-9 shrink-0 rounded-full" decorative />
          <span className="text-sm sm:text-base lg:text-lg font-bold tracking-tight whitespace-nowrap">
            {t.app.title}
          </span>
        </Link>

        {/* Center (Desktop >= 1024px): Primary Nav */}
        <nav
          aria-label={t.nav.primaryNavAria}
          className="hidden lg:flex items-center gap-1 xl:gap-1.5 text-xs xl:text-sm font-medium shrink-0"
        >
          <Link
            href="/"
            prefetch={true}
            aria-current={isHome ? 'page' : undefined}
            className={`inline-flex min-h-[44px] items-center rounded-xl px-2.5 xl:px-3 py-2 whitespace-nowrap transition-colors ${
              isHome
                ? 'bg-accent-subtle text-accent font-semibold'
                : 'text-ink-secondary hover:bg-secondary hover:text-ink'
            }`}
          >
            {t.nav.home}
          </Link>
          <Link
            href="/wizard/"
            prefetch={true}
            aria-current={isWizard ? 'page' : undefined}
            className={`inline-flex min-h-[44px] items-center rounded-xl px-2.5 xl:px-3 py-2 whitespace-nowrap transition-colors ${
              isWizard
                ? 'bg-accent-subtle text-accent font-semibold'
                : 'text-ink-secondary hover:bg-secondary hover:text-ink'
            }`}
          >
            {t.nav.wizard}
          </Link>
          {hasPlan ? (
            <Link
              href="/blueprint/"
              prefetch={true}
              aria-current={isBlueprint ? 'page' : undefined}
              className={`inline-flex min-h-[44px] items-center rounded-xl px-2.5 xl:px-3 py-2 whitespace-nowrap transition-colors ${
                isBlueprint
                  ? 'bg-accent-subtle text-accent font-semibold'
                  : 'text-ink-secondary hover:bg-secondary hover:text-ink'
              }`}
            >
              {t.nav.blueprint}
            </Link>
          ) : (
            <span
              aria-disabled="true"
              className="inline-flex min-h-[44px] items-center rounded-xl px-2.5 xl:px-3 py-2 whitespace-nowrap text-ink-muted/60 cursor-not-allowed"
            >
              {t.nav.blueprint}
            </span>
          )}
          <Link
            href={`/book/${DEFAULT_BOOK_SLUG}/`}
            prefetch={true}
            aria-current={isBook ? 'page' : undefined}
            className={`inline-flex min-h-[44px] items-center rounded-xl px-2.5 xl:px-3 py-2 whitespace-nowrap transition-colors ${
              isBook
                ? 'bg-accent-subtle text-accent font-semibold'
                : 'text-ink-secondary hover:bg-secondary hover:text-ink'
            }`}
          >
            {t.nav.book}
          </Link>
        </nav>

        {/* Right: Desktop controls vs Mobile/Tablet controls */}
        <div className="flex items-center gap-1.5 shrink-0">
          {/* Desktop Search trigger (icon-only at lg, expanded with label+shortcut at xl) */}
          <button
            type="button"
            onClick={() => setShowSearch(true)}
            aria-label={t.nav.searchTitle}
            title={`${t.nav.searchTitle} (Ctrl/Cmd + K)`}
            className="tactile-press cursor-pointer hidden lg:inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-2 rounded-xl border border-subtle bg-elevated px-2.5 xl:px-3 py-2 text-xs font-medium text-ink-secondary hover:border-accent hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            <Search className="w-4 h-4 text-accent shrink-0" aria-hidden="true" />
            <span className="hidden xl:inline whitespace-nowrap">{t.nav.searchTrigger}</span>
            <kbd className="hidden 2xl:inline rounded border border-subtle bg-secondary px-1.5 py-0.5 text-[10px] font-semibold text-ink-muted">
              ⌘K
            </kbd>
          </button>

          {/* Desktop offline status + install */}
          <span
            className="hidden 2xl:inline-flex items-center gap-1.5 text-xs text-ink-muted whitespace-nowrap shrink-0 pr-1"
            title={statusLabel}
          >
            {isOnline ? (
              <CloudCheck
                className={`w-3.5 h-3.5 ${swReady ? 'text-accent' : 'text-ink-muted'}`}
                aria-hidden="true"
              />
            ) : (
              <WifiOff className="w-3.5 h-3.5 text-turmeric" aria-hidden="true" />
            )}
          </span>

          <div className="hidden lg:flex items-center">
            <PWAInstallButton t={t} />
          </div>

          {/* Language Switcher (EN | தமிழ்) — 44px tap target */}
          <div
            role="group"
            aria-label={t.nav.languageSwitcherAria}
            className="inline-flex items-center rounded-xl border border-subtle bg-elevated p-0.5"
          >
            <button
              type="button"
              onClick={() => setLang('ta')}
              aria-pressed={lang === 'ta'}
              className={`cursor-pointer px-2 sm:px-2.5 py-1.5 text-xs sm:text-sm font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 min-h-[40px] ${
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
              className={`cursor-pointer px-2 sm:px-2.5 py-1.5 text-xs sm:text-sm font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 min-h-[40px] ${
                lang === 'en'
                  ? 'bg-accent text-white'
                  : 'text-ink-secondary hover:text-ink'
              }`}
            >
              EN
            </button>
          </div>

          {/* Desktop 4-Theme Switcher + Settings */}
          <div className="hidden lg:flex items-center gap-1.5">
            <DesktopThemeMenu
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
              className="tactile-press cursor-pointer inline-flex items-center justify-center rounded-xl border border-subtle bg-elevated text-ink-secondary hover:border-accent hover:text-accent min-h-[44px] min-w-[44px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              <Settings className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          {/* Mobile/Tablet Search + Menu Button (< 1024px) */}
          <div className="flex lg:hidden items-center gap-1.5">
            <button
              type="button"
              onClick={() => setShowSearch(true)}
              aria-label={t.nav.searchTitle}
              className="tactile-press cursor-pointer inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-subtle bg-elevated text-ink-secondary hover:border-accent hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              <Search className="w-4 h-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => setShowDrawer(true)}
              aria-label={t.nav.menuAria}
              aria-expanded={showDrawer}
              className="tactile-press cursor-pointer inline-flex min-h-[44px] min-w-[44px] items-center gap-1.5 rounded-xl border border-strong bg-elevated px-2.5 py-2 text-xs font-bold text-ink hover:border-accent hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              <Menu className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{t.nav.menu}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Non-blocking offline banner */}
      {!isOnline && (
        <div
          role="status"
          className="border-t border-(--alert-warning-border) bg-(--alert-warning-bg) px-4 py-1.5 text-center text-xs font-medium text-(--alert-warning-text)"
        >
          <span className="inline-flex items-center gap-1.5">
            <WifiOff className="w-3.5 h-3.5" aria-hidden="true" />
            {t.app.offlineMode}
          </span>
        </div>
      )}

      {showDrawer && (
        <MobileNavDrawer
          isOpen={showDrawer}
          onClose={() => setShowDrawer(false)}
          hasPlan={hasPlan}
          isOnline={isOnline}
          swReady={swReady}
          onOpenSearch={() => setShowSearch(true)}
          onOpenSettings={() => setShowSettings(true)}
        />
      )}

      {showSearch && (
        <SearchPalette
          isOpen={showSearch}
          onClose={() => setShowSearch(false)}
          bookItems={bookSearchItems}
        />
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
