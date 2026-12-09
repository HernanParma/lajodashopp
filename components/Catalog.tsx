'use client';

import { useMemo, useState } from 'react';
import { CostumeCard } from '@/components/CostumeCard';
import type { Costume } from '@/lib/types';

export function Catalog({ costumes, heading = true }: { costumes: Costume[]; heading?: boolean }) {
  const [category, setCategory] = useState('Todas');
  const [query, setQuery] = useState('');
  const categories = useMemo(
    () => ['Todas', ...Array.from(new Set(costumes.map((costume) => costume.category)))],
    [costumes],
  );

  const filtered = costumes.filter((costume) => {
    const matchesCategory = category === 'Todas' || costume.category === category;
    const q = query.trim().toLowerCase();
    const text = `${costume.name} ${costume.category} ${costume.description}`.toLowerCase();
    return matchesCategory && (!q || text.includes(q));
  });

  return (
    <section id="catalogo" className={heading ? 'catalog-wrap mx-auto max-w-6xl px-5 py-16' : 'catalog-wrap mx-auto max-w-6xl px-5 pb-16 pt-8'}>
      <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
        <div>
          {heading && <h2 className="text-4xl md:text-5xl">Disfraces</h2>}
          <p className="mt-2 text-sm text-mist">
            {filtered.length} {filtered.length === 1 ? 'modelo' : 'modelos'}
          </p>
        </div>
        <label className="block w-full md:max-w-xs">
          <span className="sr-only">Buscar disfraz</span>
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Buscar"
            className="field"
          />
        </label>
      </div>
      <div className="mt-6 flex gap-2 overflow-x-auto pb-1" role="tablist" aria-label="Categorías">
        {categories.map((item) => {
          const active = item === category;
          return (
            <button
              key={item}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setCategory(item)}
              className={`filter-chip shrink-0 rounded-full px-3.5 py-1.5 text-sm transition ${
                active ? 'is-active bg-cream text-ink' : 'border border-white/10 text-mist hover:text-cream'
              }`}
            >
              {item}
            </button>
          );
        })}
      </div>
      {filtered.length === 0 ? (
        <p className="mt-12 text-mist">No hay disfraces con ese criterio.</p>
      ) : (
        <div className="catalog-grid mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((costume) => (
            <CostumeCard key={costume.id} costume={costume} />
          ))}
        </div>
      )}
    </section>
  );
}
