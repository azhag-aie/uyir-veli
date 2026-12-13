'use client';

import React, { useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  Calendar,
  ChevronDown,
  ChevronUp,
  Scissors,
  Sprout,
} from 'lucide-react';
import type { Dictionary } from '../../i18n/index.ts';
import type { Language, PlantRecommendation } from '../../types/index.ts';

interface SpeciesCardProps {
  recommendation: PlantRecommendation;
  lang: Language;
  t: Dictionary;
  defaultExpanded?: boolean;
}

export const SpeciesCard: React.FC<SpeciesCardProps> = React.memo(({
  recommendation,
  lang,
  t,
  defaultExpanded = false,
}) => {
  const [expanded, setExpanded] = useState(defaultExpanded);
  const { plant, score, bom, matched_threats, matched_benefits } = recommendation;

  return (
    <article className="rounded-xl border border-subtle bg-elevated overflow-hidden transition-colors duration-200">
      <button
        type="button"
        aria-expanded={expanded}
        onClick={() => setExpanded((prev) => !prev)}
        className="tactile-press cursor-pointer w-full text-left p-4 sm:p-5 flex items-start justify-between gap-4 hover:bg-secondary/60 focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-accent"
      >
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
            <h4 className="text-base sm:text-lg font-bold text-ink">
              {lang === 'ta' ? plant.tamil_name : plant.english_name}
            </h4>
            <span className="font-botanical text-xs sm:text-sm text-ink-muted">
              {plant.botanical_name}
            </span>
          </div>

          <p className="mt-0.5 text-xs text-ink-muted">
            {lang === 'ta' ? plant.english_name : plant.tamil_name} ·{' '}
            {plant.family}
          </p>

          {/* Unboxed clean metadata strip with tabular numerals */}
          <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs sm:text-sm text-ink-secondary tabular-nums">
            <span className="font-semibold text-accent">
              {bom.total_units_needed.toLocaleString('en-IN')}{' '}
              {lang === 'ta' ? bom.unit_label_ta : bom.unit_label_en}
            </span>
            <span className="text-strong" aria-hidden="true">
              ·
            </span>
            <span>
              {bom.spacing_ft} {t.dashboard.ftSpacing} × {bom.rows}{' '}
              {t.dashboard.rowsLabel}
            </span>
            <span className="text-strong" aria-hidden="true">
              ·
            </span>
            <span className="text-ink-secondary">
              {t.dashboard.matchScore}: {score}%
            </span>
          </div>

          {(matched_threats.length > 0 || matched_benefits.length > 0) && (
            <div className="mt-2.5 flex flex-wrap gap-1.5">
              {matched_threats.map((threat) => (
                <span
                  key={threat}
                  className="inline-flex items-center rounded-md border border-brand/20 bg-brand/8 px-2 py-0.5 text-[11px] font-medium text-brand"
                >
                  {t.threats[threat]}
                </span>
              ))}
              {matched_benefits.map((benefit) => (
                <span
                  key={benefit}
                  className="inline-flex items-center rounded-md border border-earth/25 bg-earth/8 px-2 py-0.5 text-[11px] font-medium text-earth"
                >
                  {t.benefits[benefit]}
                </span>
              ))}
            </div>
          )}
        </div>

        <span className="inline-flex items-center gap-1 text-xs font-medium text-ink-secondary shrink-0 mt-1">
          <span className="hidden sm:inline">
            {expanded ? t.dashboard.hideCare : t.dashboard.showCare}
          </span>
          {expanded ? (
            <ChevronUp className="w-4 h-4" aria-hidden="true" />
          ) : (
            <ChevronDown className="w-4 h-4" aria-hidden="true" />
          )}
        </span>
      </button>

      {expanded && (
        <div className="border-t border-subtle bg-secondary/60 px-4 sm:px-5 py-4 space-y-4">
          <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
            <div>
              <dt className="flex items-center gap-1.5 text-xs font-semibold text-ink-muted">
                <Sprout className="w-3.5 h-3.5 text-accent" aria-hidden="true" />
                {t.dashboard.propagation}
              </dt>
              <dd className="mt-1 text-ink leading-relaxed">
                {lang === 'ta'
                  ? plant.planting_method.propagation_ta
                  : plant.planting_method.propagation_en}
              </dd>
            </div>

            <div>
              <dt className="flex items-center gap-1.5 text-xs font-semibold text-ink-muted">
                <Calendar className="w-3.5 h-3.5 text-accent" aria-hidden="true" />
                {t.dashboard.bestSeasons}
              </dt>
              <dd className="mt-1 text-ink">
                {plant.planting_method.best_seasons.join(' · ')}
              </dd>
              <dd className="mt-0.5 text-xs text-ink-muted tabular-nums">
                {t.dashboard.maturity}: {plant.challenges_and_care.maturity_months}{' '}
                {t.dashboard.months}
              </dd>
            </div>

            <div className="sm:col-span-2">
              <dt className="flex items-center gap-1.5 text-xs font-semibold text-ink-muted">
                <Scissors className="w-3.5 h-3.5 text-earth" aria-hidden="true" />
                {t.dashboard.pruning}
              </dt>
              <dd className="mt-1 text-ink leading-relaxed">
                {lang === 'ta'
                  ? plant.challenges_and_care.pruning_frequency_ta
                  : plant.challenges_and_care.pruning_frequency_en}
              </dd>
            </div>

            {(matched_threats.length > 0 || matched_benefits.length > 0) && (
              <div className="sm:col-span-2 flex flex-wrap gap-4 pt-1 border-t border-subtle">
                {matched_threats.length > 0 && (
                  <div>
                    <dt className="text-xs font-semibold text-ink-muted">
                      {t.dashboard.matchedGoals}
                    </dt>
                    <dd className="mt-1 text-xs font-medium text-accent">
                      {matched_threats.map((th) => t.threats[th]).join(' · ')}
                    </dd>
                  </div>
                )}
                {matched_benefits.length > 0 && (
                  <div>
                    <dt className="text-xs font-semibold text-ink-muted">
                      {t.dashboard.matchedBenefits}
                    </dt>
                    <dd className="mt-1 text-xs font-medium text-earth">
                      {matched_benefits.map((b) => t.benefits[b]).join(' · ')}
                    </dd>
                  </div>
                )}
              </div>
            )}
          </dl>

          {/* Agronomic Warning Callout (All-around subtle hairline border) */}
          <div className="rounded-lg border border-(--alert-warning-border) bg-(--alert-warning-bg) p-3.5 text-xs sm:text-sm text-(--alert-warning-text) flex items-start gap-2.5">
            <AlertTriangle
              className="w-4 h-4 text-turmeric shrink-0 mt-0.5"
              aria-hidden="true"
            />
            <div>
              <span className="font-bold">{t.dashboard.careWarning}: </span>
              <span>
                {lang === 'ta'
                  ? plant.challenges_and_care.warning_ta
                  : plant.challenges_and_care.warning_en}
              </span>
            </div>
          </div>

          {/* Botanical & Academic References */}
          <div className="pt-2 border-t border-subtle">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-ink-muted">
              <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{t.dashboard.references}</span>
            </div>
            <ul className="mt-1.5 space-y-1 text-xs text-ink-secondary list-disc pl-4">
              {plant.references.map((ref) => (
                <li key={ref}>{ref}</li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </article>
  );
});
