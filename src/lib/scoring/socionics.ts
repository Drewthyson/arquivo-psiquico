import { SOCIO_QUESTIONS } from '../data/questions/socionics';
import { modelA, POSITIONS, SOCIO_CODES, SOCIO_ELEMENTS } from '../socionics';
import type { Answers, SocioCalibration, SocioElement, SocioHalf, SocionicsSummary, Verdict } from '../types';
import { mean, mulberry32, round, seedFromAnswers } from './stats';

/** Resposta de 0 ("com certeza a frase A") a 3 ("com certeza a frase B"), a favor da frase A. */
export const SOCIO_VALUES = [1.5, 0.5, -0.5, -1.5] as const;

/** Variância do ruído de cada resposta. */
const NOISE = 0.75;
/** Variância do quanto a pessoa foge do seu tipo em cada elemento (as 6 respostas dele andam juntas). */
const DRIFT = 0.12;
/** Intensidades possíveis das preferências; ninguém sabe a da pessoa, então o cálculo faz a média. */
const INTENSITIES = [0.1, 0.2, 0.3, 0.4, 0.5, 0.6];

/**
 * Intensidade média (raiz da média dos quadrados) de quem usa a escala toda. Quem passa disso marca "com certeza" por
 * jeito de responder, e não por preferir mais: o excesso é descontado, senão a chance mostrada passa do acerto.
 */
const TYPICAL_INTENSITY = 1.05;

const ITEMS_PER_ELEMENT = 6;

/** Elemento que nunca enfrenta o outro em cada metade (o par não informaria nada, ou informaria menos). */
const NEVER_PAIRED: Record<SocioHalf, Record<SocioElement, SocioElement>> = {
  forca: { Ne: 'Fe', Fe: 'Ne', Ni: 'Ti', Ti: 'Ni', Se: 'Te', Te: 'Se', Si: 'Fi', Fi: 'Si' },
  valor: { Ti: 'Fe', Fe: 'Ti', Te: 'Fi', Fi: 'Te', Ne: 'Si', Si: 'Ne', Ni: 'Se', Se: 'Ni' },
};

type Vector = Record<SocioElement, number>;
const vector = (f: (el: SocioElement) => number) =>
  Object.fromEntries(SOCIO_ELEMENTS.map((el) => [el, f(el)])) as Vector;

/** O que o tipo prevê para cada elemento: força pela dimensionalidade, valor pela quadra. Soma zero. */
function profile(code: string, half: SocioHalf): Vector {
  const order = modelA(code);
  return vector((el) => {
    const p = POSITIONS[order.indexOf(el)];
    if (half === 'valor') return p.valued ? 1 : -1;
    return (p.strength - 2.5) / Math.sqrt(1.25);
  });
}

/**
 * Peso de cada elemento na verossimilhança do tipo.
 *
 * O modelo é y = k·(perfil[A] − perfil[B]) + desvio[A] − desvio[B] + ruído. Como cada elemento enfrenta todos
 * os outros menos um, a inversa da covariância tem forma fechada: basta separar o perfil na parte igual e na
 * parte oposta entre os dois elementos que não se enfrentam.
 */
function weightsAndNorm(code: string, half: SocioHalf): { w: Vector; norm: number } {
  const v = profile(code, half);
  const pair = NEVER_PAIRED[half];
  const c = NOISE / DRIFT;
  let norm = 0;
  const w = vector((el) => {
    const same = (v[el] + v[pair[el]]) / 2;
    const diff = (v[el] - v[pair[el]]) / 2;
    const weight = (same / (c + 8) + diff / (c + 6)) / DRIFT;
    norm += weight * (8 * same + 6 * diff);
    return weight;
  });
  return { w, norm };
}

const HALVES: readonly SocioHalf[] = ['forca', 'valor'];
const MODEL = SOCIO_CODES.map((code) => {
  const forca = weightsAndNorm(code, 'forca');
  const valor = weightsAndNorm(code, 'valor');
  return { code, w: { forca: forca.w, valor: valor.w }, norm: forca.norm + valor.norm };
});
const MODEL_BY_CODE = new Map(MODEL.map((m) => [m.code, m]));

/** Quanto cada elemento aproxima as respostas do tipo (positivo = escolher o elemento favorece o tipo). */
export function elementWeights(code: string, half: SocioHalf): Record<SocioElement, number> {
  return { ...MODEL_BY_CODE.get(code)!.w[half] };
}

/** Resposta a favor da frase A, já descontada a atração média da pergunta. */
export function answerValue(id: string, answer: number, calibration: SocioCalibration | null | undefined): number {
  return SOCIO_VALUES[answer] - (calibration?.offsets[id] ?? 0);
}

const CLEAR = 0.7;
const LIKELY = 0.45;

function verdictOf(first: number, second: number): Verdict {
  if (first >= CLEAR) return 'claro';
  return first >= LIKELY && first >= 2 * second ? 'provavel' : 'inconclusivo';
}

export function scoreSocionics(answers: Answers, calibration: SocioCalibration | null = null): SocionicsSummary {
  const sums = { forca: vector(() => 0), valor: vector(() => 0) };
  let squares = 0;
  for (const q of SOCIO_QUESTIONS) {
    const y = answerValue(q.id, answers[q.id], calibration);
    sums[q.half][q.a.el] += y;
    sums[q.half][q.b.el] -= y;
    squares += y * y;
  }
  const discount = Math.min(1, TYPICAL_INTENSITY / Math.sqrt(squares / SOCIO_QUESTIONS.length));

  const logs = MODEL.map((m) => {
    let fit = 0;
    for (const half of HALVES) for (const el of SOCIO_ELEMENTS) fit += m.w[half][el] * sums[half][el] * discount;
    return INTENSITIES.map((k) => k * fit - (k * k * m.norm) / 2);
  });
  const peak = Math.max(...logs.flat());
  const likelihoods = logs.map((xs) => mean(xs.map((x) => Math.exp(x - peak))));
  const total = likelihoods.reduce((s, x) => s + x, 0);

  // Empate é desfeito por um sorteio que depende só das respostas, para nenhum tipo levar vantagem.
  const rng = mulberry32(seedFromAnswers('socionics', answers));
  const ranking = MODEL.map((m, i) => ({ code: m.code, p: likelihoods[i] / total, tie: rng() }))
    .sort((x, y) => y.p - x.p || x.tie - y.tie)
    .map(({ code, p }) => ({ code, p: round(p, 4) }));

  return {
    ranking,
    top: ranking[0].code,
    topP: ranking[0].p,
    verdict: verdictOf(ranking[0].p, ranking[1].p),
    elements: Object.fromEntries(
      SOCIO_ELEMENTS.map((el) => [
        el,
        { strength: round(sums.forca[el] / ITEMS_PER_ELEMENT), value: round(sums.valor[el] / ITEMS_PER_ELEMENT) },
      ]),
    ) as SocionicsSummary['elements'],
    calibration,
  };
}
