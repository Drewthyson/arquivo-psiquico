import { AP_QUESTIONS } from '../src/lib/data/questions/ap';
import { ENNEA_QUESTIONS } from '../src/lib/data/questions/eneagrama';
import { MBTI_QUESTIONS } from '../src/lib/data/questions/mbti';
import { buildResult } from '../src/lib/modules';
import { positionsOf } from '../src/lib/scoring/ap';
import type { Answers, ModuleId, StoredResult } from '../src/lib/types';

export const T0 = '2026-12-21T10:00:00.000Z';
export const T1 = '2026-12-21T11:00:00.000Z';

function stored<M extends ModuleId>(id: M, answers: Answers): StoredResult<M> {
  const picks = Object.fromEntries(Object.keys(answers).map((k) => [k, 0]));
  const times = Object.fromEntries(Object.keys(answers).map((k) => [k, 4000]));
  return { ...buildResult(id, answers, picks, times, T0), answers, picks, times };
}

/** Todas as respostas puxam para I, S, T, P. No eixo E/I os itens misturam 3 e 2 (a frase A é sempre E). */
const mbtiAnswers: Answers = {};
const eiCount: Record<string, number> = {};
for (const q of MBTI_QUESTIONS) {
  if (q.axis === 'EI') {
    eiCount.n = (eiCount.n ?? 0) + 1;
    mbtiAnswers[q.id] = eiCount.n % 2 ? 3 : 2;
  } else {
    mbtiAnswers[q.id] = q.axis === 'SN' || q.axis === 'TF' ? 0 : 3; // S, T = frase A; P = frase B
  }
}
export const MBTI_ISTP_ANSWERS = mbtiAnswers;
export const MBTI_ISTP = stored('mbti', mbtiAnswers);

/** Itens do tipo 8 = 5, outros tipos = 2; itens sp = 5, so/sx = 2. */
const enneaAnswers: Answers = {};
for (const q of ENNEA_QUESTIONS) {
  enneaAnswers[q.id] = q.target === 8 || q.target === 'sp' ? 5 : 2;
}
export const ENNEA_SP8 = stored('eneagrama', enneaAnswers);

/** Cada resposta é a posição do aspecto em VLEF. */
const apAnswers: Answers = {};
const apPos = positionsOf('VLEF');
for (const q of AP_QUESTIONS) apAnswers[q.id] = apPos[q.aspect];
export const AP_VLEF = stored('ap', apAnswers);
