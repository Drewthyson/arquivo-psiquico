'use client';

import * as m from 'motion/react-m';
import Link from 'next/link';
import { useMemo, useState } from 'react';
import { BASIS_ORDER, fichaHref, seloText, SYSTEMS, type CardData } from '@/lib/data/systems';
import { equivalentForSearch } from '@/lib/mbti';
import type { Basis, SystemId } from '@/lib/types';
import { Icon } from './art';
import { MotionProvider } from './MotionProvider';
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
  const equivalent = equivalentForSearch(query);

  const pick = (fn: () => void) => {
    fn();
    setLimit(PAGE);
  };

  const filtering = system !== 'todos' || basis !== 'todas' || query !== '';
  const clear = () =>
    pick(() => {
      setSystem('todos');
      setBasis('todas');
      setQuery('');
    });

  return (
    <div>
      <div className="filters">
        <div className="filter-line">
          <div className="search-box">
            <Icon name="search" />
            <input
              className="search"
              type="search"
              aria-label="Buscar no acervo"
              placeholder="Buscar: LSI, Tipo 4, ansiedade…"
              value={query}
              onChange={(e) => pick(() => setQuery(e.target.value))}
            />
          </div>
          <select
            aria-label="Filtrar por selo de evidência"
            value={basis}
            onChange={(e) => pick(() => setBasis(e.target.value as Basis | 'todas'))}
          >
            <option value="todas">Todos os selos</option>
            {BASIS_ORDER.filter((b) => countBasis(b) > 0).map((b) => (
              <option key={b} value={b}>
                {seloText(b)} ({countBasis(b)})
              </option>
            ))}
          </select>
        </div>
        <div className="chip-row" role="group" aria-label="Filtrar por sistema">
          <button
            type="button"
            className="chip"
            aria-pressed={system === 'todos'}
            onClick={() => pick(() => setSystem('todos'))}
          >
            Tudo<span className="count">{cards.length}</span>
          </button>
          {SYSTEMS.filter((s) => countBy(s.id) > 0).map((s) => (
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
        <div className="btn-row">
          <p className="muted" aria-live="polite" style={{ margin: 0 }}>
            {filtered.length > visible.length
              ? `Mostrando ${visible.length} de ${filtered.length} fichas`
              : `${filtered.length} ${filtered.length === 1 ? 'ficha' : 'fichas'}`}
          </p>
          {filtering && (
            <button type="button" className="btn btn-small btn-link" onClick={clear}>
              Limpar filtros
            </button>
          )}
        </div>
      </div>

      {equivalent && (
        <div className="notice notice-info">
          <p>
            {equivalent.mbti} é uma sigla do MBTI. Pelas funções, equivale a{' '}
            <Link href={fichaHref.socionics(equivalent.socionics)}>{equivalent.socionics} na Sociônica</Link>.
          </p>
        </div>
      )}

      {filtered.length === 0 ? (
        <div className="empty">Nada encontrado. Tente outra palavra ou limpe os filtros.</div>
      ) : (
        <MotionProvider withLayout>
          <div className="grid">
            {visible.map((c) => (
              <m.div key={c.slug} layout="position" transition={{ duration: 0.22, ease: 'easeOut' }}>
                <FichaCard card={c} />
              </m.div>
            ))}
          </div>
        </MotionProvider>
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
