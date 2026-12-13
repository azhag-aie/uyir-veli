'use client';

import { useRouter } from 'next/navigation';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { BookOpen, Compass, Hash, Search, Sprout } from 'lucide-react';
import { CANONICAL_RULES, useAppState } from '../../context/AppStateContext.tsx';
import { loadPlants } from '../../data/plantsLoader.ts';
import { useI18n } from '../../i18n/I18nContext.tsx';
import type { SearchDocumentItem } from '../../lib/chapters.ts';
import type { PlantSpecies, ThinaiId } from '../../types/index.ts';
import { Modal } from './Modal.tsx';

interface SearchPaletteProps {
  isOpen: boolean;
  onClose: () => void;
  bookItems: SearchDocumentItem[];
}

const THINAI_IDS: ThinaiId[] = ['Kurinji', 'Mullai', 'Marutham', 'Neithal', 'Paalai'];

export const SearchPalette: React.FC<SearchPaletteProps> = ({
  isOpen,
  onClose,
  bookItems,
}) => {
  const router = useRouter();
  const { lang, t } = useI18n();
  const { selectThinai } = useAppState();
  const [query, setQuery] = useState('');
  const [plants, setPlants] = useState<PlantSpecies[] | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    setQuery('');
    const id = window.setTimeout(() => inputRef.current?.focus(), 20);
    if (!plants) {
      void loadPlants().then(setPlants);
    }
    return () => window.clearTimeout(id);
  }, [isOpen, plants]);

  const allItems = useMemo(() => {
    const items: Array<SearchDocumentItem & { thinaiAction?: ThinaiId }> = [...bookItems];

    for (const id of THINAI_IDS) {
      const meta = CANONICAL_RULES.thinais[id];
      items.push({
        id: `thinai-${id}`,
        kind: 'thinai',
        titleTa: meta.tamil_name,
        titleEn: meta.english_name,
        subtitle: lang === 'ta' ? meta.subtitle_ta : meta.subtitle_en,
        href: '/wizard/',
        keywords: `${id} ${meta.tamil_name} ${meta.english_name} ${meta.subtitle_ta} ${meta.subtitle_en}`,
        thinaiAction: id,
      });
    }

    if (plants) {
      for (const p of plants) {
        items.push({
          id: `plant-${p.plant_id}`,
          kind: 'species',
          titleTa: `${p.tamil_name} (${p.botanical_name})`,
          titleEn: `${p.english_name} (${p.botanical_name})`,
          subtitle: `${p.family} · ${p.fence_layer.replace('_', ' ')}`,
          href: `/wizard/`,
          keywords: `${p.plant_id} ${p.tamil_name} ${p.english_name} ${p.botanical_name} ${p.family} ${p.thinai_suitability.join(' ')}`,
          thinaiAction: p.thinai_suitability[0],
        });
      }
    }

    return items;
  }, [bookItems, plants, lang]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) {
      return allItems.filter((item) => item.kind === 'chapter' || item.kind === 'thinai').slice(0, 10);
    }
    return allItems
      .filter(
        (item) =>
          item.keywords.toLowerCase().includes(q) ||
          item.titleTa.toLowerCase().includes(q) ||
          item.titleEn.toLowerCase().includes(q)
      )
      .slice(0, 12);
  }, [allItems, query]);

  const handleSelect = (item: SearchDocumentItem & { thinaiAction?: ThinaiId }) => {
    onClose();
    if (item.thinaiAction) {
      selectThinai(item.thinaiAction);
      return;
    }
    router.push(item.href);
  };

  const renderIcon = (kind: SearchDocumentItem['kind']) => {
    switch (kind) {
      case 'chapter':
        return <BookOpen className="w-4 h-4 text-accent shrink-0" aria-hidden="true" />;
      case 'heading':
        return <Hash className="w-4 h-4 text-ink-muted shrink-0" aria-hidden="true" />;
      case 'species':
        return <Sprout className="w-4 h-4 text-accent shrink-0" aria-hidden="true" />;
      case 'thinai':
        return <Compass className="w-4 h-4 text-earth shrink-0" aria-hidden="true" />;
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={t.nav.searchTitle}
      closeLabel={t.app.close}
      maxWidthClass="max-w-xl"
    >
      <div className="p-4 border-b border-subtle bg-secondary/40">
        <div className="relative flex items-center">
          <Search className="w-4 h-4 text-ink-muted absolute left-3.5 pointer-events-none" aria-hidden="true" />
          <input
            ref={inputRef}
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t.nav.searchPlaceholder}
            aria-label={t.nav.searchPlaceholder}
            className="w-full min-h-[44px] rounded-xl border border-strong bg-elevated pl-10 pr-4 py-2 text-sm text-ink placeholder:text-ink-muted focus:border-accent focus:outline-none"
          />
        </div>
        <p className="mt-2 text-xs text-ink-muted">{t.nav.searchHint}</p>
      </div>

      <div className="max-h-[55dvh] overflow-y-auto p-2 space-y-1">
        {results.length === 0 ? (
          <p className="px-4 py-8 text-center text-sm text-ink-muted">
            {t.nav.searchEmpty}
          </p>
        ) : (
          results.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => handleSelect(item)}
              className="tactile-press cursor-pointer flex w-full min-h-[48px] items-center gap-3 rounded-xl px-3 py-2.5 text-left hover:bg-secondary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              {renderIcon(item.kind)}
              <div className="min-w-0 flex-1">
                <div className="text-sm font-semibold text-ink truncate">
                  {lang === 'ta' ? item.titleTa : item.titleEn}
                </div>
                <div className="text-xs text-ink-muted truncate">
                  {item.subtitle}
                </div>
              </div>
            </button>
          ))
        )}
      </div>
    </Modal>
  );
};
