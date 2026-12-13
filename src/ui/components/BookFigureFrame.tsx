'use client';

import dynamic from 'next/dynamic';
import React, { useState } from 'react';
import { Maximize2 } from 'lucide-react';
import { useI18n } from '../../i18n/I18nContext.tsx';

const DiagramLightbox = dynamic(
  () => import('./DiagramLightbox.tsx').then((m) => m.DiagramLightbox),
  { ssr: false }
);

interface BookFigureFrameProps {
  src: string;
  alt: string;
  width?: number;
  height?: number;
}

export const BookFigureFrame: React.FC<BookFigureFrameProps> = ({
  src,
  alt,
  width = 800,
  height = 420,
}) => {
  const { t } = useI18n();
  const [expanded, setExpanded] = useState(false);

  return (
    <>
      <figure className="cv-figure group relative my-6 overflow-hidden rounded-2xl border border-subtle bg-(--diagram-surface) p-2 sm:p-3">
        <img
          src={src}
          alt={alt}
          width={width}
          height={height}
          loading="lazy"
          decoding="async"
          className="w-full h-auto aspect-[800/420] max-w-full rounded-xl bg-white"
        />
        <button
          type="button"
          onClick={() => setExpanded(true)}
          aria-label={`${t.book.expandDiagram}: ${alt}`}
          title={t.book.expandDiagram}
          className="tactile-press cursor-pointer absolute right-3 top-3 inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-1.5 rounded-xl border border-subtle bg-elevated/90 px-3 text-xs font-semibold text-ink shadow-sm backdrop-blur-xs hover:border-accent hover:text-accent"
        >
          <Maximize2 className="w-4 h-4" aria-hidden="true" />
          <span className="hidden sm:inline">{t.book.expandDiagram}</span>
        </button>
      </figure>

      {expanded && (
        <DiagramLightbox
          isOpen={expanded}
          onClose={() => setExpanded(false)}
          title={alt}
        >
          <img
            src={src}
            alt={alt}
            width={width}
            height={height}
            className="w-full h-auto max-w-full rounded-xl bg-white"
          />
        </DiagramLightbox>
      )}
    </>
  );
};
