'use client';

import { useEffect } from 'react';
import { scheduleIdleWork } from '../../utils/idleSchedule.ts';

const rawBasePath = process.env.NEXT_PUBLIC_BASE_PATH ?? '';
const basePath =
  rawBasePath && rawBasePath !== '/' ? rawBasePath.replace(/\/+$/, '') : '';

export function SwRegister() {
  useEffect(() => {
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
