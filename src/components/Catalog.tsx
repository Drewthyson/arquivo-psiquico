'use client';

import { useMemo, useState } from 'react';
import { BASIS_INFO, SYSTEMS, type CardData } from '@/lib/data/systems';
import type { Basis, SystemId } from '@/lib/types';
import { FichaCard } from './FichaCard';

const PAGE = 24;

function normalize(s: string): string {
  return s
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
}

export function Catalog({ cards }: { cards: CardData[] }) {
  const [system, setSystem] = useState<SystemId | 'todos'>('todos');
  const [basis, setBasis] = useState<Basis | 'todas'>('todas');
  const [query, setQuery] = useState('');
  const [limit, setLimit] = useState(PAGE);

  const filtered = useMemo(() => {
    const q = normalize(query.trim());
    return cards.filter(
      (c) =>
        (system === 'todos' || c.system === system) &&
        (basis === 'todas' || c.basis === basis) &&
        (!q || normalize(`${c.code} ${c.title} ${c.tagline} ${c.summary}`).includes(q)),
    );
  }, [cards, system, basis, query]);

  const countBy = (id: SystemId) => cards.filter((c) => c.system === id).length;
  const countBasis = (b: Basis) => cards.filter((c) => c.basis === b).length;
  const visible = filtered.slice(0, limit);

  const pick = (fn: () => void) => {
    fn();
    setLimit(PAGE);
  };

  return (
    <div>
      <div className="filters">
        <div className="chip-row" role="group" aria-label="Filtrar por sistema">
          <button type="button" className="chip" aria-pressed={system === 'todos'} onClick={() => pick(() => setSystem('todos'))}>
            Tudo<span className="count">{cards.length}</span>
          </button>
          {SYSTEMS.map((s) => (
            <button
              key={s.id}
              type="button"
              className="chip"
              aria-pressed={system === s.id}
              onClick={() => pick(() => setSystem(s.id))}
            >
              {s.name}
              <span className="count">{countBy(s.id)}</span>
            </button>
          ))}
        </div>
        <div className="chip-row" role="group" aria-label="Filtrar por base teórica">
          <button type="button" className="chip" aria-pressed={basis === 'todas'} onClick={() => pick(() => setBasis('todas'))}>
            Todas as bases
          </button>
          {(Object.keys(BASIS_INFO) as Basis[]).map((b) => (
            <button key={b} type="button" className="chip" aria-pressed={basis === b} onClick={() => pick(() => setBasis(b))}>
              {BASIS_INFO[b].label}
              <span className="count">{countBasis(b)}</span>
            </button>
          ))}
        </div>
        <label className="sr-only" htmlFor="busca-acervo">
          Buscar no acervo
        </label>
        <input
          id="busca-acervo"
          className="search"
          type="search"
          placeholder="Buscar: INTJ, Tipo 4, ansiedade, Vontade…"
          value={query}
          onChange={(e) => pick(() => setQuery(e.target.value))}
        />
        <p className="muted mono" aria-live="polite" style={{ margin: 0, fontSize: '0.8rem' }}>
          Mostrando {visible.length} de {filtered.length} fichas
        </p>
      </div>

      {filtered.length === 0 ? (
        <div className="empty">Nada encontrado. Tente outra palavra ou limpe os filtros.</div>
      ) : (
        <div className="grid">
          {visible.map((c) => (
            <FichaCard key={c.slug} card={c} />
          ))}
        </div>
      )}

      {filtered.length > limit && (
        <div className="btn-row" style={{ marginTop: 24, justifyContent: 'center' }}>
          <button type="button" className="btn" onClick={() => setLimit((l) => l + PAGE)}>
            Carregar mais (+{Math.min(PAGE, filtered.length - limit)})
          </button>
          <button type="button" className="btn btn-link" onClick={() => setLimit(filtered.length)}>
            Ver todas ({filtered.length})
          </button>
        </div>
      )}
    </div>
  );
}
