'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertOctagon,
  AlertTriangle,
  Calendar,
  Check,
  Code2,
  Copy,
  Download,
  Info,
  Pencil,
  Printer,
  RotateCcw,
  Share2,
  ShieldCheck,
} from 'lucide-react';
import type { Dictionary } from '../../i18n/index.ts';
import { useI18n } from '../../i18n/I18nContext.tsx';
import type {
  FenceLayer,
  Language,
  PlantRecommendation,
  RecommendationResult,
  RegionalAlert,
  RulesConfig,
  UserInput,
} from '../../types/index.ts';
import {
  formatPlanAsJson,
  triggerPrintBlueprint,
} from '../../utils/printExport.ts';
import { CrossSectionDiagram } from '../components/CrossSectionDiagram.tsx';
import { Modal } from '../components/Modal.tsx';
import { SpeciesCard } from '../components/SpeciesCard.tsx';
import { ThinaiIllustration } from '../components/ThinaiIcons.tsx';

interface DashboardScreenProps {
  lang: Language;
  t: Dictionary;
  input: UserInput;
  result: RecommendationResult;
  rules: RulesConfig;
  onEditInputs: () => void;
  onStartOver: () => void;
}

function renderAlertStyle(alert: RegionalAlert) {
  if (alert.severity === 'critical') {
    return {
      container:
        'border-(--alert-critical-border) bg-(--alert-critical-bg) text-(--alert-critical-text)',
      icon: (
        <AlertOctagon
          className="w-5 h-5 text-(--alert-critical-text) shrink-0 mt-0.5"
          aria-hidden="true"
        />
      ),
      labelColor: 'text-(--alert-critical-text)',
    };
  }
  if (alert.severity === 'warning') {
    return {
      container:
        'border-(--alert-warning-border) bg-(--alert-warning-bg) text-(--alert-warning-text)',
      icon: (
        <AlertTriangle
          className="w-5 h-5 text-turmeric shrink-0 mt-0.5"
          aria-hidden="true"
        />
      ),
      labelColor: 'text-(--alert-warning-text)',
    };
  }
  return {
    container: 'border-subtle bg-secondary text-ink',
    icon: <Info className="w-5 h-5 text-accent shrink-0 mt-0.5" aria-hidden="true" />,
    labelColor: 'text-accent',
  };
}

