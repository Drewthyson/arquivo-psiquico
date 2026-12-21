import type { ReactNode } from 'react';
import { type ContestPart, officialCode } from '@/lib/contest';
import { chanceText, declaredLabel } from '@/lib/declared';
import type { EnneaSummary, ModuleResult } from '@/lib/types';

/** Chance do código oficial inteiro (no Eneagrama, instinto + tipo). */
function officialChance(r: ModuleResult): number {
  if (r.module === 'eneagrama') return (r.summary as EnneaSummary).subtype.p;
  return (r.summary as { topP: number }).topP;
}

/**
 * Mostra a revisão e a escolha da pessoa sem esconder o resultado oficial:
 * o oficial aparece sempre riscado ao lado da escolha. O motivo só aparece para a própria pessoa.
 */
export function ChoiceMark({
  result,
  revised,
  choice,
  audience,
  actions,
}: {
  result: ModuleResult;
  /** 0 = nenhuma resposta revisada. */
  revised: number;
  choice: { part: ContestPart; code: string; reason?: string } | null;
  audience: 'self' | 'public';
  actions?: ReactNode;
}) {
  if (revised <= 0 && !choice) return null;
  const mid = result.module;
  const revisedText = revised > 0 ? `${revised} ${revised === 1 ? 'resposta revisada' : 'respostas revisadas'}` : '';

  if (!choice) {
    return (
      <div className="notice">
        <p>{revisedText}</p>
      </div>
    );
  }

  const official = declaredLabel(mid, officialCode(result));
  return (
    <div className="notice">
      <p>
        <s className="rasura">{official}</s> <b className="choice-pick">{declaredLabel(mid, choice.code)}</b> ·{' '}
        {audience === 'self' ? 'escolha sua' : 'escolha da pessoa'}
      </p>
      <p className="muted">
        Oficial pelas respostas: {official} {chanceText(officialChance(result))}
        {revisedText && ` · ${revisedText}`}
      </p>
      {audience === 'self' && choice.reason && <p className="muted">&quot;{choice.reason}&quot; (só você vê)</p>}
      {audience === 'self' && actions}
    </div>
  );
}
