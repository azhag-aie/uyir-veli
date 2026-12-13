import fs from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import type { CompiledBookChapter } from '../types/bookAst.ts';
import {
  BOOK_CHAPTERS,
  CHAPTER_BY_SLUG,
  type BookChapterMeta,
  type SearchDocumentItem,
} from './chapters.ts';

const require = createRequire(import.meta.url);
const { parseMarkdownDocument } = require('../../scripts/parse-markdown-ast.cjs') as {
  parseMarkdownDocument: (markdown: string) => CompiledBookChapter;
};

const BOOK_DIR = path.join(process.cwd(), 'book');
const compiledCache = new Map<string, CompiledBookChapter>();

export function getCompiledChapterBySlug(slug: string): {
  meta: BookChapterMeta;
  index: number;
  compiled: CompiledBookChapter;
} | null {
  const meta = CHAPTER_BY_SLUG.get(slug);
  if (!meta) return null;
  const index = BOOK_CHAPTERS.findIndex((c) => c.slug === slug);

  let compiled = compiledCache.get(slug);
  if (!compiled) {
    const raw = fs.readFileSync(path.join(BOOK_DIR, meta.file), 'utf-8');
    compiled = parseMarkdownDocument(raw);
    compiledCache.set(slug, compiled);
  }

  return { meta, index, compiled };
}

export function buildStaticSearchCorpus(): SearchDocumentItem[] {
  const items: SearchDocumentItem[] = [];

  for (const ch of BOOK_CHAPTERS) {
    const entry = getCompiledChapterBySlug(ch.slug);
    if (!entry) continue;
    items.push({
      id: `ch-${ch.id}`,
      kind: 'chapter',
      titleTa: `${ch.id}. ${ch.title.ta}`,
      titleEn: `${ch.id}. ${ch.title.en}`,
      subtitle: `${entry.compiled.readingMinutes} min`,
      href: `/book/${ch.slug}/`,
      keywords: `${ch.id} ${ch.title.ta} ${ch.title.en}`,
    });

    for (const h of entry.compiled.headings) {
      items.push({
        id: `h-${ch.id}-${h.id}`,
        kind: 'heading',
        titleTa: h.text,
        titleEn: h.text,
        subtitle: `${ch.id} · ${ch.title.en}`,
        href: `/book/${ch.slug}/#${h.id}`,
        keywords: `${h.text} ${ch.title.ta} ${ch.title.en}`,
      });
    }
  }

  return items;
}
