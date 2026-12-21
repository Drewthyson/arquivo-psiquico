'use client';

import Link from 'next/link';
import { useState } from 'react';
import { chanceText } from '@/lib/declared';
import {
  leiturasFor,
  neighborsOf,
  systemLabel,
  topsOf,
  type Leitura,
  type LeituraSummaries,
  type LeituraSystem,
} from '@/lib/leituras';

function Marks({ l }: { l: Leitura }) {
  return (
    <>
      {l.deducao && <span className="tag">dedução</span>}{' '}
      {l.contestada && <span className="tag">contestada</span>}
    </>
  );
}

function Fontes({ l }: { l: Leitura }) {
  if (!l.fontes.length) return null;
  return (
    <p className="mono" style={{ fontSize: '0.8rem' }}>
      Fontes:{' '}
      {l.fontes.map((f, i) => (
        <span key={i}>
          {i > 0 && ' · '}
          {f.url ? (
            <a href={f.url} target="_blank" rel="noopener noreferrer">
              {f.label}
            </a>
          ) : (
            f.label
          )}
        </span>
      ))}
    </p>
  );
}

function Neighbors({ l, summaries }: { l: Leitura; summaries: LeituraSummaries }) {
  const systems: LeituraSystem[] = [l.a.system, l.b.system];
  const items = systems.flatMap((sys) =>
    neighborsOf(sys, summaries).map((n) => `${systemLabel(sys, n.code)} (${chanceText(n.p)})`),
  );
  if (!items.length) return null;
  return (
    <p>
      Se não se reconheceu, seus vizinhos são: <b>{items.join(' · ')}</b>
    </p>
  );
}

/**
 * Leituras da comunidade sobre a combinação de tipos da pessoa. Só no dossiê.
 * Nunca entra no cálculo: recebe os resultados prontos e só lê.
 */
export function LeiturasCard({ summaries, list }: { summaries: LeituraSummaries; list?: Leitura[] }) {
  const [open, setOpen] = useState(false);
  const tops = topsOf(summaries);
  if (Object.keys(tops).length < 2) return null;
  const all = leiturasFor(tops, list);
  const tensoes = all.filter((l) => l.kind === 'tensao');

  return (
    <div className="leituras-card">
      {tensoes.map((l) => (
        <div key={l.id} className="notice notice-warn">
          <strong>Leitura da comunidade · fora da escala A–E</strong>
          <p>
            <b>Tensão: {l.titulo}</b> <Marks l={l} />
          </p>
          <p>{l.porque}</p>
          {l.contestada && <p>Contestada: {l.contestada}</p>}
          <Fontes l={l} />
          <Neighbors l={l} summaries={summaries} />
          <p>Isso não muda o seu resultado.</p>
        </div>
      ))}

      <div className="btn-row no-print" style={{ justifyContent: 'space-between' }}>
        <button type="button" className="btn btn-small" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
          Ver compatibilidade completa
        </button>
        <Link href="/leituras" className="mono" style={{ fontSize: '0.8rem' }}>
          ver todas as leituras →
        </Link>
      </div>

      {open && (
        <div className="notice notice-info">
          <strong>Tudo o que a comunidade diz sobre a sua combinação</strong>
          {all.length === 0 ? (
            <p>Ainda não há leitura curada para essa combinação.</p>
          ) : (
            all.map((l) => (
              <div key={l.id}>
                <p>
                  <b>
                    {l.kind === 'tensao' ? 'Tensão' : 'Afinidade'}: {l.titulo}
                  </b>{' '}
                  <Marks l={l} />
                </p>
                <p>{l.porque}</p>
                <Fontes l={l} />
              </div>
            ))
          )}
          <p>Nada disso muda o seu resultado.</p>
        </div>
      )}
    </div>
  );
}
