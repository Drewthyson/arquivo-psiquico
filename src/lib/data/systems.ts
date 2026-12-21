// Metadados leves dos sistemas — seguros para importar em componentes do navegador
// (não puxam o conteúdo completo das fichas para o bundle).

import type { Basis, SystemId } from '../types';

export interface SystemInfo {
  id: SystemId;
  name: string;
  basis: Basis;
  description: string;
}

export const SYSTEMS: SystemInfo[] = [
  { id: 'mbti', name: 'MBTI', basis: 'teorica', description: '16 tipos a partir de quatro preferências (Jung, Myers & Briggs).' },
  { id: 'funcoes', name: 'Funções', basis: 'teorica', description: 'As oito funções cognitivas junguianas.' },
  { id: 'bigfive', name: 'Big Five', basis: 'empirica', description: 'Cinco grandes fatores, o modelo mais estudado da psicologia.' },
  { id: 'eneagrama', name: 'Eneagrama', basis: 'teorica', description: 'Nove tipos de motivação e 27 subtipos.' },
  { id: 'instintos', name: 'Instintos', basis: 'teorica', description: 'Autopreservação, social e sexual (um a um).' },
  { id: 'ap', name: 'Psicosofia', basis: 'teorica', description: 'Attitudinal Psyche: Vontade, Lógica, Emoção e Física.' },
  { id: 'socionics', name: 'Socionics', basis: 'teorica', description: '16 tipos do Modelo A e quatro quadras.' },
  { id: 'signos', name: 'Signos', basis: 'simbolica', description: 'Os 12 signos solares como tradição simbólica.' },
];

export const SYSTEM_BY_ID = Object.fromEntries(SYSTEMS.map((s) => [s.id, s])) as Record<SystemId, SystemInfo>;

export const BASIS_INFO: Record<Basis, { label: string; description: string }> = {
  empirica: {
    label: 'Pesquisa empírica',
    description: 'Validado por análise fatorial, replicação estatística e estudos longitudinais em psicologia da personalidade.',
  },
  teorica: {
    label: 'Modelo teórico',
    description: 'Mapa conceitual útil para reflexão; tem valor heurístico, mas não tem validação estatística robusta.',
  },
  simbolica: {
    label: 'Sistema simbólico',
    description: 'Tradição histórica e mítica de leitura de arquétipos; não é teste nem ciência empírica.',
  },
};

/** Dados enxutos para os cartões do acervo (vão para o navegador). */
export interface CardData {
  slug: string;
  system: SystemId;
  basis: Basis;
  code: string;
  title: string;
  tagline: string;
  summary: string;
}

/** Links para as fichas a partir de códigos de resultado. */
export const fichaHref = {
  mbti: (type: string) => `/ficha/mbti-${type.toLowerCase()}`,
  funcao: (fn: string) => `/ficha/funcao-${fn.toLowerCase()}`,
  socionics: (code: string) => `/ficha/socionics-${code.toLowerCase()}`,
  eneagrama: (t: number) => `/ficha/eneagrama-${t}`,
  instinto: (i: string) => `/ficha/instinto-${i}`,
  bigfive: (f: string) => `/ficha/bigfive-${f.toLowerCase()}`,
  ap: (code: string) => `/ficha/ap-${code.toLowerCase()}`,
};
