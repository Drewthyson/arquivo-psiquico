import { AP_QUESTIONS } from '../data/questions/ap';
import type { Answers, ApAspect, ApPosition, ApSummary } from '../types';
import { verdictFor } from './eneagrama';
import { fitPairs, pullToward, unsureShare } from './pairs';
import { mulberry32, normalSampler, permutations, round, seedFromAnswers, tallyToRanking } from './stats';

export const AP_ASPECTS: ApAspect[] = ['V', 'L', 'E', 'F'];

export const AP_POSITIONS: ApPosition[] = [1, 2, 3, 4];

/** Freio da conta (ver `fitPairs`), acertado com pessoas simuladas nos testes. */
const PRIOR_TIES = 6;
const DRAWS = 6000;

const BY_POSITION = AP_POSITIONS.map((pos) => AP_QUESTIONS.filter((q) => q.pos === pos));

/** As 24 maneiras de distribuir as posições 1–4 entre V, L, E, F. */
const ASSIGNMENTS: number[][] = permutations([0, 1, 2, 3]); // ASSIGNMENTS[k][aspectIndex] = posição (0–3)

/** Código do tipo: aspectos ordenados da 1ª à 4ª posição (ex.: VLFE). */
export function apCode(assignment: number[]): string {
  const byPosition: string[] = [];
  assignment.forEach((pos, aspectIndex) => {
    byPosition[pos] = AP_ASPECTS[aspectIndex];
  });
  return byPosition.join('');
}

/** Posição (1–4) de cada aspecto num código como "VLFE". */
export function positionsOf(code: string): Record<ApAspect, number> {
  const out = {} as Record<ApAspect, number>;
  code.split('').forEach((a, i) => {
    out[a as ApAspect] = i + 1;
  });
  return out;
}

export function scoreAp(answers: Answers): ApSummary {
  // Em cada posição, quanto cada área puxa quando comparada com as outras na mesma atitude.
  const fits = BY_POSITION.map((qs) => fitPairs(AP_ASPECTS, qs, answers, PRIOR_TIES));

  // Monte Carlo reproduzível: em cada cenário plausível, a melhor ordem entre as 24 (cada área numa posição só).
  const rng = mulberry32(seedFromAnswers('ap', answers));
  const normal = normalSampler(rng);
  const wins = new Array<number>(ASSIGNMENTS.length).fill(0);
  for (let d = 0; d < DRAWS; d++) {
    const drawn = fits.map((f) => f.pull.map((x) => x + f.se * normal())); // drawn[posição][área]
    let best = 0;
    let bestScore = -Infinity;
    for (let k = 0; k < ASSIGNMENTS.length; k++) {
      const asg = ASSIGNMENTS[k];
      const score = drawn[asg[0]][0] + drawn[asg[1]][1] + drawn[asg[2]][2] + drawn[asg[3]][3];
      if (score > bestScore) {
        bestScore = score;
        best = k;
      }
    }
    wins[best]++;
  }
  // Os 24 tipos aparecem sempre, mesmo com chance perto de zero.
  const tally = new Map(ASSIGNMENTS.map((asg, k) => [apCode(asg), wins[k]]));
  const ranking = tallyToRanking(tally, DRAWS).map((r) => ({ code: r.code, p: round(r.p, 4) }));

  const won = (a: ApAspect) =>
    BY_POSITION.map((qs) => qs.filter((q) => pullToward(q, answers[q.id], a) > 0).length) as [number, number, number, number];

  return {
    ranking,
    top: ranking[0].code,
    topP: ranking[0].p,
    verdict: verdictFor(ranking[0].p),
    counts: { V: won('V'), L: won('L'), E: won('E'), F: won('F') },
    unsure: round(unsureShare(AP_QUESTIONS, answers)),
  };
}
