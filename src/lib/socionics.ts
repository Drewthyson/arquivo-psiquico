// Modelo da Sociônica: elementos, posições do Modelo A, tipos e o equivalente no MBTI.
// Não sabe nada das perguntas nem do cálculo.

import { functionStack, SOCIONICS_BY_MBTI } from './mbti';
import type { Ranked, SocioElement, SocionicsSummary } from './types';

export const SOCIO_ELEMENTS: readonly SocioElement[] = ['Ne', 'Ni', 'Se', 'Si', 'Te', 'Ti', 'Fe', 'Fi'];

/** Nome curto e o que cada elemento percebe, em palavras do dia a dia. */
export const ELEMENT_TEXT: Record<SocioElement, { name: string; about: string }> = {
  Ne: { name: 'Possibilidades', about: 'ideias, alternativas e o potencial escondido de pessoas e coisas' },
  Ni: { name: 'Tempo', about: 'rumos, momentos certos e o que está por vir' },
  Se: { name: 'Força', about: 'vontade, espaço, pressão e ação imediata' },
  Si: { name: 'Bem-estar', about: 'conforto, saúde, ritmo do corpo e ambiente agradável' },
  Te: { name: 'Eficiência', about: 'fatos, utilidade, trabalho e o que funciona' },
  Ti: { name: 'Estrutura', about: 'coerência, critérios, categorias e regras' },
  Fe: { name: 'Emoção', about: 'clima, entusiasmo e sentimentos à mostra' },
  Fi: { name: 'Relações', about: 'proximidade, confiança e o que uma pessoa sente pela outra' },
};

export type SocioBlock = 'Ego' | 'Superego' | 'Superid' | 'Id';

export interface SocioPosition {
  name: string;
  block: SocioBlock;
  /** Dimensionalidade (Bukalov): 4 = mais desenvolvida, 1 = mais frágil. */
  strength: 1 | 2 | 3 | 4;
  valued: boolean;
  text: string;
}

/** As 8 posições do Modelo A, da 1ª à 8ª. */
export const POSITIONS: readonly SocioPosition[] = [
  { name: 'Base', block: 'Ego', strength: 4, valued: true, text: 'o jeito principal de ver o mundo: forte e importante' },
  { name: 'Criativa', block: 'Ego', strength: 3, valued: true, text: 'a ferramenta usada com os outros, com jogo de cintura' },
  { name: 'Papel', block: 'Superego', strength: 2, valued: false, text: 'aparece por esforço, quando a situação cobra' },
  { name: 'Vulnerável', block: 'Superego', strength: 1, valued: false, text: 'o ponto sensível, em que a cobrança incomoda mais' },
  { name: 'Sugestiva', block: 'Superid', strength: 1, valued: true, text: 'o que faz falta e cai bem quando vem dos outros' },
  { name: 'Ativadora', block: 'Superid', strength: 2, valued: true, text: 'o que anima e dá vontade de melhorar' },
  { name: 'Ignorada', block: 'Id', strength: 3, valued: false, text: 'a pessoa sabe fazer, mas prefere outro caminho' },
  { name: 'Demonstrativa', block: 'Id', strength: 4, valued: false, text: 'sai no automático, sem dar muita importância' },
];

export const BLOCKS: readonly { name: SocioBlock; text: string }[] = [
  { name: 'Ego', text: 'forte e valorizado' },
  { name: 'Superego', text: 'frágil e pouco valorizado' },
  { name: 'Superid', text: 'frágil, mas valorizado' },
  { name: 'Id', text: 'forte, mas pouco valorizado' },
];

const OPPOSITE: Record<string, string> = { N: 'S', S: 'N', T: 'F', F: 'T' };
/** Outro lado do mesmo eixo, com a mesma direção: Ti → Fi. */
const opposite = (el: SocioElement) => (OPPOSITE[el[0]] + el[1]) as SocioElement;
/** Mesma letra, direção contrária: Ti → Te. */
const flip = (el: SocioElement) => (el[0] + (el[1] === 'e' ? 'i' : 'e')) as SocioElement;

const MBTI_OF: Record<string, string> = Object.fromEntries(Object.entries(SOCIONICS_BY_MBTI).map(([m, s]) => [s, m]));

export const SOCIO_CODES: readonly string[] = Object.keys(MBTI_OF);

const MODEL: Record<string, SocioElement[]> = Object.fromEntries(
  SOCIO_CODES.map((code) => {
    const [base, creative] = functionStack(MBTI_OF[code]) as SocioElement[];
    return [
      code,
      [
        base,
        creative,
        opposite(base),
        opposite(creative),
        flip(opposite(base)),
        flip(opposite(creative)),
        flip(base),
        flip(creative),
      ],
    ];
  }),
);

