import { ENNEA_QUESTIONS } from '../data/questions/eneagrama';
import type {
  Answers,
  EnneaQuestion,
  EnneaSummary,
  EnneaTarget,
  EnneaType,
  EnneaTypeResult,
  Instinct,
  Verdict,
} from '../types';
import { mulberry32, normCdf, normalSampler, round, seedFromAnswers } from './stats';

export const ENNEA_TYPES: EnneaType[] = [1, 2, 3, 4, 5, 6, 7, 8, 9];
export const INSTINCTS: Instinct[] = ['sp', 'so', 'sx'];

/** Resposta de 0 ("com certeza a frase A") a 4 ("com certeza a frase B"), a favor da frase A. O meio é "Não sei". */
export const PAIR_VALUES = [2, 1, 0, -1, -2] as const;
/** Valor guardado de "Não sei". */
export const UNSURE = 2;

/** Menor incerteza por resposta: ninguém responde sem ruído nenhum. */
const NOISE_FLOOR = 0.6;
/**
 * Freio: a conta começa como se cada tipo já tivesse 4 empates. Com poucos pares por tipo, o primeiro lugar sai em
 * parte por sorte, e sem isso a chance mostrada passaria do acerto (ver o teste com pessoas simuladas).
 */
const PRIOR_TIES = 4;
const DRAWS = 6000;

const TYPE_QUESTIONS = ENNEA_QUESTIONS.filter((q) => typeof q.a.target === 'number');
const INSTINCT_QUESTIONS = ENNEA_QUESTIONS.filter((q) => typeof q.a.target === 'string');

/** Quanto a resposta favorece um alvo: positivo a favor, negativo contra, zero se o par não o envolve. */
export function pullToward(q: EnneaQuestion, value: number, target: EnneaTarget): number {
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
 */
export function fitPairs(
  targets: readonly EnneaTarget[],
  questions: readonly EnneaQuestion[],
  answers: Answers,
): { pull: number[]; se: number } {
  const n = (2 * questions.length) / (targets.length - 1);
  const sums = targets.map((t) => questions.reduce((s, q) => s + pullToward(q, answers[q.id], t), 0));
  const at = new Map(targets.map((t, i) => [t, sums[i] / n]));
  const misfit = questions.reduce(
    (s, q) => s + (PAIR_VALUES[answers[q.id]] - (at.get(q.a.target)! - at.get(q.b.target)!)) ** 2,
    0,
  );
  const noise = Math.max(NOISE_FLOOR, Math.sqrt(misfit / (questions.length - targets.length + 1)));
  return { pull: sums.map((s) => s / (n + PRIOR_TIES)), se: noise / Math.sqrt(n + PRIOR_TIES) };
}

export function verdictFor(topP: number): Verdict {
  if (topP >= 0.6) return 'claro';
  if (topP >= 0.35) return 'provavel';
  return 'inconclusivo';
}

export function scoreEnneagram(answers: Answers): EnneaSummary {
  const typeFit = fitPairs(ENNEA_TYPES, TYPE_QUESTIONS, answers);
  const instFit = fitPairs(INSTINCTS, INSTINCT_QUESTIONS, answers);

  // Monte Carlo reproduzível: sorteia cenários plausíveis e conta quem fica em 1º.
  const rng = mulberry32(seedFromAnswers('enea', answers));
  const normal = normalSampler(rng);
  const typeWins = new Array<number>(9).fill(0);
  const instWins = new Array<number>(3).fill(0);
  const stackWins = new Map<string, number>();
  for (let d = 0; d < DRAWS; d++) {
    let best = 0;
    let bestVal = -Infinity;
    for (let k = 0; k < 9; k++) {
      const v = typeFit.pull[k] + typeFit.se * normal();
      if (v > bestVal) {
        bestVal = v;
        best = k;
      }
    }
    typeWins[best]++;
    const sampled = INSTINCTS.map((i, k) => ({ i, v: instFit.pull[k] + instFit.se * normal() }));
    sampled.sort((a, b) => b.v - a.v);
    instWins[INSTINCTS.indexOf(sampled[0].i)]++;
    const key = sampled.map((s) => s.i).join('/');
    stackWins.set(key, (stackWins.get(key) ?? 0) + 1);
  }

  const types: EnneaTypeResult[] = ENNEA_TYPES.map((type, k) => ({
    type,
    pull: round(typeFit.pull[k]),
    p: round(typeWins[k] / DRAWS, 4),
  })).sort((a, b) => b.p - a.p || b.pull - a.pull);
  const top = types[0].type;
  const topP = types[0].p;

  // Asa: o vizinho que puxa mais, com a probabilidade de ser mesmo o mais alto.
  const left = (top === 1 ? 9 : top - 1) as EnneaType;
  const right = (top === 9 ? 1 : top + 1) as EnneaType;
  const gap = typeFit.pull[left - 1] - typeFit.pull[right - 1];
  const pLeft = normCdf(gap / (typeFit.se * Math.SQRT2));
  const wing = pLeft >= 0.5 ? { type: left, p: round(pLeft, 4) } : { type: right, p: round(1 - pLeft, 4) };

  const instincts = INSTINCTS.map((inst, k) => ({
    inst,
    pull: round(instFit.pull[k]),
    p: round(instWins[k] / DRAWS, 4),
  })).sort((a, b) => b.p - a.p || b.pull - a.pull);
  const stacks = [...stackWins.entries()]
    .map(([key, count]) => ({ order: key.split('/') as Instinct[], p: round(count / DRAWS, 4) }))
    .sort((a, b) => b.p - a.p);

  return {
    types,
    top,
    topP,
    verdict: verdictFor(topP),
    wing,
    instincts,
    stacks,
    subtype: { code: `${instincts[0].inst}${top}`, p: round(topP * instincts[0].p, 4) },
    unsure: round(ENNEA_QUESTIONS.filter((q) => answers[q.id] === UNSURE).length / ENNEA_QUESTIONS.length),
  };
}
