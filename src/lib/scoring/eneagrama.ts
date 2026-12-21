import { ENNEA_QUESTIONS } from '../data/questions/eneagrama';
import type { Answers, EnneaSummary, EnneaType, EnneaTypeResult, Instinct, Verdict } from '../types';
import { mean, mulberry32, normCdf, normalSampler, round, sd, seedFromAnswers } from './stats';

export const ENNEA_TYPES: EnneaType[] = [1, 2, 3, 4, 5, 6, 7, 8, 9];
export const INSTINCTS: Instinct[] = ['sp', 'so', 'sx'];

const SD_FLOOR = 0.6;
const DRAWS = 6000;

function stats(xs: number[]) {
  const m = mean(xs);
  const s = sd(xs);
  const se = Math.max(s, SD_FLOOR) / Math.sqrt(xs.length);
  return { m, s, se };
}

export function verdictFor(topP: number): Verdict {
  if (topP >= 0.6) return 'claro';
  if (topP >= 0.35) return 'provavel';
  return 'inconclusivo';
}

export function scoreEnneagram(answers: Answers): EnneaSummary {
  const typeStats = ENNEA_TYPES.map((t) => {
    const xs = ENNEA_QUESTIONS.filter((q) => q.target === t).map((q) => answers[q.id]);
    return { t, ...stats(xs) };
  });
  const instStats = INSTINCTS.map((i) => {
    const xs = ENNEA_QUESTIONS.filter((q) => q.target === i).map((q) => answers[q.id]);
    return { i, ...stats(xs) };
  });

  // Monte Carlo reproduzível: sorteia médias plausíveis e conta quem fica em 1º.
  const rng = mulberry32(seedFromAnswers('enea', answers));
  const normal = normalSampler(rng);
  const typeWins = new Array<number>(9).fill(0);
  const instWins = new Array<number>(3).fill(0);
  const stackWins = new Map<string, number>();
  for (let d = 0; d < DRAWS; d++) {
    let best = 0;
    let bestVal = -Infinity;
    for (let k = 0; k < 9; k++) {
      const v = typeStats[k].m + typeStats[k].se * normal();
      if (v > bestVal) {
        bestVal = v;
        best = k;
      }
    }
    typeWins[best]++;
    const sampled = instStats.map((s) => ({ i: s.i, v: s.m + s.se * normal() }));
    sampled.sort((a, b) => b.v - a.v);
    instWins[INSTINCTS.indexOf(sampled[0].i)]++;
    const key = sampled.map((s) => s.i).join('/');
    stackWins.set(key, (stackWins.get(key) ?? 0) + 1);
  }

  const types: EnneaTypeResult[] = typeStats
    .map((s, k) => ({ type: s.t, mean: round(s.m), sd: round(s.s), p: round(typeWins[k] / DRAWS, 4) }))
    .sort((a, b) => b.p - a.p || b.mean - a.mean);
  const top = types[0].type;
  const topP = types[0].p;

  // Asa: o vizinho com média mais alta, com a probabilidade de ser mesmo o mais alto.
  const left = (top === 1 ? 9 : top - 1) as EnneaType;
  const right = (top === 9 ? 1 : top + 1) as EnneaType;
  const ls = typeStats.find((s) => s.t === left)!;
  const rs = typeStats.find((s) => s.t === right)!;
  const pLeft = normCdf((ls.m - rs.m) / Math.sqrt(ls.se ** 2 + rs.se ** 2));
  const wing = pLeft >= 0.5 ? { type: left, p: round(pLeft, 4) } : { type: right, p: round(1 - pLeft, 4) };

  const instincts = instStats
    .map((s, k) => ({ inst: s.i, mean: round(s.m), p: round(instWins[k] / DRAWS, 4) }))
    .sort((a, b) => b.p - a.p || b.mean - a.mean);
  const stacks = [...stackWins.entries()]
    .map(([key, count]) => ({ order: key.split('/') as Instinct[], p: round(count / DRAWS, 4) }))
    .sort((a, b) => b.p - a.p);

  const allValues = ENNEA_QUESTIONS.map((q) => answers[q.id]);

  return {
    types,
    top,
    topP,
    verdict: verdictFor(topP),
    wing,
    instincts,
    stacks,
    subtype: { code: `${instincts[0].inst}${top}`, p: round(topP * instincts[0].p, 4) },
    spread: round(sd(allValues)),
  };
}