/** Elementos do tipo na ordem das posições 1 a 8. Vazio para código desconhecido. */
export function modelA(code: string): SocioElement[] {
  return (MODEL[code] ?? []).slice();
}

/** Equivalente no MBTI pelas duas primeiras funções: LSI → ISTP. */
export function mbtiOf(code: string): string {
  return MBTI_OF[code] ?? '';
}

export type Quadra = 'Alfa' | 'Beta' | 'Gama' | 'Delta';

/** Quadra pelos elementos valorizados: Ti e Fe ou Te e Fi, com Ne e Si ou Ni e Se. */
export function quadraOf(code: string): Quadra {
  const valued = modelA(code).filter((_, i) => POSITIONS[i].valued);
  const ti = valued.includes('Ti');
  const ne = valued.includes('Ne');
  if (ti) return ne ? 'Alfa' : 'Beta';
  return ne ? 'Delta' : 'Gama';
}

export type RelationId = 'dual' | 'ativacao' | 'espelho' | 'conflito';

/** Relações mais citadas entre tipos. `at`: posições (0 a 7) que a Base e a Criativa do outro ocupam em você. */
export const RELATIONS: Record<RelationId, { name: string; at: readonly [number, number]; text: string }> = {
  dual: {
    name: 'Dual',
    at: [4, 5],
    text: 'um é forte justamente no que o outro sente falta e recebe bem. A comunidade a considera a mais confortável.',
  },
  ativacao: {
    name: 'Ativação',
    at: [5, 4],
    text: 'o começo é fácil e um anima o outro, mas o convívio longo cansa e pede pausas.',
  },
  espelho: {
    name: 'Espelho',
    at: [1, 0],
    text: 'as mesmas forças em ordem trocada. Rende boa conversa e correção mútua, com menos intimidade.',
  },
  conflito: {
    name: 'Conflito',
    at: [3, 2],
    text: 'o forte de um cai no ponto sensível do outro. Costuma ser descrita como a mais difícil.',
  },
};

/** Relação entre dois tipos, ou null quando não é uma destas quatro. Vale nos dois sentidos. */
export function relationOf(a: string, b: string): RelationId | null {
  const mine = modelA(a);
  const [base, creative] = modelA(b);
  if (!mine.length || !base) return null;
  const ids = Object.keys(RELATIONS) as RelationId[];
  return ids.find((id) => mine[RELATIONS[id].at[0]] === base && mine[RELATIONS[id].at[1]] === creative) ?? null;
}

export interface Contrast {
  el: SocioElement;
  /** Posições (0 a 7) do elemento em cada tipo. */
  a: number;
  b: number;
}

/** Até 3 elementos em que os dois tipos mais diferem em força e valor, do maior para o menor. */
export function contrast(a: string, b: string): Contrast[] {
  const ma = modelA(a);
  const mb = modelA(b);
  const gap = (x: number, y: number) =>
    Math.abs(POSITIONS[x].strength - POSITIONS[y].strength) + (POSITIONS[x].valued !== POSITIONS[y].valued ? 2 : 0);
  return SOCIO_ELEMENTS.map((el) => ({ el, a: ma.indexOf(el), b: mb.indexOf(el) }))
    .filter((d) => d.a >= 0 && d.b >= 0 && gap(d.a, d.b) > 0)
    .sort((x, y) => gap(y.a, y.b) - gap(x.a, x.b))
    .slice(0, 3);
}

/** O mesmo ranking com as siglas do MBTI. */
export function mbtiEquivalent(s: SocionicsSummary): { ranking: Ranked[]; top: string; topP: number } {
  return { ranking: s.ranking.map((r) => ({ code: mbtiOf(r.code), p: r.p })), top: mbtiOf(s.top), topP: s.topP };
}

export interface LetterChance {
  axis: 'EI' | 'SN' | 'TF' | 'JP';
  first: string;
  second: string;
  /** Chance somada dos tipos cujo equivalente tem a primeira letra. */
  pFirst: number;
}

/** Chance de cada letra do MBTI equivalente, somando os tipos. Só para comparar com o Big Five. */
export function letterChances(s: SocionicsSummary): LetterChance[] {
  const total = s.ranking.reduce((t, r) => t + r.p, 0) || 1;
  return (['EI', 'SN', 'TF', 'JP'] as const).map((axis, i) => {
    const hits = s.ranking.filter((r) => mbtiOf(r.code)[i] === axis[0]);
    return { axis, first: axis[0], second: axis[1], pFirst: hits.reduce((t, r) => t + r.p, 0) / total };
  });
}
