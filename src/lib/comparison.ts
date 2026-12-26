// O que mudou entre dois resultados do mesmo teste. Tudo aqui é cálculo puro.

import { CONTEST_PARTS, isContestModule, partValue } from './contest';
import { factorSe, T_975_DF9 } from './scoring/bigfive';
import type { Answers, BigFiveFactor, BigFiveSummary, ContestPart, StoredResult } from './types';

export interface TraitChange {
  factor: BigFiveFactor;
  /** Notas de 0 a 100. */
  before: number;
  after: number;
  /** A diferença passa da margem dos dois testes somada. */
  beyond: boolean;
}

/**
 * Compara os cinco traços. Só chama de mudança o que passa da margem de erro dos dois testes somada, para não tomar
 * por mudança a oscilação normal das respostas. O preço é deixar passar mudanças pequenas.
 */
export function traitChanges(before: BigFiveSummary, after: BigFiveSummary): TraitChange[] {
  return after.factors.flatMap((b) => {
    const a = before.factors.find((f) => f.factor === b.factor);
    if (!a) return [];
    const margin = T_975_DF9 * Math.hypot(factorSe(a), factorSe(b));
    return [{ factor: b.factor, before: a.pct, after: b.pct, beyond: Math.abs(b.mean - a.mean) > margin }];
  });
}

export interface TypeChange {
  part: ContestPart;
  before: { label: string; p: number };
  after: { label: string; p: number };
  same: boolean;
}

/** Resultado oficial de cada parte, antes e depois. Vazio no Big Five, que não tem tipo. */
export function typeChanges(before: StoredResult, after: StoredResult): TypeChange[] {
  if (!isContestModule(after.module) || before.module !== after.module) return [];
  return CONTEST_PARTS[after.module].map((part) => {
    const [x, y] = [partValue(before, part), partValue(after, part)];
    return { part, before: x, after: y, same: x.label === y.label };
  });
}

/** Quantas respostas ficaram diferentes. */
export function answersChanged(before: Answers, after: Answers): number {
  return Object.keys(after).filter((id) => before[id] !== after[id]).length;
}
