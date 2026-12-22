/**
 * Pessoa fictícia do /exemplo: respostas fixas, resultado calculado pelo motor real.
 * Não lê nem grava nada do visitante.
 */
import { AP_QUESTIONS } from './data/questions/ap';
import { BIGFIVE_QUESTIONS } from './data/questions/bigfive';
import { ENNEA_QUESTIONS } from './data/questions/eneagrama';
import { SOCIO_QUESTIONS } from './data/questions/socionics';
import { buildResult, getItems } from './modules';
import { positionsOf } from './scoring/ap';
import { modelA, POSITIONS } from './socionics';
import type { Answers, BigFiveFactor, ModuleId, ResultsMap, SocioElement, SocioHalf, StoredResult } from './types';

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

  // Um tipo provável, com o segundo por perto: de cada 4 respostas, uma foge do que o Modelo A prevê.
  const order = modelA('EII');
  const expected = (half: SocioHalf, el: SocioElement) => {
    const p = POSITIONS[order.indexOf(el)];
    return half === 'forca' ? p.strength - 2.5 : p.valued ? 1 : -1;
  };
  const socionics: Answers = {};
  SOCIO_QUESTIONS.forEach((q, i) => {
    const pull = (expected(q.half, q.a.el) - expected(q.half, q.b.el)) * (i % 4 === 3 ? -1 : 1);
    socionics[q.id] = pull > 1.5 ? 0 : pull > 0 || (pull === 0 && i % 2 === 0) ? 1 : pull < -1.5 ? 3 : 2;
  });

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
    eneagrama: stored('eneagrama', eneagrama),
    socionics: stored('socionics', socionics),
    ap: stored('ap', ap),
  };
}
