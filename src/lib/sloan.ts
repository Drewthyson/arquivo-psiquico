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
