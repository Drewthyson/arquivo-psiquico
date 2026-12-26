import { BIGFIVE_QUESTIONS } from '../data/questions/bigfive';
import type { Answers, BigFiveFactor, BigFiveSummary, FactorResult, Norms } from '../types';
import { clamp, mean, normCdf, round, sd } from './stats';

export const BIGFIVE_FACTORS: BigFiveFactor[] = ['O', 'C', 'E', 'A', 'N'];

/** t de Student, 97,5%, 9 graus de liberdade (10 itens por fator). */
export const T_975_DF9 = 2.262;
/** Piso do desvio-padrão (escala 1–5) para não exagerar a precisão. */
const SD_FLOOR = 0.5;

/** Erro-padrão da média de um fator (escala 1–5). */
export function factorSe(f: { sd: number; n: number }): number {
  return Math.max(f.sd, SD_FLOOR) / Math.sqrt(f.n);
}

export function scoreBigFive(answers: Answers): BigFiveSummary {
  const factors: FactorResult[] = BIGFIVE_FACTORS.map((factor) => {
    const items = BIGFIVE_QUESTIONS.filter((q) => q.factor === factor);
    const xs = items.map((q) => (q.key === 1 ? answers[q.id] : 6 - answers[q.id]));
    const m = mean(xs);
    const s = sd(xs);
    const n = xs.length;
    const se = factorSe({ sd: s, n });
    const lo = clamp(m - T_975_DF9 * se, 1, 5);
    const hi = clamp(m + T_975_DF9 * se, 1, 5);
    const toPct = (x: number) => round((x - 1) * 25, 1);
    const side: FactorResult['side'] = lo > 3 ? 'acima' : hi < 3 ? 'abaixo' : 'meio';
    return {
      factor,
      mean: round(m),
      sd: round(s),
      n,
      ci: [round(lo), round(hi)],
      pct: toPct(m),
      ciPct: [toPct(lo), toPct(hi)],
      side,
    };
  });

  // Aquiescência: concordar (ou discordar) tanto dos itens diretos quanto dos invertidos.
  const perFactor = BIGFIVE_FACTORS.map((factor) => {
    const items = BIGFIVE_QUESTIONS.filter((q) => q.factor === factor);
    const pos = items.filter((q) => q.key === 1).map((q) => answers[q.id]);
    const neg = items.filter((q) => q.key === -1).map((q) => answers[q.id]);
    return (mean(pos) - 3 + (mean(neg) - 3)) / 2;
  });

  return { factors, acquiescence: round(mean(perFactor)) };
}

/** Percentil aproximado em relação às normas da comunidade (se houver amostra suficiente). */
export function communityPercentile(
  factor: BigFiveFactor,
  m: number,
  norms: Norms | null,
  minN = 100,
): number | null {
  if (!norms || norms.n < minN) return null;
  const f = norms.factors[factor];
  if (!f || !(f.sd > 0)) return null;
  return round(normCdf((m - f.mean) / f.sd) * 100, 0);
}
