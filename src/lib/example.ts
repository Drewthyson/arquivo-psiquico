/**
 * Pessoa fictícia do /exemplo: respostas fixas, resultado calculado pelo motor real.
 * Não lê nem grava nada do visitante.
 */
import { AP_QUESTIONS } from './data/questions/ap';
import { BIGFIVE_QUESTIONS } from './data/questions/bigfive';
import { ENNEA_QUESTIONS } from './data/questions/eneagrama';
import { MBTI_QUESTIONS } from './data/questions/mbti';
import { buildResult, getItems } from './modules';
import { positionsOf } from './scoring/ap';
import type { Answers, BigFiveFactor, MbtiAxis, ModuleId, ResultsMap, StoredResult } from './types';

const DATE = '2026-12-22T15:00:00.000Z';

function stored<M extends ModuleId>(id: M, answers: Answers): StoredResult<M> {
  const picks: Record<string, number> = {};
  const times: Record<string, number> = {};
  getItems(id).forEach((item, i) => {
    picks[item.id] = (i * 2 + (i % 3)) % 4;
    times[item.id] = 4200 + ((i * 731) % 2600);
  });
  return { ...buildResult(id, answers, picks, times, DATE), answers, picks, times };
}

export function exampleResults(): ResultsMap {
  // Médias pretendidas de 1 a 5, com uma variação pequena para parecer gente de verdade.
  const traits: Record<BigFiveFactor, number> = { O: 5, C: 3, E: 2, A: 4, N: 3 };
  const bigfive: Answers = {};
  BIGFIVE_QUESTIONS.forEach((q, i) => {
    const v = Math.min(5, Math.max(1, traits[q.factor] + (i % 4 === 0 ? -1 : 0)));
    bigfive[q.id] = q.key === 1 ? v : 6 - v;
  });

  // Introversão, intuição e percepção claras; pensamento/sentimento bem no meio, para mostrar o "x".
  const poles: Record<MbtiAxis, number[]> = { EI: [3, 2, 3, 3], SN: [3, 3, 2, 3], TF: [0, 3, 1, 2], JP: [3, 2, 3, 3] };
  const seen: Partial<Record<MbtiAxis, number>> = {};
  const mbti: Answers = {};
  for (const q of MBTI_QUESTIONS) {
    const n = seen[q.axis] ?? 0;
    mbti[q.id] = poles[q.axis][n % 4];
    seen[q.axis] = n + 1;
  }

  const eneagrama: Answers = {};
  ENNEA_QUESTIONS.forEach((q, i) => {
    if (q.target === 5) eneagrama[q.id] = i % 3 === 0 ? 4 : 5;
    else if (q.target === 'sp') eneagrama[q.id] = 5;
    else if (q.target === 4 || q.target === 6) eneagrama[q.id] = 3 + (i % 2);
    else eneagrama[q.id] = 1 + (i % 3);
  });

  const position = positionsOf('LVEF');
  const ap: Answers = {};
  AP_QUESTIONS.forEach((q, i) => {
    ap[q.id] = i % 7 === 6 ? (position[q.aspect] % 4) + 1 : position[q.aspect];
  });

  return {
    bigfive: stored('bigfive', bigfive),
    mbti: stored('mbti', mbti),
    eneagrama: stored('eneagrama', eneagrama),
    ap: stored('ap', ap),
  };
}
