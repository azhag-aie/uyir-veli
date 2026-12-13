'use client';

import React from 'react';
import { CANONICAL_RULES, useAppState } from '../../context/AppStateContext.tsx';
import { useI18n } from '../../i18n/I18nContext.tsx';
import { HomeScreen } from './HomeScreen.tsx';

export const HomeRouteClient: React.FC = () => {
  const { lang, t } = useI18n();
  const { selectThinai } = useAppState();

  return (
    <HomeScreen
      lang={lang}
      rules={CANONICAL_RULES}
      t={t}
      onSelectThinai={selectThinai}
    />
  );
};
