import { ENNEA_QUESTIONS } from '../data/questions/eneagrama';
import type {
  Answers,
  EnneaSummary,
  EnneaTarget,
  EnneaType,
  EnneaTypeResult,
  Instinct,
  Verdict,
} from '../types';
import { fitPairs, unsureShare } from './pairs';
import { mulberry32, normCdf, normalSampler, round, seedFromAnswers } from './stats';

export const ENNEA_TYPES: EnneaType[] = [1, 2, 3, 4, 5, 6, 7, 8, 9];
export const INSTINCTS: Instinct[] = ['sp', 'so', 'sx'];

/** Freio da conta (ver `fitPairs`), acertado com pessoas simuladas nos testes. */
const PRIOR_TIES = 4;
const DRAWS = 6000;

const TYPE_QUESTIONS = ENNEA_QUESTIONS.filter((q) => typeof q.a.target === 'number');
const INSTINCT_QUESTIONS = ENNEA_QUESTIONS.filter((q) => typeof q.a.target === 'string');

export function verdictFor(topP: number): Verdict {
  if (topP >= 0.6) return 'claro';
  if (topP >= 0.35) return 'provavel';
  return 'inconclusivo';
}

export function scoreEnneagram(answers: Answers): EnneaSummary {
  const typeFit = fitPairs<EnneaTarget>(ENNEA_TYPES, TYPE_QUESTIONS, answers, PRIOR_TIES);
  const instFit = fitPairs<EnneaTarget>(INSTINCTS, INSTINCT_QUESTIONS, answers, PRIOR_TIES);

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
    unsure: round(unsureShare(ENNEA_QUESTIONS, answers)),
  };
}
