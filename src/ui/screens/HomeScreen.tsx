'use client';

import React from 'react';
import { ArrowRight, Compass } from 'lucide-react';
import type { Dictionary } from '../../i18n/index.ts';
import type {
  Language,
  RulesConfig,
  ThinaiId,
  ThinaiInput,
} from '../../types/index.ts';
import { BrandLogo } from '../components/BrandLogo.tsx';
import { ThinaiIllustration } from '../components/ThinaiIcons.tsx';
import { prefetchWizard } from '../../utils/prefetch.ts';

interface HomeScreenProps {
  lang: Language;
  rules: RulesConfig;
  t: Dictionary;
  onSelectThinai: (thinai: ThinaiInput) => void;
}

const THINAI_ORDER: ThinaiId[] = [
  'Kurinji',
  'Mullai',
  'Marutham',
  'Neithal',
  'Paalai',
];

export const HomeScreen: React.FC<HomeScreenProps> = React.memo(({
  lang,
  rules,
  t,
  onSelectThinai,
}) => {
  return (
    <main className="mx-auto max-w-6xl px-4 sm:px-6 py-8 sm:py-12">
      {/* Editorial Hero Section */}
      <section className="flex flex-col items-center text-center sm:flex-row sm:items-center sm:text-left gap-5 sm:gap-6 max-w-4xl">
        <BrandLogo
          className="w-24 h-24 sm:w-28 sm:h-28 shrink-0 drop-shadow-sm"
          label={t.app.title}
        />
        <div className="max-w-3xl">
          <p className="text-xs sm:text-sm font-semibold text-earth tracking-wide">
            {t.home.kicker}
          </p>
          <h1 className="mt-2.5 text-2xl sm:text-4xl font-bold tracking-tight text-ink leading-snug">
            {t.home.heroTitle}
          </h1>
          <p className="mt-4 text-sm sm:text-base text-ink-secondary leading-relaxed max-w-2xl">
            {t.home.heroDesc}
          </p>
        </div>
      </section>

      {/* Key Value Pillars (Clean unboxed hairline strip) */}
      <section className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6 border-y border-subtle py-5">
        <div>
          <h2 className="text-sm font-bold text-ink">
            {t.home.feature1Title}
          </h2>
          <p className="mt-1 text-xs sm:text-sm text-ink-secondary leading-relaxed">
            {t.home.feature1Desc}
          </p>
        </div>
        <div>
          <h2 className="text-sm font-bold text-ink">
            {t.home.feature2Title}
          </h2>
          <p className="mt-1 text-xs sm:text-sm text-ink-secondary leading-relaxed">
            {t.home.feature2Desc}
          </p>
        </div>
        <div>
          <h2 className="text-sm font-bold text-ink">
            {t.home.feature3Title}
          </h2>
          <p className="mt-1 text-xs sm:text-sm text-ink-secondary leading-relaxed">
            {t.home.feature3Desc}
          </p>
        </div>
      </section>

      {/* Primary Action Grid: 5 Thinai Cards + Unknown Helper Card */}
      <section className="mt-10" aria-labelledby="thinai-grid-heading">
        <div className="mb-6">
          <h2
            id="thinai-grid-heading"
            className="text-xl sm:text-2xl font-bold text-ink"
          >
            {t.home.selectPrompt}
          </h2>
          <p className="mt-1.5 text-sm text-ink-secondary">
            {t.home.selectSubprompt}
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {THINAI_ORDER.map((id) => {
            const meta = rules.thinais[id];
            return (
              <button
                key={id}
                type="button"
                onPointerEnter={prefetchWizard}
                onFocus={prefetchWizard}
                onClick={() => onSelectThinai(id)}
                className="tactile-press cursor-pointer group flex flex-col justify-between text-left rounded-2xl border border-subtle bg-elevated p-5 sm:p-6 shadow-2xs hover:shadow-sm hover:border-accent hover:bg-accent-subtle/30 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent min-h-[210px]"
              >
                <div>
                  <div className="flex items-start justify-between gap-4">
                    <ThinaiIllustration thinai={id} className="w-12 h-12 shrink-0" />
                    <ArrowRight
                      className="w-5 h-5 text-ink-muted group-hover:text-accent group-hover:translate-x-0.5 transition-all shrink-0 mt-1"
                      aria-hidden="true"
                    />
                  </div>

                  <h3 className="mt-4 text-lg font-bold text-ink group-hover:text-accent transition-colors">
                    {lang === 'ta' ? meta.tamil_name : meta.english_name}
                  </h3>
                  <p className="mt-1 text-sm text-ink-secondary">
                    {lang === 'ta' ? meta.subtitle_ta : meta.subtitle_en}
                  </p>
                </div>

                <div className="mt-5 pt-4 border-t border-subtle space-y-1.5">
                  <p className="text-xs font-medium text-earth">
                    {lang === 'ta'
                      ? meta.literary_quote_ta
                      : meta.literary_quote_en}
                  </p>
                  <p className="text-xs text-ink-muted">
                    {lang === 'ta'
                      ? meta.soil_water_cue_ta
                      : meta.soil_water_cue_en}
                  </p>
                </div>
              </button>
            );
          })}

          {/* 6th Card: Guided Soil & Water Identification */}
          <button
            type="button"
            onPointerEnter={prefetchWizard}
            onFocus={prefetchWizard}
            onClick={() => onSelectThinai('Unknown')}
            className="tactile-press cursor-pointer group flex flex-col justify-between text-left rounded-2xl border border-dashed border-earth/60 bg-secondary p-5 sm:p-6 shadow-2xs hover:shadow-sm hover:border-accent hover:bg-elevated focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent min-h-[210px]"
          >
            <div>
              <div className="flex items-start justify-between gap-4">
                <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-earth/10 text-earth shrink-0">
                  <Compass className="w-6 h-6" aria-hidden="true" />
                </span>
                <ArrowRight
                  className="w-5 h-5 text-earth group-hover:text-accent group-hover:translate-x-0.5 transition-all shrink-0 mt-1"
                  aria-hidden="true"
                />
              </div>
              <h3 className="mt-4 text-lg font-bold text-ink">
                {t.home.unknownTitle}
              </h3>
              <p className="mt-1.5 text-sm text-ink-secondary leading-relaxed">
                {t.home.unknownDesc}
              </p>
            </div>

            <div className="mt-5 pt-4 border-t border-subtle">
              <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-accent">
                {t.home.unknownCta}
              </span>
            </div>
          </button>
        </div>
      </section>
    </main>
  );
});
