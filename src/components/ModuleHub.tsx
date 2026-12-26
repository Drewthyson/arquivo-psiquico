'use client';

import Link from 'next/link';
import { completedCount } from '@/lib/home-state';
import { getItems, MODULE_IDS, MODULES } from '@/lib/modules';
import type { ModuleId } from '@/lib/types';
import { hasReviewDate, reviewOf } from '@/lib/validade';
import { Icon, ModuleBadge } from './art';
import { BasisTag } from './FichaCard';
import { useModuleStatus } from './useModuleStatus';

const SHORT_BLURB: Record<ModuleId, string> = {
  bigfive: 'Seus cinco grandes traços.',
  socionics: 'O que sai fácil e o que pesa mais.',
  eneagrama: 'Suas motivações e instintos.',
  ap: 'A ordem das suas prioridades.',
};

export function DoneCount({ done }: { done: number }) {
  return (
    <p className="done-count" style={{ margin: 0 }}>
      {done} de {MODULE_IDS.length} concluídos
      <span className="track" aria-hidden="true">
        {MODULE_IDS.map((id, i) => (
          <i key={id} data-done={i < done} />
        ))}
      </span>
    </p>
  );
}

/** Cartões dos testes. `only` mostra uma parte deles (o dossiê usa para os que faltam). */
export function ModuleHub({ title = 'Testes de personalidade', only }: { title?: string; only?: ModuleId[] }) {
  const status = useModuleStatus();
  const ids = only ?? MODULE_IDS;

  return (
    <section className="modules no-print" aria-labelledby="titulo-testes">
      <div className="section-head">
        <h2 id="titulo-testes">{title}</h2>
        <DoneCount done={completedCount(status)} />
      </div>
      <div className="module-tiles" data-few={ids.length < MODULE_IDS.length}>
        {ids.map((id) => {
          const def = MODULES[id];
          const s = status?.[id];
          const running = Boolean(s && s.answered > 0);
          const done = Boolean(s?.completedAt);
          const showResult = done && !running;
          const reviewDue = done && hasReviewDate(id) && Boolean(reviewOf(s!.completedAt!, new Date())?.due);
          return (
            <div key={id} className="module-tile" data-done={showResult}>
              <ModuleBadge id={id} />
              <h3>{def.short}</h3>
              <p>{SHORT_BLURB[id]}</p>
              <BasisTag basis={def.basis} />
              <p className="status" style={{ paddingTop: 14 }}>
                {running
                  ? `${s!.answered} de ${s!.total} respondidas`
                  : done
                    ? `Concluído em ${new Date(s!.completedAt!).toLocaleDateString('pt-BR')}${reviewDue ? ' · vale refazer' : ''}`
                    : `${getItems(id).length} perguntas · ~${def.minutes} min`}
              </p>
              <Link
                className="go"
                href={showResult ? `/resultado#${id}` : `/teste/${id}`}
                aria-label={`${showResult ? 'Ver resultado' : running ? 'Continuar' : 'Começar'}: ${def.short}`}
              >
                {showResult ? 'Ver resultado' : running ? 'Continuar' : 'Começar'}
                <Icon name={showResult ? 'check' : running ? 'time' : 'arrow'} />
              </Link>
              {showResult && (
                <Link href={`/teste/${id}`} className="redo">
                  Refazer {def.short}
                </Link>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
