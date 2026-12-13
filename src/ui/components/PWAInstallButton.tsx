'use client';

import React, { useState } from 'react';
import { Download } from 'lucide-react';
import { usePWAInstall } from '../../hooks/usePWAInstall.ts';
import type { Dictionary } from '../../i18n/index.ts';
import { Modal } from './Modal.tsx';

interface PWAInstallButtonProps {
  t: Dictionary;
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({ t }) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={() => {
          void install();
        }}
        className="tactile-press cursor-pointer inline-flex items-center gap-1.5 rounded-lg bg-brand px-3 py-2 text-xs font-semibold text-white hover:bg-brand-dark whitespace-nowrap shrink-0 min-h-[44px]"
      >
        <Download className="w-3.5 h-3.5" aria-hidden="true" />
        <span>{t.app.installApp}</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className="cursor-pointer inline-flex items-center gap-1.5 rounded-lg border border-strong bg-elevated px-3 py-2 text-xs font-medium text-ink hover:bg-secondary transition-colors whitespace-nowrap shrink-0 min-h-[44px]"
        >
          <Download className="w-3.5 h-3.5" aria-hidden="true" />
          <span>{t.app.installIOS}</span>
        </button>

        <Modal
          isOpen={showIOSGuide}
          onClose={() => setShowIOSGuide(false)}
          title={t.app.iosGuideTitle}
          closeLabel={t.app.close}
          maxWidthClass="max-w-sm"
        >
          <div className="p-5">
            <p className="text-sm text-ink-secondary leading-relaxed">
              {t.app.iosGuideStep1}
              <br />
              {t.app.iosGuideStep2}
            </p>
            <button
              type="button"
              onClick={() => setShowIOSGuide(false)}
              className="tactile-press mt-5 w-full rounded-lg bg-brand py-2.5 text-sm font-semibold text-white hover:bg-brand-dark"
            >
              {t.app.close}
            </button>
          </div>
        </Modal>
      </>
    );
  }

  return null;
};
