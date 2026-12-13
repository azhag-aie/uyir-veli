'use client';

import { useEffect } from 'react';
import { scheduleIdleWork } from '../../utils/idleSchedule.ts';

const GOOGLE_FONTS_URL =
  'https://fonts.googleapis.com/css2?family=Inter:ital,wght@0,400;0,500;0,600;0,700;1,400;1,500&family=Noto+Sans+Tamil:wght@400;500;600;700&display=swap';

const rawBasePath = process.env.NEXT_PUBLIC_BASE_PATH ?? '';
const basePath =
  rawBasePath && rawBasePath !== '/' ? rawBasePath.replace(/\/+$/, '') : '';

export function SwRegister() {
  useEffect(() => {
    if (typeof document !== 'undefined' && !document.getElementById('uyir-google-fonts')) {
      const link = document.createElement('link');
      link.id = 'uyir-google-fonts';
      link.rel = 'stylesheet';
      link.href = GOOGLE_FONTS_URL;
      document.head.appendChild(link);
    }

    if (
      process.env.NODE_ENV === 'production' &&
      typeof window !== 'undefined' &&
      'serviceWorker' in navigator
    ) {
      return scheduleIdleWork(() => {
        navigator.serviceWorker.register(`${basePath}/sw.js`).catch(() => {
          // Ignore service worker registration errors in unsupported contexts
        });
      }, 2000);
    }
  }, []);

  return null;
}
