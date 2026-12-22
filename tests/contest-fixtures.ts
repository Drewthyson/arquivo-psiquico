import { AP_QUESTIONS } from '../src/lib/data/questions/ap';
import { ENNEA_QUESTIONS } from '../src/lib/data/questions/eneagrama';
import { SOCIO_QUESTIONS } from '../src/lib/data/questions/socionics';
import { buildResult } from '../src/lib/modules';
import { positionsOf } from '../src/lib/scoring/ap';
import { modelA, POSITIONS } from '../src/lib/socionics';
import type { Answers, ModuleId, SocioElement, StoredResult } from '../src/lib/types';

export const T0 = '2026-12-21T10:00:00.000Z';
export const T1 = '2026-12-21T11:00:00.000Z';

function stored<M extends ModuleId>(id: M, answers: Answers): StoredResult<M> {
  const picks = Object.fromEntries(Object.keys(answers).map((k) => [k, 0]));
  const times = Object.fromEntries(Object.keys(answers).map((k) => [k, 4000]));
  return { ...buildResult(id, answers, picks, times, T0), answers, picks, times };
}

/** Respostas que seguem o Modelo A de um tipo, sem ruído. */
export function idealAnswers(code: string): Answers {
  const order = modelA(code);
  const at = (el: SocioElement) => POSITIONS[order.indexOf(el)];
  return Object.fromEntries(
    SOCIO_QUESTIONS.map((q) => {
      const [x, y] = [at(q.a.el), at(q.b.el)];
      const pull = q.half === 'forca' ? x.strength - y.strength : Number(x.valued) * 2 - Number(y.valued) * 2;
      return [q.id, pull > 1 ? 0 : pull > 0 ? 1 : pull === 0 ? 1 + (Number(q.id.slice(2)) % 2) : pull >= -1 ? 2 : 3];
    }),
  );
}
export const LSI_ANSWERS = idealAnswers('LSI');
export const SOCIO_LSI = stored('socionics', LSI_ANSWERS);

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
