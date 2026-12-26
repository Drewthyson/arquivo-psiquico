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
import type { Answers, ApAspect, BigFiveFactor, EnneaTarget, ModuleId, ResultsMap, SocioElement, SocioHalf, StoredResult } from './types';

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
  // Tipo 5 com asa 4 e autopreservação, com um “Não sei” de vez em quando.
  const lean: Partial<Record<EnneaTarget, number>> = { 5: 3, 4: 1.5, 6: 0.5, 9: 0.5, 8: -1, 2: -1, sp: 2, sx: 0.5 };
  ENNEA_QUESTIONS.forEach((q, i) => {
    const gap = (lean[q.a.target] ?? 0) - (lean[q.b.target] ?? 0) + ((i % 3) - 1) * 0.4;
    const step = i % 11 === 10 || Math.abs(gap) < 0.3 ? 0 : Math.abs(gap) < 2 ? 1 : 2;
    eneagrama[q.id] = 2 - Math.sign(gap) * step;
  });

  // LVEF, com uma resposta fora do previsto de vez em quando.
  const position = positionsOf('LVEF');
  const ap: Answers = {};
  AP_QUESTIONS.forEach((q, i) => {
    const away = (a: ApAspect) => Math.abs(position[a] - q.pos); // 0 = é a área desta posição
    const gap = Math.sign(away(q.b.target) - away(q.a.target)) * (i % 7 === 6 ? -1 : 1);
    const sure = away(q.a.target) === 0 || away(q.b.target) === 0;
    ap[q.id] = 2 - gap * (sure && i % 3 !== 0 ? 2 : 1);
  });

  return {
    bigfive: stored('bigfive', bigfive),
    eneagrama: stored('eneagrama', eneagrama),
    socionics: stored('socionics', socionics),
    ap: stored('ap', ap),
  };
}
