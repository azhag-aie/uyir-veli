'use client';

import dynamic from 'next/dynamic';
import React, { useState } from 'react';
import { AlertTriangle, Maximize2 } from 'lucide-react';
import type { Dictionary } from '../../i18n/index.ts';
import type {
  FenceLayer,
  Language,
  RecommendationResult,
} from '../../types/index.ts';

const DiagramLightbox = dynamic(
  () => import('./DiagramLightbox.tsx').then((m) => m.DiagramLightbox),
  { ssr: false }
);

interface CrossSectionDiagramProps {
  lang: Language;
  t: Dictionary;
  result: RecommendationResult;
  activeLayer: FenceLayer | null;
  onSelectLayer: (layer: FenceLayer) => void;
}

export const CrossSectionDiagram: React.FC<CrossSectionDiagramProps> = React.memo(({
  lang,
  t,
  result,
  activeLayer,
  onSelectLayer,
}) => {
  const [expanded, setExpanded] = useState(false);

  const tiers = [
    {
      key: 'Outer_Layer' as FenceLayer,
      tier: result.tiers.outer,
      heightLabel: t.diagram.outerHeight,
      borderActive: 'border-earth ring-1 ring-earth',
      num: '01',
    },
    {
      key: 'Core_Layer' as FenceLayer,
      tier: result.tiers.core,
      heightLabel: t.diagram.coreHeight,
      borderActive: 'border-accent ring-1 ring-accent',
      num: '02',
    },
    {
      key: 'Inner_Layer' as FenceLayer,
      tier: result.tiers.inner,
      heightLabel: t.diagram.innerHeight,
      borderActive: 'border-turmeric ring-1 ring-turmeric',
      num: '03',
    },
  ];

  const handleSvgKeyDown = (
    event: React.KeyboardEvent<SVGGElement>,
    layer: FenceLayer
  ) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      onSelectLayer(layer);
    }
  };

  const renderSvg = (minWidthClass: string) => (
    <svg
      viewBox="0 0 860 234"
      role="img"
      aria-label={t.dashboard.diagramTitle}
      className={`w-full ${minWidthClass} h-auto`}
    >
      <title>{t.dashboard.diagramTitle}</title>
      <desc>{t.dashboard.diagramSubtitle}</desc>
      {/* Sky & Ground Baseline */}
      <line
        x1="16"
        y1="176"
        x2="844"
        y2="176"
        stroke="var(--diagram-muted)"
        strokeWidth="2"
      />
      <rect
        x="16"
        y="177"
        width="828"
        height="44"
        fill="var(--diagram-ground)"
      />

      {/* Direction Arrow at top */}
      <line
        x1="28"
        y1="22"
        x2="824"
        y2="22"
        stroke="var(--border-strong)"
        strokeWidth="1.5"
        strokeDasharray="4 4"
      />
      <text x="28" y="16" fontSize="11" fill="var(--diagram-muted)" fontWeight="600">
        {t.dashboard.outsideLabel}
      </text>
      <text
        x="832"
        y="16"
        fontSize="11"
        fill="var(--accent-primary)"
        fontWeight="700"
        textAnchor="end"
      >
        {t.dashboard.cropFieldLabel}
      </text>

      {/* Zone 1: Outer Defense Layer */}
      <g
        role="button"
        tabIndex={0}
        aria-label={lang === 'ta' ? result.tiers.outer.title_ta : result.tiers.outer.title_en}
        onClick={() => onSelectLayer('Outer_Layer')}
        onKeyDown={(e) => handleSvgKeyDown(e, 'Outer_Layer')}
        className="cursor-pointer focus:outline-none"
      >
        <rect
          x="44"
          y="34"
          width="196"
          height="142"
          rx="8"
          fill="var(--earth-primary)"
          fillOpacity={activeLayer === 'Outer_Layer' ? '0.16' : '0.07'}
          stroke="var(--earth-primary)"
          strokeOpacity="0.45"
          strokeDasharray="3 3"
        />
        <path
          d="M92 176L76 130L96 154L104 114L114 152L134 126L118 176Z"
          fill="var(--earth-primary)"
          fillOpacity="0.28"
          stroke="var(--earth-primary)"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <path
          d="M150 176C145 148 156 122 178 122C200 122 212 148 206 176Z"
          fill="var(--accent-primary)"
          fillOpacity="0.22"
          stroke="var(--accent-primary)"
          strokeWidth="2"
        />
        <path
          d="M164 138L158 130M182 128L184 118M198 140L206 134"
          stroke="var(--earth-primary)"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <text
          x="142"
          y="54"
          fontSize="12"
          fontWeight="700"
          fill="var(--earth-primary)"
          textAnchor="middle"
        >
          1. {t.diagram.outerShort}
        </text>
        <text
          x="142"
          y="204"
          fontSize="11"
          fill="var(--diagram-ink)"
          fontWeight="500"
          textAnchor="middle"
        >
          {result.tiers.outer.recommendations[0]
            ? lang === 'ta'
              ? result.tiers.outer.recommendations[0].plant.tamil_name
              : result.tiers.outer.recommendations[0].plant.english_name.split('/')[0].trim()
            : t.diagram.raisedBund}
        </text>
      </g>

      {/* Zone 2: Core Structural Layer */}
      <g
        role="button"
        tabIndex={0}
        aria-label={lang === 'ta' ? result.tiers.core.title_ta : result.tiers.core.title_en}
        onClick={() => onSelectLayer('Core_Layer')}
        onKeyDown={(e) => handleSvgKeyDown(e, 'Core_Layer')}
        className="cursor-pointer focus:outline-none"
      >
        <rect
          x="258"
          y="34"
          width="210"
          height="142"
          rx="8"
          fill="var(--accent-primary)"
          fillOpacity={activeLayer === 'Core_Layer' ? '0.16' : '0.07'}
          stroke="var(--accent-primary)"
          strokeOpacity="0.45"
          strokeDasharray="3 3"
        />
        <path
          d="M362 176V96M362 128L334 106M362 120L392 100"
          stroke="var(--diagram-muted)"
          strokeWidth="5"
          strokeLinecap="round"
        />
        <ellipse
          cx="362"
          cy="86"
          rx="58"
          ry="34"
          fill="var(--accent-primary)"
          fillOpacity="0.22"
          stroke="var(--accent-primary)"
          strokeWidth="2"
        />
        <circle
          cx="326"
          cy="94"
          r="22"
          fill="var(--accent-primary)"
          fillOpacity="0.16"
          stroke="var(--accent-primary)"
          strokeWidth="1.5"
        />
        <circle
          cx="398"
          cy="94"
          r="22"
          fill="var(--accent-primary)"
          fillOpacity="0.16"
          stroke="var(--accent-primary)"
          strokeWidth="1.5"
        />
        <text
          x="363"
          y="50"
          fontSize="12"
          fontWeight="700"
          fill="var(--accent-primary)"
          textAnchor="middle"
        >
          2. {t.diagram.coreShort}
        </text>
        <text
          x="363"
          y="204"
          fontSize="11"
          fill="var(--diagram-ink)"
          fontWeight="500"
          textAnchor="middle"
        >
          {result.tiers.core.recommendations[0]
            ? lang === 'ta'
              ? result.tiers.core.recommendations[0].plant.tamil_name
              : result.tiers.core.recommendations[0].plant.english_name.split('/')[0].trim()
            : t.diagram.bundPrep}
        </text>
      </g>

      {/* Zone 3: Inner Functional Layer */}
      <g
        role="button"
        tabIndex={0}
        aria-label={lang === 'ta' ? result.tiers.inner.title_ta : result.tiers.inner.title_en}
        onClick={() => onSelectLayer('Inner_Layer')}
        onKeyDown={(e) => handleSvgKeyDown(e, 'Inner_Layer')}
        className="cursor-pointer focus:outline-none"
      >
        <rect
          x="486"
          y="34"
          width="166"
          height="142"
          rx="8"
          fill="var(--turmeric-primary)"
          fillOpacity={activeLayer === 'Inner_Layer' ? '0.16' : '0.07'}
          stroke="var(--turmeric-primary)"
          strokeOpacity="0.45"
          strokeDasharray="3 3"
        />
        <path
          d="M520 176C516 150 528 134 546 134C564 134 576 150 572 176Z"
          fill="var(--accent-primary)"
          fillOpacity="0.22"
          stroke="var(--accent-primary)"
          strokeWidth="2"
        />
        <path
          d="M584 176C580 154 590 140 606 140C622 140 632 154 628 176Z"
          fill="var(--turmeric-primary)"
          fillOpacity="0.22"
          stroke="var(--turmeric-primary)"
          strokeWidth="2"
        />
        <circle cx="542" cy="144" r="3" fill="var(--turmeric-primary)" />
        <circle cx="556" cy="150" r="3" fill="var(--turmeric-primary)" />
        <circle cx="606" cy="150" r="3" fill="var(--accent-primary)" />
        <text
          x="569"
          y="54"
          fontSize="12"
          fontWeight="700"
          fill="var(--turmeric-strong)"
          textAnchor="middle"
        >
          3. {t.diagram.innerShort}
        </text>
        <text
          x="569"
          y="204"
          fontSize="11"
          fill="var(--diagram-ink)"
          fontWeight="500"
          textAnchor="middle"
        >
          {result.tiers.inner.recommendations[0]
            ? lang === 'ta'
              ? result.tiers.inner.recommendations[0].plant.tamil_name
              : result.tiers.inner.recommendations[0].plant.english_name.split('/')[0].trim()
            : t.diagram.raisedBund}
        </text>
      </g>

      {/* Buffer Trench & Main Crop Field */}
      <g>
        <path
          d="M670 176L677 188H695L702 176"
          fill="var(--border-subtle)"
          stroke="var(--diagram-muted)"
          strokeWidth="1.75"
        />
        <text
          x="686"
          y="164"
          fontSize="10"
          fill="var(--diagram-muted)"
          textAnchor="middle"
        >
          {t.diagram.trench}
        </text>

        {[736, 764, 792, 820].map((cx) => (
          <g key={cx}>
            <path
              d={`M${cx} 176V138M${cx} 154L${cx - 8} 144M${cx} 150L${cx + 8} 140`}
              stroke="var(--accent-primary)"
              strokeWidth="2"
              strokeLinecap="round"
            />
          </g>
        ))}
        <text
          x="778"
          y="122"
          fontSize="11"
          fontWeight="600"
          fill="var(--accent-primary)"
          textAnchor="middle"
        >
          {t.diagram.mainCrop}
        </text>
        <text
          x="756"
          y="208"
          fontSize="10.5"
          fill="var(--diagram-ink)"
          textAnchor="middle"
        >
          {t.dashboard.bufferLabel}
        </text>
      </g>
    </svg>
  );

  return (
    <section
      aria-labelledby="cross-section-heading"
      className="rounded-2xl border border-subtle bg-elevated p-4 sm:p-6 transition-colors duration-150"
    >
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <h2
            id="cross-section-heading"
            className="text-lg sm:text-xl font-bold text-ink"
          >
            {t.dashboard.diagramTitle}
          </h2>
          <p className="mt-1 text-xs sm:text-sm text-ink-secondary">
            {t.dashboard.diagramSubtitle}
          </p>
        </div>
        <div className="flex items-center justify-between sm:justify-end gap-3">
          <span className="text-xs text-ink-muted whitespace-nowrap">
            {t.dashboard.outsideLabel} → {t.dashboard.cropFieldLabel}
          </span>
          <button
            type="button"
            onClick={() => setExpanded(true)}
            aria-label={`${t.book.expandDiagram}: ${t.dashboard.diagramTitle}`}
            className="tactile-press cursor-pointer inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-subtle bg-secondary px-3 py-2 text-xs font-semibold text-ink hover:border-accent hover:text-accent shrink-0"
          >
            <Maximize2 className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{t.book.expandDiagram}</span>
          </button>
        </div>
      </div>

      <p className="mt-3 sm:hidden text-xs font-medium text-earth">
        {t.dashboard.scrollDiagramHint}
      </p>

      {/* Architectural SVG Elevation Transect */}
      <div className="table-scroll-wrap mt-2 sm:mt-5 rounded-xl border border-subtle bg-(--diagram-surface) p-3 sm:p-4">
        {renderSvg('min-w-[600px]')}
      </div>

      {expanded && (
        <DiagramLightbox
          isOpen={expanded}
          onClose={() => setExpanded(false)}
          title={t.dashboard.diagramTitle}
        >
          {renderSvg('min-w-[760px]')}
        </DiagramLightbox>
      )}

      {/* Interactive 3-Tier Summary Selector Buttons */}
      <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-3.5">
        {tiers.map(({ key, tier, heightLabel, borderActive, num }) => {
          const isActive = activeLayer === key;
          return (
            <button
              key={key}
              type="button"
              onClick={() => onSelectLayer(key)}
              className={`tactile-press cursor-pointer text-left rounded-xl border p-4 min-h-[104px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
                isActive
                  ? borderActive + ' bg-secondary'
                  : 'border-subtle bg-elevated hover:border-strong'
              }`}
            >
              <div className="flex items-center justify-between gap-2 text-xs text-ink-muted">
                <span className="font-mono font-semibold">{num}</span>
                <span>{heightLabel}</span>
              </div>
              <div className="mt-1.5 text-sm font-bold text-ink">
                {lang === 'ta' ? tier.title_ta : tier.title_en}
              </div>
              <div className="mt-2 text-xs text-ink-secondary">
                {tier.is_empty ? (
                  <span className="inline-flex items-center gap-1 text-turmeric font-medium">
                    <AlertTriangle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    {t.diagram.bundPrepAdvised}
                  </span>
                ) : (
                  tier.recommendations
                    .map((r) =>
                      lang === 'ta' ? r.plant.tamil_name : r.plant.english_name.split('/')[0].trim()
                    )
                    .join(' · ')
                )}
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
});
