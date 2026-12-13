import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import React from 'react';
import { getCompiledChapterBySlug } from '../../../lib/book.ts';
import { BOOK_CHAPTERS } from '../../../lib/chapters.ts';
import { BookProse } from '../../../ui/components/BookProse.tsx';
import { BookReaderShell } from '../../../ui/components/BookReaderShell.tsx';

export function generateStaticParams() {
  return BOOK_CHAPTERS.map((ch) => ({ slug: ch.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const entry = getCompiledChapterBySlug(slug);
  if (!entry) return {};
  return {
    title: `${entry.meta.id}. ${entry.meta.title.ta} (${entry.meta.title.en}) — உயிர் வேலி`,
  };
}

export default async function BookChapterPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const data = getCompiledChapterBySlug(slug);
  if (!data) {
    notFound();
  }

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
