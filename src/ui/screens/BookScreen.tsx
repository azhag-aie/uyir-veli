'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  BookOpen,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Loader2,
} from 'lucide-react';
import type { Dictionary } from '../../i18n/index.ts';
import type { Language } from '../../types/index.ts';
import type {
  BookAst,
  BookBlockNode,
  BookInlineNode,
  BookListGroup,
} from '../../types/bookAst.ts';
import { scheduleIdleWork } from '../../utils/idleSchedule.ts';
import { BookTopicIllustration } from '../components/BookTopicIllustration.tsx';

interface ChapterMeta {
  id: string;
  file: string;
  title: { ta: string; en: string };
}

const CHAPTERS: ChapterMeta[] = [
  {
    id: '00',
    file: '00-INDEX-AND-PREFACE.md',
    title: { ta: 'முன்னுரை & பொருளடக்கம்', en: 'Preface & Contents' },
  },
  {
    id: '01',
    file: '01-THE-PROBLEM.md',
    title: { ta: 'வேலியற்ற நிலத்தின் துயரம்', en: 'The Problem' },
  },
  {
    id: '02',
    file: '02-SANGAM-AND-ITTERI.md',
    title: { ta: 'சங்க மரபும் இட்டேரியும்', en: 'Sangam & Itteri' },
  },
  {
    id: '03',
    file: '03-AINTHINAI-ECOLOGY.md',
    title: { ta: 'ஐந்திணை நிலவியல்', en: 'Ainthinai Ecology' },
  },
  {
    id: '04',
    file: '04-LIVING-PHARMACY-AND-ECOSYSTEM.md',
    title: { ta: 'மருந்தகமும் பல்லுயிர்ச் சோலையும்', en: 'Living Pharmacy' },
  },
  {
    id: '05',
    file: '05-CHALLENGES-AND-MITIGATION.md',
    title: { ta: 'சவால்களும் தீர்வுகளும்', en: 'Challenges & Mitigation' },
  },
  {
    id: '06',
    file: '06-ANALYSIS-AND-COMPARISON.md',
    title: { ta: 'ஒப்பீட்டு ஆய்வு', en: 'Analysis & Comparison' },
  },
  {
    id: '07',
    file: '07-CONCLUSION.md',
    title: { ta: 'முடிவுரை', en: 'Conclusion' },
  },
];

// Each chapter is a precompiled AST chunk, loaded only when opened or prefetched.
const CHAPTER_LOADERS: Record<string, () => Promise<BookAst>> = {
  '00-INDEX-AND-PREFACE.md': () =>
    import('../../../book/00-INDEX-AND-PREFACE.md').then((m) => m.default),
  '01-THE-PROBLEM.md': () =>
    import('../../../book/01-THE-PROBLEM.md').then((m) => m.default),
  '02-SANGAM-AND-ITTERI.md': () =>
    import('../../../book/02-SANGAM-AND-ITTERI.md').then((m) => m.default),
  '03-AINTHINAI-ECOLOGY.md': () =>
    import('../../../book/03-AINTHINAI-ECOLOGY.md').then((m) => m.default),
  '04-LIVING-PHARMACY-AND-ECOSYSTEM.md': () =>
    import('../../../book/04-LIVING-PHARMACY-AND-ECOSYSTEM.md').then((m) => m.default),
  '05-CHALLENGES-AND-MITIGATION.md': () =>
    import('../../../book/05-CHALLENGES-AND-MITIGATION.md').then((m) => m.default),
  '06-ANALYSIS-AND-COMPARISON.md': () =>
    import('../../../book/06-ANALYSIS-AND-COMPARISON.md').then((m) => m.default),
  '07-CONCLUSION.md': () =>
    import('../../../book/07-CONCLUSION.md').then((m) => m.default),
};

const CHAPTER_AST_CACHE = new Map<string, BookAst>();
const CHAPTER_INFLIGHT = new Map<string, Promise<BookAst>>();

function loadChapterAst(file: string): Promise<BookAst> {
  const cached = CHAPTER_AST_CACHE.get(file);
  if (cached) return Promise.resolve(cached);

  const existing = CHAPTER_INFLIGHT.get(file);
  if (existing) return existing;

  const loader = CHAPTER_LOADERS[file];
  if (!loader) {
    return Promise.reject(new Error(`Unknown chapter: ${file}`));
  }

  const promise = loader()
    .then((ast) => {
      CHAPTER_AST_CACHE.set(file, ast);
      CHAPTER_INFLIGHT.delete(file);
      return ast;
    })
    .catch((err) => {
      CHAPTER_INFLIGHT.delete(file);
      throw err;
    });

  CHAPTER_INFLIGHT.set(file, promise);
  return promise;
}