export const DashboardScreen: React.FC<DashboardScreenProps> = React.memo(({
  lang,
  t,
  input,
  result,
  rules,
  onEditInputs,
  onStartOver,
}) => {
  const { format } = useI18n();
  const [activeLayer, setActiveLayer] = useState<FenceLayer | null>(null);
  const [showJsonModal, setShowJsonModal] = useState(false);
  const [copiedJson, setCopiedJson] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const copyTimerRef = useRef<number | null>(null);
  const shareTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current);
      if (shareTimerRef.current) window.clearTimeout(shareTimerRef.current);
    };
  }, []);

  const thinaiMeta = rules.thinais[result.resolved_thinai];
  const tiers = useMemo(
    () => [result.tiers.outer, result.tiers.core, result.tiers.inner],
    [result.tiers]
  );

  const bomRows = useMemo(() => {
    const rows: Array<{
      layer: FenceLayer;
      layerTitle: string;
      rec: PlantRecommendation;
    }> = [];
    for (const tier of tiers) {
      for (const rec of tier.recommendations) {
        rows.push({
          layer: tier.layer,
          layerTitle: lang === 'ta' ? tier.title_ta : tier.title_en,
          rec,
        });
      }
    }
    return rows;
  }, [tiers, lang]);

  const seasonalGroups = useMemo(() => {
    const seasonMap = new Map<string, Set<string>>();
    for (const row of bomRows) {
      const name =
        lang === 'ta' ? row.rec.plant.tamil_name : row.rec.plant.english_name;
      for (const season of row.rec.plant.planting_method.best_seasons) {
        let set = seasonMap.get(season);
        if (!set) {
          set = new Set<string>();
          seasonMap.set(season, set);
        }
        set.add(name);
      }
    }
    const entries: Array<[string, string[]]> = [];
    for (const [season, names] of seasonMap) {
      entries.push([season, Array.from(names)]);
    }
    return entries;
  }, [bomRows, lang]);

  const jsonCacheRef = useRef<{
    input: UserInput;
    result: RecommendationResult;
    text: string;
  } | null>(null);

  const getJsonPayload = useCallback(() => {
    const cached = jsonCacheRef.current;
    if (cached && cached.input === input && cached.result === result) {
      return cached.text;
    }
    const text = formatPlanAsJson(input, result);
    jsonCacheRef.current = { input, result, text };
    return text;
  }, [input, result]);

  const handleSelectLayer = useCallback((layer: FenceLayer) => {
    setActiveLayer(layer);
    const el = document.getElementById(`tier-${layer}`);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, []);

  const handleCopyJson = async () => {
    try {
      await navigator.clipboard.writeText(getJsonPayload());
      setCopiedJson(true);
      if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current);
      copyTimerRef.current = window.setTimeout(() => setCopiedJson(false), 2000);
    } catch {
      setCopiedJson(false);
    }
  };

  const handleDownloadJson = () => {
    const blob = new Blob([getJsonPayload()], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `uyir-veli-${result.resolved_thinai.toLowerCase()}.json`;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(url);
  };

  const handleSharePlan = async () => {
    const url = new URL(window.location.href);
    url.search = '';
    url.searchParams.set('thinai', input.thinai);
    url.searchParams.set('soil', input.soil);
    url.searchParams.set('water', input.water);
    url.searchParams.set('threats', input.threats.join(','));
    if (input.benefits.length > 0) {
      url.searchParams.set('benefits', input.benefits.join(','));
    }
    url.searchParams.set('p', String(input.perimeter.value));
    url.searchParams.set('u', input.perimeter.unit);

    try {
      await navigator.clipboard.writeText(url.toString());
      setCopiedLink(true);
      if (shareTimerRef.current) window.clearTimeout(shareTimerRef.current);
      shareTimerRef.current = window.setTimeout(() => setCopiedLink(false), 2000);
    } catch {
      setCopiedLink(false);
    }
  };

  return (
    <main className="no-print mx-auto max-w-6xl px-4 sm:px-6 py-6 sm:py-10 space-y-8">
      {/* Top Summary Banner & Action Bar */}
      <section className="rounded-2xl border border-subtle bg-elevated p-5 sm:p-6 transition-colors duration-200">
        <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-5">
          <div className="flex items-start gap-4 min-w-0 flex-1">
            <ThinaiIllustration
              thinai={result.resolved_thinai}
              className="w-14 h-14 shrink-0"
            />
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
                <h1 className="text-xl sm:text-2xl font-bold text-ink">
                  {lang === 'ta'
                    ? thinaiMeta.tamil_name
                    : thinaiMeta.english_name}
                </h1>
                {result.was_thinai_inferred && (
                  <span className="text-xs font-semibold text-earth">
                    · {t.dashboard.inferredNote}
                  </span>
                )}
              </div>

              <p className="mt-1 text-sm text-earth font-medium">
                {lang === 'ta'
                  ? thinaiMeta.literary_quote_ta
                  : thinaiMeta.literary_quote_en}
              </p>

              {/* Clean unboxed farmer parameter summary */}
              <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs sm:text-sm text-ink-secondary tabular-nums">
                <span>{t.soils[input.soil].label}</span>
                <span className="text-strong" aria-hidden="true">
                  ·
                </span>
                <span>{t.water[input.water].label}</span>
                <span className="text-strong" aria-hidden="true">
                  ·
                </span>
                <span className="font-semibold text-ink">
                  {input.perimeter.value.toLocaleString('en-IN')}{' '}
                  {input.perimeter.unit === 'feet'
                    ? t.dashboard.feetUnit
                    : t.dashboard.metersUnit}
                  {input.perimeter.unit === 'meters'
                    ? ` (${result.perimeter_ft.toLocaleString('en-IN')} ${t.dashboard.feetUnit})`
                    : ''}
                </span>
              </div>
            </div>
          </div>

          {/* Action Bar */}
          <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={triggerPrintBlueprint}
              className="tactile-press cursor-pointer col-span-2 sm:col-span-1 inline-flex items-center justify-center gap-2 rounded-xl bg-accent px-4 py-2.5 text-sm font-semibold text-white hover:bg-accent-hover min-h-[44px] whitespace-nowrap"
            >
              <Printer className="w-4 h-4" aria-hidden="true" />
              <span>{t.dashboard.printPdf}</span>
            </button>

            <button
              type="button"
              onClick={onEditInputs}
              className="tactile-press cursor-pointer inline-flex items-center justify-center gap-1.5 rounded-xl border border-strong bg-elevated px-3.5 py-2.5 text-sm font-medium text-ink hover:border-accent hover:text-accent min-h-[44px] whitespace-nowrap"
            >
              <Pencil className="w-4 h-4" aria-hidden="true" />
              <span>{t.dashboard.editInputs}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                void handleSharePlan();
              }}
              className="tactile-press cursor-pointer inline-flex items-center justify-center gap-1.5 rounded-xl border border-subtle bg-secondary px-3.5 py-2.5 text-sm font-medium text-ink-secondary hover:border-strong hover:text-ink min-h-[44px] whitespace-nowrap"
            >
              {copiedLink ? (
                <Check className="w-4 h-4 text-accent" aria-hidden="true" />
              ) : (
                <Share2 className="w-4 h-4" aria-hidden="true" />
              )}
              <span>
                {copiedLink ? t.dashboard.linkCopied : t.dashboard.sharePlan}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setShowJsonModal(true)}
              className="tactile-press cursor-pointer inline-flex items-center justify-center gap-1.5 rounded-xl border border-subtle bg-secondary px-3.5 py-2.5 text-sm font-medium text-ink-secondary hover:border-strong hover:text-ink min-h-[44px] whitespace-nowrap"
            >
              <Code2 className="w-4 h-4" aria-hidden="true" />
              <span>{t.dashboard.viewJson}</span>
            </button>

            <button
              type="button"
              onClick={onStartOver}
              className="tactile-press cursor-pointer inline-flex items-center justify-center gap-1.5 rounded-xl border border-subtle bg-elevated px-3 py-2.5 text-sm font-medium text-ink-secondary hover:text-ink min-h-[44px] whitespace-nowrap"
              title={t.dashboard.startOver}
            >
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
              <span>{t.dashboard.startOver}</span>
            </button>
          </div>
        </div>
      </section>

      {/* Critical & Contextual Ecological Alert Banners */}
      {result.alerts.length > 0 && (
        <section aria-labelledby="alerts-heading" className="space-y-3">
          <h2
            id="alerts-heading"
            className="text-base sm:text-lg font-bold text-ink"
          >
            {t.dashboard.alertsTitle}
          </h2>
          <div className="space-y-3">
            {result.alerts.map((alert) => {
              const style = renderAlertStyle(alert);
              const severityText =
                alert.severity === 'critical'
                  ? t.dashboard.severityCritical
                  : alert.severity === 'warning'
                    ? t.dashboard.severityWarning
                    : t.dashboard.severityInfo;

              return (
                <div
                  key={alert.alert_id}
                  role={alert.severity === 'critical' ? 'alert' : 'note'}
                  className={`rounded-xl border p-4 sm:p-5 flex items-start gap-3.5 ${style.container}`}
                >
                  {style.icon}
                  <div className="min-w-0 flex-1">
                    <div className="text-xs font-bold uppercase tracking-wide mb-0.5 opacity-85">
                      <span className={style.labelColor}>{severityText}</span>
                    </div>
                    <h3 className="text-sm sm:text-base font-bold leading-snug">
                      {lang === 'ta' ? alert.title_ta : alert.title_en}
                    </h3>
                    <p className="mt-1 text-xs sm:text-sm leading-relaxed opacity-90">
                      {lang === 'ta'
                        ? alert.description_ta
                        : alert.description_en}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Section A: Interactive 3-Tier Cross-Section Diagram */}
      <CrossSectionDiagram
        lang={lang}
        t={t}
        result={result}
        activeLayer={activeLayer}
        onSelectLayer={handleSelectLayer}
      />

      {/* Section B: 3-Tier Species Care Cards */}
      <section aria-labelledby="layers-heading" className="space-y-6">
        <h2
          id="layers-heading"
          className="text-lg sm:text-xl font-bold text-ink"
        >
          {t.dashboard.layersTitle}
        </h2>

        <div className="space-y-6">
          {tiers.map((tier, idx) => (
            <div
              key={tier.layer}
              id={`tier-${tier.layer}`}
              className={`scroll-mt-28 space-y-3 transition-shadow rounded-2xl ${
                idx > 0 ? 'cv-section ' : ''
              }${
                activeLayer === tier.layer
                  ? 'ring-2 ring-accent/35 bg-accent-subtle/20 p-3 sm:p-4 -mx-3 sm:-mx-4'
                  : ''
              }`}
            >
              <div className="flex items-baseline justify-between gap-4 border-b border-subtle pb-2">
                <h3 className="text-base sm:text-lg font-bold text-ink">
                  0{idx + 1}. {lang === 'ta' ? tier.title_ta : tier.title_en}
                </h3>
                <span className="text-xs text-ink-muted tabular-nums">
                  {format(t.dashboard.speciesCount, {
                    count: tier.recommendations.length,
                  })}
                </span>
              </div>

              {tier.is_empty ? (
                <div className="rounded-xl border border-(--alert-warning-border) bg-(--alert-warning-bg) p-4 sm:p-5 flex items-start gap-3.5 text-(--alert-warning-text)">
                  <AlertTriangle
                    className="w-5 h-5 text-turmeric shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <div>
                    <h4 className="text-sm font-bold">
                      {t.dashboard.layerEmptyTitle}
                    </h4>
                    <p className="mt-1 text-xs sm:text-sm leading-relaxed">
                      {lang === 'ta'
                        ? tier.empty_fallback_ta
                        : tier.empty_fallback_en}
                    </p>
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 items-start">
                  {tier.recommendations.map((rec, recIdx) => (
                    <SpeciesCard
                      key={rec.plant.plant_id}
                      recommendation={rec}
                      lang={lang}
                      t={t}
                      defaultExpanded={idx === 0 && recIdx === 0}
                    />
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* Section C: Bill of Materials (BOM) Summary Table */}
      <section
        aria-labelledby="bom-heading"
        className="cv-section rounded-2xl border border-subtle bg-elevated overflow-hidden transition-colors duration-200"
      >
        <div className="p-5 sm:p-6 border-b border-subtle flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <h2
              id="bom-heading"
              className="text-lg sm:text-xl font-bold text-ink"
            >
              {t.dashboard.bomTitle}
            </h2>
            <p className="mt-1 text-xs sm:text-sm text-ink-secondary">
              {t.dashboard.bomSubtitle}
            </p>
          </div>
          <div className="text-xs font-medium text-ink-muted tabular-nums">
            {t.dashboard.totalUnitsNote}: {bomRows.length} ·{' '}
            {result.perimeter_ft.toLocaleString('en-IN')} {t.dashboard.feetUnit}
          </div>
        </div>

        {bomRows.length === 0 ? (
          <div className="p-6 text-center space-y-3">
            <h3 className="text-sm sm:text-base font-bold text-ink">
              {t.dashboard.emptyPlanTitle}
            </h3>
            <p className="text-xs sm:text-sm text-ink-secondary max-w-xl mx-auto leading-relaxed">
              {t.dashboard.emptyPlanDesc}
            </p>
            <button
              type="button"
              onClick={onEditInputs}
              className="tactile-press cursor-pointer inline-flex items-center gap-1.5 rounded-xl bg-accent px-4 py-2.5 text-sm font-semibold text-white hover:bg-accent-hover min-h-[44px]"
            >
              <Pencil className="w-4 h-4" aria-hidden="true" />
              <span>{t.dashboard.editInputs}</span>
            </button>
          </div>
        ) : (
          <div className="table-scroll-wrap">
            <table className="w-full min-w-[580px] text-left border-collapse text-sm tabular-nums">
              <thead>
                <tr className="border-b border-subtle bg-secondary text-xs font-semibold text-ink-secondary">
                  <th className="px-4 sm:px-6 py-3">{t.dashboard.colPlant}</th>
                  <th className="px-4 py-3">{t.dashboard.colLayer}</th>
                  <th className="px-4 py-3 text-right">{t.dashboard.colSpacing}</th>
                  <th className="px-4 py-3 text-right">{t.dashboard.colRows}</th>
                  <th className="px-4 py-3 text-right">{t.dashboard.colQty}</th>
                  <th className="px-4 sm:px-6 py-3">{t.dashboard.colSeason}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-subtle">
                {bomRows.map(({ layerTitle, rec }) => (
                  <tr
                    key={rec.plant.plant_id}
                    className="hover:bg-secondary/60 transition-colors"
                  >
                    <td className="px-4 sm:px-6 py-3.5">
                      <div className="font-bold text-ink">
                        {lang === 'ta'
                          ? rec.plant.tamil_name
                          : rec.plant.english_name}
                      </div>
                      <div className="font-botanical text-xs text-ink-muted">
                        {rec.plant.botanical_name}
                      </div>
                    </td>
                    <td className="px-4 py-3.5 text-xs text-ink-secondary">
                      {layerTitle}
                    </td>
                    <td className="px-4 py-3.5 text-right text-ink-secondary whitespace-nowrap">
                      {rec.bom.spacing_ft} {t.dashboard.feetUnit}
                    </td>
                    <td className="px-4 py-3.5 text-right text-ink-secondary">
                      {rec.bom.rows}
                    </td>
                    <td className="px-4 py-3.5 text-right font-bold text-accent whitespace-nowrap">
                      {rec.bom.total_units_needed.toLocaleString('en-IN')}{' '}
                      <span className="font-normal text-xs text-ink-secondary">
                        {lang === 'ta'
                          ? rec.bom.unit_label_ta
                          : rec.bom.unit_label_en}
                      </span>
                    </td>
                    <td className="px-4 sm:px-6 py-3.5 text-xs text-ink-secondary">
                      {rec.plant.planting_method.best_seasons.join(' · ')}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Section D: Seasonal Calendar & General Field Mitigations */}
      <section className="cv-section grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Seasonal Planting Calendar */}
        <div className="rounded-2xl border border-subtle bg-elevated p-5 sm:p-6">
          <div className="flex items-center gap-2">
            <Calendar className="w-5 h-5 text-accent" aria-hidden="true" />
            <h2 className="text-base sm:text-lg font-bold text-ink">
              {t.dashboard.calendarTitle}
            </h2>
          </div>

          {seasonalGroups.length === 0 ? (
            <p className="mt-3 text-sm text-ink-secondary leading-relaxed">
              {t.dashboard.emptyPlanDesc}
            </p>
          ) : (
            <div className="mt-4 divide-y divide-subtle">
              {seasonalGroups.map(([season, names]) => (
                <div key={season} className="py-3 first:pt-0 last:pb-0">
                  <div className="text-xs font-bold text-earth">{season}</div>
                  <div className="mt-1 text-sm text-ink">
                    {names.join(' · ')}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Year-1 Protection & Shade Management */}
        <div className="rounded-2xl border border-subtle bg-elevated p-5 sm:p-6 space-y-4">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-accent" aria-hidden="true" />
            <h2 className="text-base sm:text-lg font-bold text-ink">
              {t.dashboard.mitigationsTitle}
            </h2>
          </div>

          <div className="space-y-4 text-sm">
            <div>
              <h3 className="font-bold text-ink">
                {t.dashboard.yearOneTitle}
              </h3>
              <p className="mt-1 text-ink-secondary leading-relaxed">
                {lang === 'ta'
                  ? result.general_mitigations.year_one_protection_ta
                  : result.general_mitigations.year_one_protection_en}
              </p>
            </div>
            <div className="pt-3 border-t border-subtle">
              <h3 className="font-bold text-ink">
                {t.dashboard.shadeTitle}
              </h3>
              <p className="mt-1 text-ink-secondary leading-relaxed">
                {lang === 'ta'
                  ? result.general_mitigations.shade_management_ta
                  : result.general_mitigations.shade_management_en}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Raw JSON Modal for Developers & Agronomy Researchers */}
      <Modal
        isOpen={showJsonModal}
        onClose={() => setShowJsonModal(false)}
        title={t.dashboard.viewJson}
        closeLabel={t.app.close}
        maxWidthClass="max-w-2xl"
        headerActions={
          <>
            <button
              type="button"
              onClick={handleDownloadJson}
              className="tactile-press cursor-pointer inline-flex items-center gap-1.5 rounded-lg border border-strong bg-elevated px-3 py-1.5 text-xs font-semibold text-ink hover:border-accent min-h-[44px]"
            >
              <Download className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{t.dashboard.downloadJson}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                void handleCopyJson();
              }}
              className="tactile-press cursor-pointer inline-flex items-center gap-1.5 rounded-lg border border-strong bg-elevated px-3 py-1.5 text-xs font-semibold text-ink hover:border-accent min-h-[44px]"
            >
              {copiedJson ? (
                <Check className="w-3.5 h-3.5 text-accent" aria-hidden="true" />
              ) : (
                <Copy className="w-3.5 h-3.5" aria-hidden="true" />
              )}
              <span>
                {copiedJson ? t.dashboard.copied : t.dashboard.copyJson}
              </span>
            </button>
          </>
        }
      >
        <pre className="overflow-auto p-5 text-xs font-mono text-ink bg-secondary leading-relaxed">
          {showJsonModal ? getJsonPayload() : ''}
        </pre>
      </Modal>
    </main>
  );
});
