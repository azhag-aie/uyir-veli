'use client';

import React, { useState } from 'react';
import { RotateCcw, ZoomIn, ZoomOut } from 'lucide-react';
import { useI18n } from '../../i18n/I18nContext.tsx';
import { Modal } from './Modal.tsx';

interface DiagramLightboxProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
}

export const DiagramLightbox: React.FC<DiagramLightboxProps> = ({
  isOpen,
  onClose,
  title,
  children,
}) => {
  const { t } = useI18n();
  const [scale, setScale] = useState(1);

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={title}
      closeLabel={t.app.close}
      maxWidthClass="max-w-5xl"
      headerActions={
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setScale((s) => Math.max(0.75, +(s - 0.25).toFixed(2)))}
            aria-label={t.book.zoomOut}
            title={t.book.zoomOut}
            className="tactile-press cursor-pointer inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border border-subtle bg-secondary text-ink-secondary hover:border-accent hover:text-ink"
          >
            <ZoomOut className="w-4 h-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => setScale(1)}
            aria-label={t.book.zoomReset}
            title={t.book.zoomReset}
            className="tactile-press cursor-pointer inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border border-subtle bg-secondary px-2 text-xs font-semibold tabular-nums text-ink-secondary hover:border-accent hover:text-ink"
          >
            <RotateCcw className="w-3.5 h-3.5 mr-1" aria-hidden="true" />
            {Math.round(scale * 100)}%
          </button>
          <button
            type="button"
            onClick={() => setScale((s) => Math.min(2.5, +(s + 0.25).toFixed(2)))}
            aria-label={t.book.zoomIn}
            title={t.book.zoomIn}
            className="tactile-press cursor-pointer inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border border-subtle bg-secondary text-ink-secondary hover:border-accent hover:text-ink"
          >
            <ZoomIn className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      }
    >
      <div className="flex-1 overflow-auto bg-(--diagram-surface) p-4 sm:p-6 touch-pinch-zoom">
        <div
          className="mx-auto origin-top-left transition-transform duration-150"
          style={{
            transform: `scale(${scale})`,
            width: `${100 / Math.min(1, scale)}%`,
          }}
        >
          {children}
        </div>
      </div>
    </Modal>
  );
};