function prefetchChapterByIndex(index: number): void {
  const chapter = CHAPTERS[index];
  if (!chapter || CHAPTER_AST_CACHE.has(chapter.file)) return;
  loadChapterAst(chapter.file).catch(() => {
    // Ignore speculative prefetch failures; active load handles retry UI
  });
}

/* ------------------------------------------------------------------ */
/* Precompiled AST renderer — zero runtime markdown/regex parsing.    */
/* ------------------------------------------------------------------ */

interface MarkdownContext {
  chapterIndexForFile: (file: string) => number | undefined;
  onSelectChapter: (index: number) => void;
}

const rawBasePath = process.env.NEXT_PUBLIC_BASE_PATH ?? '';
const BOOK_BASE_PATH =
  rawBasePath && rawBasePath !== '/' ? rawBasePath.replace(/\/+$/, '') : '';

const CHAPTER_INDEX_BY_FILE = new Map<string, number>(
  CHAPTERS.map((chapter, index) => [chapter.file, index])
);

const SAFE_HREF_RE = /^(https?:|mailto:)/i;

export function isSafeHref(href: string): boolean {
  const trimmed = href.trim();
  if (trimmed.startsWith('#')) return true;
  return SAFE_HREF_RE.test(trimmed);
}

function renderInlineAst(
  nodes: BookInlineNode[],
  keyPrefix: string,
  ctx: MarkdownContext
): React.ReactNode[] {
  return nodes.map((node, index) => {
    if (typeof node === 'string') return node;
    const key = `${keyPrefix}-i${index}`;
    const tag = node[0];

    if (tag === 'b') {
      return (
        <strong key={key} className="font-bold text-ink">
          {renderInlineAst(node[1], key, ctx)}
        </strong>
      );
    }
    if (tag === 'i') {
      return (
        <em key={key} className="italic text-ink-secondary">
          {renderInlineAst(node[1], key, ctx)}
        </em>
      );
    }
    if (tag === 'c') {
      return (
        <code
          key={key}
          className="rounded bg-secondary px-1.5 py-0.5 font-mono text-[0.85em] text-earth"
        >
          {node[1]}
        </code>
      );
    }
    if (tag === 'chap') {
      const [, href, labelNodes] = node;
      const chapterIndex = ctx.chapterIndexForFile(href);
      const labelNode = renderInlineAst(labelNodes, key, ctx);
      if (chapterIndex !== undefined) {
        return (
          <button
            key={key}
            type="button"
            onPointerEnter={() => prefetchChapterByIndex(chapterIndex)}
            onFocus={() => prefetchChapterByIndex(chapterIndex)}
            onClick={() => ctx.onSelectChapter(chapterIndex)}
            className="cursor-pointer font-semibold text-accent underline decoration-accent/40 underline-offset-2 hover:decoration-accent"
          >
            {labelNode}
          </button>
        );
      }
      if (isSafeHref(href)) {
        const trimmed = href.trim();
        const external = /^https?:\/\//i.test(trimmed);
        return (
          <a
            key={key}
            href={trimmed}
            target={external ? '_blank' : undefined}
            rel={external ? 'noopener noreferrer' : undefined}
            className="font-semibold text-accent underline decoration-accent/40 underline-offset-2 hover:decoration-accent"
          >
            {labelNode}
          </a>
        );
      }
      return (
        <span key={key} className="text-ink-muted">
          {labelNode}
        </span>
      );
    }
    if (tag === 'a') {
      const [, href, external, labelNodes] = node;
      return (
        <a
          key={key}
          href={href}
          target={external ? '_blank' : undefined}
          rel={external ? 'noopener noreferrer' : undefined}
          className="font-semibold text-accent underline decoration-accent/40 underline-offset-2 hover:decoration-accent"
        >
          {renderInlineAst(labelNodes, key, ctx)}
        </a>
      );
    }
    return (
      <span key={key} className="text-ink-muted">
        {renderInlineAst(node[1], key, ctx)}
      </span>
    );
  });
}

