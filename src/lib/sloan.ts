import { normCdf } from './scoring/stats';
import type { BigFiveFactor, BigFiveSummary } from './types';

/**
 * Notação SLOAN (teste Global 5, da SimilarMinds): cada traço do Big Five vira uma letra.
 * Só tradução para quem conhece a notação; o resultado daqui continua sendo as cinco escalas.
 * Ordem: [traço, letra do lado alto, letra do lado baixo].
 */
const SLOAN: [BigFiveFactor, string, string][] = [
  ['E', 'S', 'R'], // Social / Reserved
  ['N', 'L', 'C'], // Limbic / Calm
  ['C', 'O', 'U'], // Organized / Unstructured
  ['A', 'A', 'E'], // Accommodating / Egocentric
  ['O', 'I', 'N'], // Inquisitive / Non-curious
];

/** Código SLOAN equivalente; "x" quando a faixa provável do traço cruza o meio da escala. */
export function sloanCode(s: BigFiveSummary): string {
  return SLOAN.map(([factor, high, low]) => {
    const side = s.factors.find((f) => f.factor === factor)?.side;
    return side === 'acima' ? high : side === 'abaixo' ? low : 'x';
  }).join('');
}

/**
 * Códigos possíveis quando há "x", com a chance aproximada de cada um.
 * Para cada traço indefinido, a chance do lado alto vem da média e da faixa de 95%
 * (aproximação normal em torno do meio da escala, 3). Traços definidos ficam fixos.
 */
export function sloanOptions(s: BigFiveSummary): { code: string; p: number }[] {
  let options = [{ code: '', p: 1 }];
  for (const [factor, high, low] of SLOAN) {
    const f = s.factors.find((x) => x.factor === factor);
    if (f?.side === 'acima' || f?.side === 'abaixo') {
      const letter = f.side === 'acima' ? high : low;
      options = options.map((o) => ({ code: o.code + letter, p: o.p }));
      continue;
    }
    const se = f ? (f.ci[1] - f.ci[0]) / (2 * 1.96) : 0;
    const pHigh = f && se > 0 ? normCdf((f.mean - 3) / se) : 0.5;
    options = options.flatMap((o) => [
      { code: o.code + high, p: o.p * pHigh },
      { code: o.code + low, p: o.p * (1 - pHigh) },
    ]);
  }
  return options.sort((a, b) => b.p - a.p || a.code.localeCompare(b.code));
}
