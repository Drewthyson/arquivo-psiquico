import { AP_QUESTIONS } from '../data/questions/ap';
import type { Answers, ApAspect, ApSummary } from '../types';
import { dirichletSample, mulberry32, normalSampler, permutations, round, seedFromAnswers, tallyToRanking } from './stats';
import { verdictFor } from './eneagrama';

export const AP_ASPECTS: ApAspect[] = ['V', 'L', 'E', 'F'];

/** Prior de Jeffreys (0,5) por posição: neutro e pouco informativo. */
const PRIOR = 0.5;
const DRAWS = 5000;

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
  const counts = { V: [0, 0, 0, 0], L: [0, 0, 0, 0], E: [0, 0, 0, 0], F: [0, 0, 0, 0] } as ApSummary['counts'];
  for (const q of AP_QUESTIONS) {
    const pos = answers[q.id]; // 1–4
    counts[q.aspect][pos - 1]++;
  }

  // Modelo: para cada aspecto, θ ~ Dirichlet(prior + contagens).
  // Em cada sorteio escolhemos a distribuição de posições mais verossímil (uma posição por aspecto).
  const rng = mulberry32(seedFromAnswers('ap', answers));
  const normal = normalSampler(rng);
  const tally = new Map<string, number>();
  for (let d = 0; d < DRAWS; d++) {
    const logTheta = AP_ASPECTS.map((a) =>
      dirichletSample(
        counts[a].map((c) => c + PRIOR),
        rng,
        normal,
      ).map((x) => Math.log(Math.max(x, 1e-12))),
    );
    let best = 0;
    let bestScore = -Infinity;
    for (let k = 0; k < ASSIGNMENTS.length; k++) {
      const asg = ASSIGNMENTS[k];
      const score = logTheta[0][asg[0]] + logTheta[1][asg[1]] + logTheta[2][asg[2]] + logTheta[3][asg[3]];
      if (score > bestScore) {
        bestScore = score;
        best = k;
      }
    }
    const code = apCode(ASSIGNMENTS[best]);
    tally.set(code, (tally.get(code) ?? 0) + 1);
  }
  // Garante que os 24 tipos apareçam (mesmo com probabilidade ~0).
  for (const asg of ASSIGNMENTS) {
    const code = apCode(asg);
    if (!tally.has(code)) tally.set(code, 0);
  }
  const ranking = tallyToRanking(tally, DRAWS).map((r) => ({ code: r.code, p: round(r.p, 4) }));

  const total = AP_QUESTIONS.length;
  const favorable = AP_ASPECTS.reduce((s, a) => s + counts[a][0] + counts[a][1], 0);

  return {
    ranking,
    top: ranking[0].code,
    topP: ranking[0].p,
    verdict: verdictFor(ranking[0].p),
    counts,
    desirability: round(favorable / total),
  };
}
