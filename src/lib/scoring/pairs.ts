import type { Answers, PairQuestion } from '../types';

/** Conta dos testes em pares (Eneagrama e Psicosofia). */

/** Resposta de 0 ("com certeza a frase A") a 4 ("com certeza a frase B"), a favor da frase A. O meio é "Não sei". */
export const PAIR_VALUES = [2, 1, 0, -1, -2] as const;
/** Valor guardado de "Não sei". */
export const UNSURE = 2;

/** Menor incerteza por resposta: ninguém responde sem ruído nenhum. */
const NOISE_FLOOR = 0.6;

/** Quanto a resposta favorece um alvo: positivo a favor, negativo contra, zero se o par não o envolve. */
export function pullToward<T>(q: PairQuestion<T>, value: number, target: T): number {
  if (q.a.target === target) return PAIR_VALUES[value];
  if (q.b.target === target) return 0 - PAIR_VALUES[value];
  return 0;
}

/**
 * Quanto cada alvo puxa, e a incerteza disso.
 *
 * O modelo é resposta = puxão de A − puxão de B + ruído. Como cada alvo enfrenta todos os outros o mesmo número de
 * vezes, a melhor estimativa é a soma dos pontos dele dividida por `n` (alvos × encontros por par). O ruído sai do
 * que sobra: respostas que se contradizem aumentam a incerteza.
 *
 * `priorTies` é o freio: a conta começa como se cada alvo já tivesse esse tanto de empates. Com poucos pares por alvo,
 * o primeiro lugar sai em parte por sorte, e sem isso a chance mostrada passaria do acerto.
 */
export function fitPairs<T>(
  targets: readonly T[],
  questions: readonly PairQuestion<T>[],
  answers: Answers,
  priorTies: number,
): { pull: number[]; se: number } {
  const n = (2 * questions.length) / (targets.length - 1);
  const sums = targets.map((t) => questions.reduce((s, q) => s + pullToward(q, answers[q.id], t), 0));
  const at = new Map(targets.map((t, i) => [t, sums[i] / n]));
  const misfit = questions.reduce(
    (s, q) => s + (PAIR_VALUES[answers[q.id]] - (at.get(q.a.target)! - at.get(q.b.target)!)) ** 2,
    0,
  );
  const noise = Math.max(NOISE_FLOOR, Math.sqrt(misfit / (questions.length - targets.length + 1)));
  return { pull: sums.map((s) => s / (n + priorTies)), se: noise / Math.sqrt(n + priorTies) };
}

/** Fração de respostas "Não sei", de 0 a 1. */
export function unsureShare(questions: readonly { id: string }[], answers: Answers): number {
  return questions.filter((q) => answers[q.id] === UNSURE).length / questions.length;
}
