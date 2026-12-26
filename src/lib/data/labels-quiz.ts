import type { SocioHalf } from '../types';

/** Rótulos das 4 opções de uma escolha entre duas frases (valores 0 a 3), usados no teste e na revisão. */
export const BIPOLAR_LABELS: [string, string][] = [
  ['Com certeza', 'A'],
  ['Mais para', 'A'],
  ['Mais para', 'B'],
  ['Com certeza', 'B'],
];

/** Rótulos das 5 opções de um par com "Não sei" no meio (valores 0 a 4). */
export const PAIR_LABELS: [string, string][] = [
  ['Com certeza', 'A'],
  ['Mais para', 'A'],
  ['Não sei', ''],
  ['Mais para', 'B'],
  ['Com certeza', 'B'],
];

/** O que cada metade do teste de Sociônica pergunta. */
export const HALF_GUIDE: Record<SocioHalf, { title: string; text: string }> = {
  forca: { title: 'Sai mais fácil', text: 'o que você faz com menos esforço, mesmo sem dar muita importância.' },
  valor: { title: 'Pesa mais', text: 'o que faz mais falta para você, mesmo que não seja o seu forte.' },
};
