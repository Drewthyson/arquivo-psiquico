'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { BASIS_INFO } from '@/lib/data/systems';
import { getItems, MODULE_IDS, MODULES } from '@/lib/modules';
import { loadProgress, loadResults } from '@/lib/storage';
import type { ModuleId } from '@/lib/types';

interface Status {
  answered: number;
  total: number;
  completedAt: string | null;
}

export function ModuleHub() {
  const [status, setStatus] = useState<Record<ModuleId, Status> | null>(null);

  useEffect(() => {
    const results = loadResults();
    const next = {} as Record<ModuleId, Status>;
    for (const id of MODULE_IDS) {
      const prog = loadProgress(id);
      next[id] = {
        answered: prog ? Object.keys(prog.answers).length : 0,
        total: getItems(id).length,
        completedAt: results[id]?.completedAt ?? null,
      };
    }
    setStatus(next);
  }, []);

  const anyDone = status && MODULE_IDS.some((id) => status[id].completedAt);

  return (
    <>
      <div className="module-tiles">
        {MODULE_IDS.map((id) => {
          const def = MODULES[id];
          const s = status?.[id];
          const inProgress = s && s.answered > 0;
          const done = s?.completedAt;
          return (
            <div key={id} className="card module-tile">
              <div className="kicker" style={{ marginBottom: 0 }}>
                <span className="tag tag-ink">{def.short}</span>
                <span className={`tag basis-${def.basis}`}>{BASIS_INFO[def.basis].label}</span>
              </div>
              <h3 style={{ margin: 0 }}>{def.title}</h3>
              <p style={{ margin: 0 }}>{def.blurb}</p>
              <p className="status muted">
                {!s
                  ? '…'
                  : inProgress
                    ? `Em andamento · ${s.answered}/${s.total}`
                    : done
                      ? `Concluído em ${new Date(done).toLocaleDateString('pt-BR')}`
                      : `${s.total} perguntas · ~${def.minutes} min`}
              </p>
              <div className="btn-row" style={{ marginTop: 'auto' }}>
                <Link href={`/teste/${id}`} className={`btn ${done && !inProgress ? '' : 'btn-primary'}`}>
                  {inProgress ? 'Continuar' : done ? 'Refazer' : 'Começar'} →
                </Link>
                {done && (
                  <Link href={`/resultado#${id}`} className="btn btn-link">
                    Ver resultado
                  </Link>
                )}
              </div>
            </div>
          );
        })}
      </div>
      {anyDone && (
        <div className="btn-row" style={{ marginTop: 28 }}>
          <Link href="/resultado" className="btn btn-blue">
            Abrir meu dossiê →
          </Link>
        </div>
      )}
    </>
  );
}
