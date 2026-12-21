// Rótulos usados na tela de resultados. Montados no servidor e enviados como props,
// para que o navegador não precise baixar o conteúdo inteiro das fichas.

import type { BigFiveFactor, EnneaType, Instinct } from '../types';
import { AP_TYPE_CODES, apTypeTitle, ASPECT_NAMES } from './fichas/ap';
import { FACTOR_NAMES, FACTOR_POLES } from './fichas/bigfive';
import { ENNEA_ENTRIES, INSTINCT_NAMES } from './fichas/eneagrama';
import { MBTI_FICHAS } from './fichas/mbti';
import { SOCIONICS } from './fichas/socionics';

export interface ResultLabels {
  mbti: Record<string, string>;
  socionics: Record<string, { nickname: string; quadra: string }>;
  ennea: Record<string, { title: string; subtypes: Record<Instinct, string> }>;
  instincts: Record<Instinct, string>;
  factors: Record<BigFiveFactor, { name: string; low: string; high: string }>;
  aspects: Record<string, string>;
  ap: Record<string, string>;
}

let cache: ResultLabels | null = null;

export function getResultLabels(): ResultLabels {
  if (cache) return cache;
  const factors = {} as ResultLabels['factors'];
  (Object.keys(FACTOR_NAMES) as BigFiveFactor[]).forEach((f) => {
    factors[f] = { name: FACTOR_NAMES[f], low: FACTOR_POLES[f][0], high: FACTOR_POLES[f][1] };
  });
  cache = {
    mbti: Object.fromEntries(MBTI_FICHAS.map((f) => [f.code, f.title])),
    socionics: Object.fromEntries(SOCIONICS.map((s) => [s.code, { nickname: s.nickname, quadra: s.quadra }])),
    ennea: Object.fromEntries(
      ENNEA_ENTRIES.map((e) => [
        String(e.type as EnneaType),
        {
          title: e.title,
          subtypes: { sp: e.subtypes.sp.name, so: e.subtypes.so.name, sx: e.subtypes.sx.name },
        },
      ]),
    ),
    instincts: INSTINCT_NAMES,
    factors,
    aspects: ASPECT_NAMES,
    ap: Object.fromEntries(AP_TYPE_CODES.map((c) => [c, apTypeTitle(c)])),
  };
  return cache;
}