function renderListGroups(
  groups: BookListGroup[],
  keyPrefix: string,
  ctx: MarkdownContext
): React.ReactNode {
  return groups.map(([ordered, items], groupIdx) => {
    const listItems = items.map(([textNodes, children], itemIdx) => {
      const itemKey = `${keyPrefix}-l${groupIdx}-${itemIdx}`;
      return (
        <li key={itemKey} className="pl-1">
          {renderInlineAst(textNodes, itemKey, ctx)}
          {children.length > 0 &&
            renderListGroups(children, `${itemKey}-child`, ctx)}
        </li>
      );
    });

    return ordered ? (
      <ol
        key={`${keyPrefix}-ol${groupIdx}`}
        className="my-3 list-decimal space-y-1.5 pl-6"
      >
        {listItems}
      </ol>
    ) : (
      <ul
        key={`${keyPrefix}-ul${groupIdx}`}
        className="my-3 list-disc space-y-1.5 pl-6"
      >
        {listItems}
      </ul>
    );
  });
}

function renderBlockAst(
  block: BookBlockNode,
  keyIndex: number,
  ctx: MarkdownContext
): React.ReactNode {
  const key = `b${keyIndex}`;
  const tag = block[0];

  switch (tag) {
    case 'img': {
      const [, alt, rawSrc] = block;
      const src = rawSrc.startsWith('assets/')
        ? `${BOOK_BASE_PATH}/book/${rawSrc}`
        : rawSrc.startsWith('/')
          ? `${BOOK_BASE_PATH}${rawSrc}`
          : rawSrc;
      return (
        <figure
          key={key}
          className="cv-figure my-5 overflow-hidden rounded-xl sm:rounded-2xl border border-subtle bg-white p-1.5 sm:p-2"
        >
          <img
            src={src}
            alt={alt || 'Diagram'}
            width={800}
            height={420}
            loading="lazy"
            decoding="async"
            className="w-full h-auto aspect-[800/420] max-w-full"
          />
        </figure>
      );
    }
    case 'svg':
      return (
        <figure
          key={key}
          className="cv-figure my-5 overflow-hidden rounded-xl sm:rounded-2xl border border-subtle bg-white p-1.5 sm:p-2"
        >
          <img
            src={block[1]}
            alt="Diagram"
            width={800}
            height={420}
            loading="lazy"
            decoding="async"
            className="w-full h-auto aspect-[800/420] max-w-full"
          />
        </figure>
      );
    case 'pre':
      return (
        <pre
          key={key}
          className="cv-auto my-4 overflow-x-auto rounded-xl border border-subtle bg-secondary p-4 text-xs leading-relaxed text-ink"
        >
          <code>{block[1]}</code>
        </pre>
      );
    case 'hr':
      return <hr key={key} className="my-6 border-subtle" />;
    case 'h': {
      const [, level, content] = block;
      const className =
        level === 1
          ? 'mt-2 mb-4 text-xl sm:text-2xl font-bold tracking-tight text-ink leading-snug'
          : level === 2
            ? 'mt-8 mb-3 border-l-4 border-accent pl-3 text-lg sm:text-xl font-bold text-ink leading-snug'
            : level === 3
              ? 'mt-6 mb-2 text-base font-bold text-accent'
              : 'mt-5 mb-2 text-sm font-bold text-ink';
      return React.createElement(
        `h${level}`,
        { key, className },
        renderInlineAst(content, `h${keyIndex}`, ctx)
      );
    }
    case 'tbl': {
      const [, header, body] = block;
      return (
        <div
          key={key}
          className="cv-table my-5 overflow-x-auto rounded-xl border border-subtle"
        >
          <table className="w-full border-collapse text-left text-xs sm:text-sm">
            <thead className="bg-secondary">
              <tr>
                {header.map((cell, cellIndex) => (
                  <th
                    key={cellIndex}
                    scope="col"
                    className="border-b border-subtle px-3 py-2 font-bold text-ink"
                  >
                    {renderInlineAst(cell, `th${keyIndex}-${cellIndex}`, ctx)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {body.map((row, rowIndex) => (
                <tr key={rowIndex} className="odd:bg-elevated even:bg-secondary/50">
                  {row.map((cell, cellIndex) => (
                    <td
                      key={cellIndex}
                      className="border-b border-subtle px-3 py-2 align-top leading-relaxed text-ink-secondary"
                    >
                      {renderInlineAst(
                        cell,
                        `td${keyIndex}-${rowIndex}-${cellIndex}`,
                        ctx
                      )}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    }
    case 'q':
      return (
        <blockquote
          key={key}
          className="cv-auto my-4 rounded-r-xl border-l-4 border-turmeric bg-amber-50/80 px-4 py-3 text-sm leading-relaxed text-stone-800"
        >
          {block[1].map((quoteLine, quoteIndex) => (
            <p key={quoteIndex} className={quoteIndex > 0 ? 'mt-2' : undefined}>
              {renderInlineAst(quoteLine, `q${keyIndex}-${quoteIndex}`, ctx)}
            </p>
          ))}
        </blockquote>
      );
    case 'list':
      return (
        <div key={key}>
          {renderListGroups(block[1], `l${keyIndex}`, ctx)}
        </div>
      );
    case 'p':
      return (
        <p
          key={key}
          className="my-3 text-sm sm:text-[15px] leading-relaxed text-ink-secondary"
        >
          {renderInlineAst(block[1], `p${keyIndex}`, ctx)}
        </p>
      );
  }
}

/* ------------------------------------------------------------------ */
/* Screen                                                              */
/* ------------------------------------------------------------------ */

interface BookScreenProps {
  lang: Language;
  t: Dictionary;
  format: (template: string, vars?: Record<string, string | number>) => string;
}

export const BookScreen: React.FC<BookScreenProps> = ({ lang, t, format }) => {
  const [activeIndex, setActiveIndex] = useState(0);
  const activeChapter = CHAPTERS[activeIndex];
  const [activeAst, setActiveAst] = useState<BookAst | null>(
    () => CHAPTER_AST_CACHE.get(activeChapter.file) ?? null
  );
  const [loading, setLoading] = useState(() => !CHAPTER_AST_CACHE.has(activeChapter.file));
  const [failed, setFailed] = useState(false);
  const [reloadToken, setReloadToken] = useState(0);
  const [menuOpen, setMenuOpen] = useState(false);
  const contentRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const cached = CHAPTER_AST_CACHE.get(activeChapter.file);
    if (cached) {
      setActiveAst(cached);
      setLoading(false);
      setFailed(false);
      return;
    }

    let cancelled = false;
    setLoading(true);
    setFailed(false);

    loadChapterAst(activeChapter.file)
      .then((ast) => {
        if (!cancelled) {
          setActiveAst(ast);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setActiveAst(null);
          setFailed(true);
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [activeChapter.file, reloadToken]);

  // Speculatively prefetch adjacent chapters once the current chapter is ready.
  useEffect(() => {
    if (loading || !activeAst) return;
    return scheduleIdleWork(() => {
      if (activeIndex + 1 < CHAPTERS.length) {
        prefetchChapterByIndex(activeIndex + 1);
      }
      if (activeIndex - 1 >= 0) {
        prefetchChapterByIndex(activeIndex - 1);
      }
    });
  }, [activeIndex, loading, activeAst]);

  const goToChapter = useCallback((index: number) => {
    const clamped = Math.max(0, Math.min(CHAPTERS.length - 1, index));
    setActiveIndex(clamped);
    setMenuOpen(false);
    contentRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, []);

  const chapterIndexForFile = useCallback((file: string) => {
    const name = file.split('/').pop();
    return name ? CHAPTER_INDEX_BY_FILE.get(name) : undefined;
  }, []);

  const markdownContext = useMemo<MarkdownContext>(
    () => ({ chapterIndexForFile, onSelectChapter: goToChapter }),
    [chapterIndexForFile, goToChapter]
  );

  const renderedChapter = useMemo(
    () =>
      activeAst
        ? activeAst.map((block, idx) => renderBlockAst(block, idx, markdownContext))
        : null,
    [activeAst, markdownContext]
  );

  const renderChapterButtons = (compact: boolean) => (
    <ol className={compact ? 'mt-2 space-y-1' : 'mt-1 space-y-1'}>
      {CHAPTERS.map((chapter, index) => {
        const active = index === activeIndex;
        return (
          <li key={chapter.id}>
            <button
              type="button"
              onPointerEnter={() => prefetchChapterByIndex(index)}
              onFocus={() => prefetchChapterByIndex(index)}
              onClick={() => goToChapter(index)}
              aria-current={active ? 'page' : undefined}
              className={`tactile-press cursor-pointer flex w-full items-start gap-2.5 rounded-lg px-2.5 py-2 text-left text-xs sm:text-sm transition-colors ${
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
            </button>
          </li>
        );
      })}
    </ol>
  );

  return (
    <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-10">
      <header className="max-w-3xl">
        <p className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-wide text-earth">
          <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
          {t.book.subtitle}
        </p>
        <h1 className="mt-2 text-2xl font-bold tracking-tight text-ink sm:text-3xl">
          {t.book.title}
        </h1>
      </header>

      <div className="mt-6 gap-8 lg:grid lg:grid-cols-[17rem_minmax(0,1fr)]">
        <aside className="hidden lg:block">
          <div className="sticky top-24 rounded-2xl border border-subtle bg-elevated p-3">
            <h2 className="px-2 py-1 text-[11px] font-bold uppercase tracking-wider text-ink-muted">
              {t.book.chaptersHeading}
            </h2>
            {renderChapterButtons(false)}
          </div>
        </aside>

        <section
          ref={contentRef}
          aria-label={t.book.contentAria}
          className="min-w-0 scroll-mt-24"
        >
          {/* Mobile chapter selector */}
          <div className="mb-4 lg:hidden">
            <button
              type="button"
              onClick={() => setMenuOpen((open) => !open)}
              aria-expanded={menuOpen}
              className="tactile-press cursor-pointer flex w-full items-center justify-between gap-3 rounded-xl border border-subtle bg-elevated px-3 py-2.5 text-left text-sm font-semibold text-ink"
            >
              <span className="min-w-0 truncate">
                {activeChapter.id} · {activeChapter.title[lang]}
              </span>
              <ChevronDown
                className={`h-4 w-4 shrink-0 text-ink-muted transition-transform ${
                  menuOpen ? 'rotate-180' : ''
                }`}
                aria-hidden="true"
              />
            </button>
            {menuOpen && (
              <div className="mt-2 rounded-xl border border-subtle bg-elevated p-2">
                {renderChapterButtons(true)}
              </div>
            )}
          </div>

          <BookTopicIllustration topic={activeChapter.id} />

          <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-ink-muted">
            {format(t.book.chapterCount, {
              current: activeIndex + 1,
              total: CHAPTERS.length,
            })}
          </p>

          {loading && (
            <div
              role="status"
              className="flex items-center gap-2 rounded-xl border border-subtle bg-elevated px-4 py-6 text-sm text-ink-secondary"
            >
              <Loader2 className="h-4 w-4 animate-spin text-accent" aria-hidden="true" />
              {t.book.loading}
            </div>
          )}

          {failed && !loading && !activeAst && (
            <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-5 text-sm text-red-800">
              <p>{t.book.errorLoading}</p>
              <button
                type="button"
                onClick={() => setReloadToken((token) => token + 1)}
                className="cursor-pointer mt-3 rounded-lg border border-red-300 bg-white px-3 py-1.5 text-xs font-semibold text-red-800 hover:border-red-500"
              >
                {t.book.retry}
              </button>
            </div>
          )}

          {!loading && renderedChapter && (
            <article className="max-w-none">{renderedChapter}</article>
          )}

          <nav
            aria-label={t.book.chaptersHeading}
            className="mt-10 flex items-center justify-between gap-3 border-t border-subtle pt-5"
          >
            <button
              type="button"
              onPointerEnter={() => prefetchChapterByIndex(activeIndex - 1)}
              onFocus={() => prefetchChapterByIndex(activeIndex - 1)}
              onClick={() => goToChapter(activeIndex - 1)}
              disabled={activeIndex === 0}
              className="tactile-press cursor-pointer inline-flex min-h-[42px] items-center gap-1.5 rounded-lg border border-subtle bg-elevated px-3 py-2 text-xs font-semibold text-ink hover:border-accent hover:text-accent disabled:cursor-not-allowed disabled:opacity-40 sm:text-sm"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              {t.book.prevChapter}
            </button>
            <button
              type="button"
              onPointerEnter={() => prefetchChapterByIndex(activeIndex + 1)}
              onFocus={() => prefetchChapterByIndex(activeIndex + 1)}
              onClick={() => goToChapter(activeIndex + 1)}
              disabled={activeIndex === CHAPTERS.length - 1}
              className="tactile-press cursor-pointer inline-flex min-h-[42px] items-center gap-1.5 rounded-lg border border-subtle bg-elevated px-3 py-2 text-xs font-semibold text-ink hover:border-accent hover:text-accent disabled:cursor-not-allowed disabled:opacity-40 sm:text-sm"
            >
              {t.book.nextChapter}
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </nav>
        </section>
      </div>
    </main>
  );
};
