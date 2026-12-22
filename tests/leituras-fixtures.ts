import type { Leitura, LeituraSummaries } from '../src/lib/leituras';
import { SOCIO_ELEMENTS } from '../src/lib/socionics';
import type { ApSummary, EnneaSummary, EnneaType, SocionicsSummary, Verdict } from '../src/lib/types';

export const TENSAO_FI_5: Leitura = {
  id: 'teste-fi-5',
  kind: 'tensao',
  a: { system: 'mbti', dominant: 'Fi' },
  b: { system: 'eneagrama', types: [5] },
  titulo: 'Fi dominante + Tipo 5',
  porque: 'O 5 tende a se afastar dos sentimentos para observar; o Fi dominante se orienta por eles.',
  deducao: true,
  fontes: [],
};

export const TENSAO_INVERTIDA: Leitura = {
  ...TENSAO_FI_5,
  id: 'teste-invertida',
  a: { system: 'eneagrama', types: [5] },
  b: { system: 'mbti', codes: ['INFP'] },
};

export const AFINIDADE_INFP_4: Leitura = {
  id: 'teste-infp-4',
  kind: 'afinidade',
  a: { system: 'mbti', codes: ['INFP'] },
  b: { system: 'eneagrama', types: [4, 5] },
  titulo: 'INFP + Tipo 4',
  porque: 'Os dois dão peso à identidade e à autenticidade.',
  deducao: false,
  fontes: [{ label: 'Fonte de teste', url: 'https://example.org/post' }],
};

/** O que as leituras recebem no lugar do MBTI: o equivalente do tipo da Sociônica. */
export function mbti(top: string, ranking: [string, number][]): NonNullable<LeituraSummaries['mbti']> {
  return { ranking: ranking.map(([code, p]) => ({ code, p })), top };
}

export function socio(ranking: [string, number][], verdict: Verdict = 'provavel'): SocionicsSummary {
  return {
    ranking: ranking.map(([code, p]) => ({ code, p })),
    top: ranking[0][0],
    topP: ranking[0][1],
    verdict,
    elements: Object.fromEntries(
      SOCIO_ELEMENTS.map((el) => [el, { strength: 0, value: 0 }]),
    ) as SocionicsSummary['elements'],
    calibration: null,
  };
}

export function ennea(ps: Partial<Record<EnneaType, number>>): EnneaSummary {
  const types = (Object.entries(ps) as [string, number][]).map(([t, p]) => ({
    type: Number(t) as EnneaType,
    mean: 3,
    sd: 1,
    p,
  }));
  const top = [...types].sort((x, y) => y.p - x.p)[0];
  return {
    types,
    top: top.type,
    topP: top.p,
    verdict: 'provavel',
    wing: null,
    instincts: [],
    stacks: [],
    subtype: { code: '', p: 0 },
    spread: 1,
  };
}

export function ap(ranking: [string, number][]): ApSummary {
  return {
    ranking: ranking.map(([code, p]) => ({ code, p })),
    top: ranking[0][0],
    topP: ranking[0][1],
    verdict: 'provavel',
    counts: { V: [0, 0, 0, 0], L: [0, 0, 0, 0], E: [0, 0, 0, 0], F: [0, 0, 0, 0] },
    desirability: 0.5,
  };
}

export const INFP_5: LeituraSummaries = {
  mbti: mbti('INFP', [['INFP', 0.4], ['INTP', 0.12], ['INFJ', 0.1], ['ENFP', 0.03]]),
  eneagrama: ennea({ 5: 0.5, 4: 0.31, 9: 0.12, 1: 0.04, 2: 0.03 }),
};
