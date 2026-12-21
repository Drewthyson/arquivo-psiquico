import { MBTI_QUESTIONS } from '../data/questions/mbti';
import type { Answers, MbtiAxis, MbtiAxisResult, MbtiSummary, Verdict } from '../types';
import { mean, normCdf, round, sd } from './stats';

export const MBTI_AXES: { axis: MbtiAxis; first: string; second: string }[] = [
  { axis: 'EI', first: 'E', second: 'I' },
  { axis: 'SN', first: 'S', second: 'N' },
  { axis: 'TF', first: 'T', second: 'F' },
  { axis: 'JP', first: 'J', second: 'P' },
];

/**
 * Resposta canônica de 0 a 3:
 * 0 = "com certeza a frase A" … 3 = "com certeza a frase B".
 * A frase A é sempre o polo da 1ª letra do eixo (E, S, T, J).
 */
export const MBTI_VALUES = [1.5, 0.5, -0.5, -1.5] as const;

/**
 * Piso do desvio-padrão: mesmo quem responde tudo igual tem incerteza de medida.
 * Evita "100% de certeza" com 8 itens.
 */
const SD_FLOOR = 0.7;
/** Abaixo desta probabilidade o eixo é tratado como indefinido (mostrado como "x"). */
export const AXIS_UNDECIDED = 0.7;

function clarityOf(prob: number, m: number): MbtiAxisResult['clarity'] {
  if (prob < AXIS_UNDECIDED) return 'indefinida';
  const a = Math.abs(m);
  if (a < 0.5) return 'leve';
  if (a < 1) return 'moderada';
  return 'clara';
}

export function scoreMbti(answers: Answers): MbtiSummary {
  const axes: MbtiAxisResult[] = MBTI_AXES.map((def) => {
    const xs = MBTI_QUESTIONS.filter((q) => q.axis === def.axis).map((q) => MBTI_VALUES[answers[q.id]]);
    const m = mean(xs);
    const s = sd(xs);
    const n = xs.length;
    const se = Math.max(s, SD_FLOOR) / Math.sqrt(n);
    // Probabilidade a posteriori (prior plano, aproximação normal) de a média verdadeira ser > 0.
    const pFirst = normCdf(m / se);
    const letter = pFirst >= 0.5 ? def.first : def.second;
    const prob = Math.max(pFirst, 1 - pFirst);
    return {
      axis: def.axis,
      first: def.first,
      second: def.second,
      mean: round(m),
      sd: round(s),
      n,
      pFirst: round(pFirst, 4),
      letter,
      prob: round(prob, 4),
      clarity: clarityOf(prob, m),
    };
  });

  // Probabilidade de cada um dos 16 tipos = produto das probabilidades por eixo.
  const ranking: { code: string; p: number }[] = [];
  const walk = (i: number, code: string, p: number) => {
    if (i === axes.length) {
      ranking.push({ code, p });
      return;
    }
    const a = axes[i];
    walk(i + 1, code + a.first, p * a.pFirst);
    walk(i + 1, code + a.second, p * (1 - a.pFirst));
  };
  walk(0, '', 1);
  ranking.sort((x, y) => y.p - x.p || x.code.localeCompare(y.code));

  const top = ranking[0];
  const undecided = axes.filter((a) => a.prob < AXIS_UNDECIDED);
  const display = axes.map((a) => (a.prob < AXIS_UNDECIDED ? 'x' : a.letter)).join('');

  let verdict: Verdict;
  if (top.p >= 0.7) verdict = 'claro';
  else if (undecided.length === 0) verdict = 'provavel';
  else verdict = 'inconclusivo';

  return {
    axes,
    ranking: ranking.map((r) => ({ code: r.code, p: round(r.p, 4) })),
    top: top.code,
    topP: round(top.p, 4),
    display,
    verdict,
  };
}

/** Pilha de funções no modelo Grant/Beebe (dominante, auxiliar, terciária, inferior). */
export function functionStack(type: string): string[] {
  const t = type.toUpperCase();
  if (!/^[EI][SN][TF][JP]$/.test(t)) return [];
  const [ei, sn, tf, jp] = t.split('');
  // Em tipos J a função de julgamento é extrovertida; em tipos P, a de percepção.
  const judgingAttitude = jp === 'J' ? 'e' : 'i';
  const perceivingAttitude = jp === 'J' ? 'i' : 'e';
  const judging = tf + judgingAttitude;
  const perceiving = sn + perceivingAttitude;
  const dominantIsExtraverted = ei === 'E';
  const dom = dominantIsExtraverted
    ? judgingAttitude === 'e'
      ? judging
      : perceiving
    : judgingAttitude === 'i'
      ? judging
      : perceiving;
  const aux = dom === judging ? perceiving : judging;
  const FLIP: Record<string, string> = { S: 'N', N: 'S', T: 'F', F: 'T' };
  const flipLetter = (f: string) => FLIP[f[0]];
  const flipAtt = (f: string) => (f[1] === 'e' ? 'i' : 'e');
  const tert = flipLetter(aux) + dom[1];
  const inf = flipLetter(dom) + flipAtt(dom);
  return [dom, aux, tert, inf];
}

/** Correspondência Socionics pela ordem das funções (base = dominante, criativa = auxiliar). */
export const SOCIONICS_BY_MBTI: Record<string, string> = {
  ENTP: 'ILE',
  ISFJ: 'SEI',
  ESFJ: 'ESE',
  INTP: 'LII',
  ENFJ: 'EIE',
  ISTP: 'LSI',
  ESTP: 'SLE',
  INFJ: 'IEI',
  ESFP: 'SEE',
  INTJ: 'ILI',
  ENTJ: 'LIE',
  ISFP: 'ESI',
  ESTJ: 'LSE',
  INFP: 'EII',
  ENFP: 'IEE',
  ISTJ: 'SLI',
};
