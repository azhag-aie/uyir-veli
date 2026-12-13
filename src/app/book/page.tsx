import React from 'react';
import { getCompiledChapterBySlug } from '../../lib/book.ts';
import { DEFAULT_BOOK_SLUG } from '../../lib/chapters.ts';
import { BookProse } from '../../ui/components/BookProse.tsx';
import { BookReaderShell } from '../../ui/components/BookReaderShell.tsx';

export default function BookIndexPage() {
  const data = getCompiledChapterBySlug(DEFAULT_BOOK_SLUG)!;

  return (
    <BookReaderShell
      chapterIndex={data.index}
      headings={data.compiled.headings}
      readingMinutes={data.compiled.readingMinutes}
    >
      <BookProse blocks={data.compiled.blocks} />
    </BookReaderShell>
  );
}
