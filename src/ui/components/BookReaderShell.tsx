'use client';

import dynamic from 'next/dynamic';
import Link from 'next/link';
import React, { useEffect, useRef, useState } from 'react';
import {
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Clock,
  List,
  Maximize2,
  PanelLeftClose,
  PanelLeftOpen,
  X,
} from 'lucide-react';
import { createPortal } from 'react-dom';
import { useI18n } from '../../i18n/I18nContext.tsx';
import { BOOK_CHAPTERS } from '../../lib/chapters.ts';
import type { BookHeading } from '../../types/bookAst.ts';
import { BookTopicIllustration } from './BookTopicIllustration.tsx';

const DiagramLightbox = dynamic(
  () => import('./DiagramLightbox.tsx').then((m) => m.DiagramLightbox),
  { ssr: false }
);

interface BookReaderShellProps {
  chapterIndex: number;
  headings: BookHeading[];
  readingMinutes: number;
  children: React.ReactNode;
}

export const BookReaderShell: React.FC<BookReaderShellProps> = ({
  chapterIndex,
  headings,
  readingMinutes,
  children,
}) => {
  const { lang, t, format } = useI18n();
  const [tocCollapsed, setTocCollapsed] = useState(false);
  const [mobileTocOpen, setMobileTocOpen] = useState(false);
  const [activeHeadingId, setActiveHeadingId] = useState<string>(
    headings[0]?.id ?? ''
  );
  const [readProgress, setReadProgress] = useState(0);
  const [zoomTopicOpen, setZoomTopicOpen] = useState(false);

  const articleRef = useRef<HTMLElement>(null);
  const mobileCloseRef = useRef<HTMLButtonElement>(null);

  const activeChapter = BOOK_CHAPTERS[chapterIndex];
  const prevChapter = chapterIndex > 0 ? BOOK_CHAPTERS[chapterIndex - 1] : null;
  const nextChapter =
    chapterIndex < BOOK_CHAPTERS.length - 1
      ? BOOK_CHAPTERS[chapterIndex + 1]
      : null;

  // Scroll-spy over compiled heading anchor IDs
  useEffect(() => {
    if (headings.length === 0) return;
    const elements = headings
      .map((h) => document.getElementById(h.id))
      .filter((el): el is HTMLElement => el !== null);
    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveHeadingId(entry.target.id);
            break;
          }
        }
      },
      { rootMargin: '-96px 0px -65% 0px', threshold: 0.05 }
    );

    for (const el of elements) observer.observe(el);
    return () => observer.disconnect();
  }, [headings]);

  // Lightweight reading progress (%) tracker for mobile thumb-zone bar
  useEffect(() => {
    let rafId = 0;
    const updateProgress = () => {
      rafId = 0;
      const el = articleRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const total = Math.max(1, el.offsetHeight - window.innerHeight * 0.55);
      const passed = Math.max(0, -rect.top + window.innerHeight * 0.25);
      const pct = Math.min(100, Math.round((passed / total) * 100));
      setReadProgress(pct);
    };
    const onScroll = () => {
      if (!rafId) rafId = window.requestAnimationFrame(updateProgress);
    };
    updateProgress();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [chapterIndex]);

  // Mobile chapter drawer focus & Escape handling
  useEffect(() => {
    if (!mobileTocOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    mobileCloseRef.current?.focus();
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileTocOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = prevOverflow;
    };
  }, [mobileTocOpen]);

  const chapterLinks = (onSelect?: () => void) => (
    <ol className="space-y-1">
      {BOOK_CHAPTERS.map((chapter, idx) => {
        const active = idx === chapterIndex;
        return (
          <li key={chapter.id}>
            <Link
              href={`/book/${chapter.slug}/`}
              prefetch={true}
              onClick={onSelect}
              aria-current={active ? 'page' : undefined}
              className={`tactile-press flex min-h-[44px] items-start gap-2.5 rounded-xl px-2.5 py-2 text-xs sm:text-sm transition-colors ${
                active
                  ? 'bg-accent-subtle font-bold text-accent'
                  : 'text-ink-secondary hover:bg-secondary hover:text-ink'
              }`}
            >
              <span
                className={`mt-0.5 inline-flex h-5 w-6 shrink-0 items-center justify-center rounded-md text-[10px] font-bold ${
                  active
                    ? 'bg-accent text-white'
                    : 'bg-secondary text-ink-muted'
                }`}
                aria-hidden="true"
              >
                {chapter.id}
              </span>
              <span className="leading-snug">{chapter.title[lang]}</span>
            </Link>
          </li>
        );
      })}
    </ol>
  );

  return (
    <main className="mx-auto max-w-7xl px-4 py-6 pb-24 sm:px-6 sm:py-10 lg:pb-12">
      {/* Book Header */}
      <header className="flex flex-wrap items-end justify-between gap-4 border-b border-subtle pb-5">
        <div className="max-w-3xl">
          <p className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-wide text-earth">
            <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
            {t.book.subtitle}
          </p>
          <h1 className="mt-2 fluid-page-title font-bold tracking-tight text-ink">
            {t.book.title}
          </h1>
        </div>

        <button
          type="button"
          onClick={() => setTocCollapsed((c) => !c)}
          aria-expanded={!tocCollapsed}
          aria-label={tocCollapsed ? t.nav.expandToc : t.nav.collapseToc}
          className="tactile-press cursor-pointer hidden lg:inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-subtle bg-elevated px-3.5 py-2 text-xs font-semibold text-ink-secondary hover:border-accent hover:text-ink"
        >
          {tocCollapsed ? (
            <PanelLeftOpen className="w-4 h-4 text-accent" aria-hidden="true" />
          ) : (
            <PanelLeftClose className="w-4 h-4 text-accent" aria-hidden="true" />
          )}
          <span>{tocCollapsed ? t.nav.expandToc : t.nav.collapseToc}</span>
        </button>
      </header>

      {/* Desktop 3-Column / Collapsible Layout */}
      <div
        className={`mt-6 gap-8 lg:grid ${
          tocCollapsed
            ? 'lg:grid-cols-[minmax(0,1fr)_14rem]'
            : 'lg:grid-cols-[16.5rem_minmax(0,1fr)_14rem]'
        }`}
      >
        {/* Left Sticky Table of Contents (Desktop) */}
        {!tocCollapsed && (
          <aside className="hidden lg:block" aria-label={t.book.chapterMenuAria}>
            <div className="sticky top-24 rounded-2xl border border-subtle bg-elevated p-3">
              <h2 className="px-2 py-1.5 text-[11px] font-bold uppercase tracking-wider text-ink-muted">
                {t.book.chaptersHeading}
              </h2>
              {chapterLinks()}
            </div>
          </aside>
        )}

        {/* Center Optimal Reading Measure (65ch-70ch) */}
        <section aria-label={t.book.contentAria} className="min-w-0">
          <div className="mx-auto max-w-[68ch]">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2 text-xs font-semibold uppercase tracking-wider text-ink-muted">
              <span>
                {format(t.book.chapterCount, {
                  current: chapterIndex + 1,
                  total: BOOK_CHAPTERS.length,
                })}
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-subtle bg-elevated px-2.5 py-1 text-[11px] font-semibold normal-case tracking-normal text-ink-secondary">
                <Clock className="w-3.5 h-3.5 text-accent" aria-hidden="true" />
                {format(t.book.readingTime, { minutes: readingMinutes })}
              </span>
            </div>

            {/* Topic Diagram + 1-click Expand Lightbox */}
            <div className="relative mb-6">
              <BookTopicIllustration topic={activeChapter.id} />
              <button
                type="button"
                onClick={() => setZoomTopicOpen(true)}
                aria-label={`${t.book.expandDiagram}: ${activeChapter.title[lang]}`}
                title={t.book.expandDiagram}
                className="tactile-press cursor-pointer absolute right-2.5 top-2.5 inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-subtle bg-elevated/90 px-2.5 text-xs font-semibold text-ink shadow-xs backdrop-blur-xs hover:border-accent hover:text-accent"
              >
                <Maximize2 className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            {zoomTopicOpen && (
              <DiagramLightbox
                isOpen={zoomTopicOpen}
                onClose={() => setZoomTopicOpen(false)}
                title={`${activeChapter.id} · ${activeChapter.title[lang]}`}
              >
                <BookTopicIllustration topic={activeChapter.id} />
              </DiagramLightbox>
            )}

            {/* Pre-rendered Server HTML Prose */}
            <article ref={articleRef} className="max-w-none">
              {children}
            </article>

            {/* Bottom Prev / Next Chapter Cards */}
            <nav
              aria-label={t.book.chaptersHeading}
              className="mt-10 grid grid-cols-1 sm:grid-cols-2 gap-3 border-t border-subtle pt-6"
            >
              {prevChapter ? (
                <Link
                  href={`/book/${prevChapter.slug}/`}
                  prefetch={true}
                  className="tactile-press group flex min-h-[64px] items-center gap-3 rounded-2xl border border-subtle bg-elevated p-4 text-left hover:border-accent"
                >
                  <ChevronLeft
                    className="h-5 w-5 shrink-0 text-ink-muted group-hover:text-accent"
                    aria-hidden="true"
                  />
                  <div className="min-w-0">
                    <div className="text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
                      {t.book.prevChapter}
                    </div>
                    <div className="mt-0.5 truncate text-sm font-bold text-ink group-hover:text-accent">
                      {prevChapter.id} · {prevChapter.title[lang]}
                    </div>
                  </div>
                </Link>
              ) : (
                <div className="hidden sm:block" />
              )}

              {nextChapter && (
                <Link
                  href={`/book/${nextChapter.slug}/`}
                  prefetch={true}
                  className="tactile-press group flex min-h-[64px] items-center justify-between gap-3 rounded-2xl border border-subtle bg-elevated p-4 text-right sm:text-right hover:border-accent"
                >
                  <div className="min-w-0 flex-1 text-left sm:text-right">
                    <div className="text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
                      {t.book.nextChapter}
                    </div>
                    <div className="mt-0.5 truncate text-sm font-bold text-ink group-hover:text-accent">
                      {nextChapter.id} · {nextChapter.title[lang]}
                    </div>
                  </div>
                  <ChevronRight
                    className="h-5 w-5 shrink-0 text-ink-muted group-hover:text-accent"
                    aria-hidden="true"
                  />
                </Link>
              )}
            </nav>
          </div>
        </section>

        {/* Right Sticky "On This Page" Active Scroll-Spy (Desktop) */}
        <aside className="hidden lg:block" aria-label={t.nav.onThisPage}>
          {headings.length > 0 && (
            <div className="sticky top-24 rounded-2xl border border-subtle bg-elevated p-3.5 max-h-[calc(100dvh-7.5rem)] overflow-y-auto">
              <h2 className="text-[11px] font-bold uppercase tracking-wider text-ink-muted mb-2.5">
                {t.nav.onThisPage}
              </h2>
              <ul className="space-y-1 text-xs">
                {headings.map((h) => {
                  const active = activeHeadingId === h.id;
                  return (
                    <li key={h.id}>
                      <a
                        href={`#${h.id}`}
                        className={`block rounded-lg py-1.5 pr-2 transition-colors ${
                          h.level === 3 ? 'pl-4' : 'pl-2'
                        } ${
                          active
                            ? 'bg-accent-subtle font-semibold text-accent border-l-2 border-accent'
                            : 'text-ink-secondary hover:text-ink'
                        }`}
                      >
                        {h.text}
                      </a>
                    </li>
                  );
                })}
              </ul>
            </div>
          )}
        </aside>
      </div>

      {/* Mobile & Tablet Sticky Thumb-Zone Reader Bar (< 1024px) */}
      <div className="no-print fixed bottom-0 inset-x-0 z-30 lg:hidden border-t border-subtle bg-elevated/92 backdrop-blur-md pb-[env(safe-area-inset-bottom)]">
        <div
          className="h-0.5 bg-accent transition-[width] duration-150"
          style={{ width: `${readProgress}%` }}
          aria-hidden="true"
        />
        <div className="mx-auto flex max-w-2xl items-center justify-between gap-2 px-3 py-2">
          {prevChapter ? (
            <Link
              href={`/book/${prevChapter.slug}/`}
              prefetch={true}
              aria-label={`${t.book.prevChapter}: ${prevChapter.title[lang]}`}
              className="tactile-press inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-subtle bg-secondary px-2.5 text-xs font-semibold text-ink hover:border-accent"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            </Link>
          ) : (
            <span className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-subtle/50 bg-secondary/40 text-ink-muted/40">
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            </span>
          )}

          <button
            type="button"
            onClick={() => setMobileTocOpen(true)}
            className="tactile-press cursor-pointer flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-xl border border-subtle bg-secondary px-3 text-xs font-bold text-ink hover:border-accent"
          >
            <List className="h-4 w-4 text-accent shrink-0" aria-hidden="true" />
            <span className="truncate">
              {t.book.chaptersShort} ({activeChapter.id}/{BOOK_CHAPTERS.length})
            </span>
            <span className="rounded-md bg-elevated px-1.5 py-0.5 text-[10px] tabular-nums text-accent">
              {readProgress}%
            </span>
          </button>

          {nextChapter ? (
            <Link
              href={`/book/${nextChapter.slug}/`}
              prefetch={true}
              aria-label={`${t.book.nextChapter}: ${nextChapter.title[lang]}`}
              className="tactile-press inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-subtle bg-secondary px-2.5 text-xs font-semibold text-ink hover:border-accent"
            >
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          ) : (
            <span className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-subtle/50 bg-secondary/40 text-ink-muted/40">
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </span>
          )}
        </div>
      </div>

      {/* Mobile Chapter Drawer (100dvh) */}
      {mobileTocOpen &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label={t.book.chapterMenuAria}
            onMouseDown={(e) => {
              if (e.target === e.currentTarget) setMobileTocOpen(false);
            }}
            className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-xs lg:hidden"
          >
            <div className="flex max-h-[85dvh] w-full max-w-lg flex-col rounded-t-2xl sm:rounded-2xl border border-subtle bg-elevated text-ink shadow-2xl">
              <div className="flex items-center justify-between border-b border-subtle px-4 py-3">
                <h2 className="text-sm font-bold text-ink">
                  {t.book.chaptersHeading}
                </h2>
                <button
                  ref={mobileCloseRef}
                  type="button"
                  onClick={() => setMobileTocOpen(false)}
                  aria-label={t.app.close}
                  className="tactile-press cursor-pointer inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-subtle bg-secondary text-ink-secondary hover:border-accent"
                >
                  <X className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
              <div className="overflow-y-auto p-3 pb-[max(1rem,env(safe-area-inset-bottom))]">
                {chapterLinks(() => setMobileTocOpen(false))}
              </div>
            </div>
          </div>,
          document.body
        )}
    </main>
  );
};
