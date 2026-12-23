import type { Basis, Ficha } from '../../types';
import { SYSTEM_BY_ID, type CardData } from '../systems';
import { AP_FICHAS } from './ap';
import { BIGFIVE_FICHAS } from './bigfive';
import { ENEAGRAMA_FICHAS, INSTINTO_FICHAS } from './eneagrama';
import { FUNCAO_FICHAS } from './funcoes';
import { MBTI_FICHAS } from './mbti';
import { SIGNO_FICHAS } from './signos';
import { SOCIONICS_FICHAS } from './socionics';

export { BASIS_INFO, BASIS_ORDER, fichaHref, seloText, SYSTEM_BY_ID, SYSTEMS } from '../systems';
export type { CardData, SystemInfo } from '../systems';

/** Na mesma ordem de SYSTEMS: do sistema com mais evidência para o com menos. */
export const ALL_FICHAS: Ficha[] = [
  ...BIGFIVE_FICHAS,
  ...MBTI_FICHAS,
  ...ENEAGRAMA_FICHAS,
  ...INSTINTO_FICHAS,
  ...SOCIONICS_FICHAS,
  ...FUNCAO_FICHAS,
  ...AP_FICHAS,
  ...SIGNO_FICHAS,
];

/**
 * O que aparece na lista do acervo e no mapa do site. O MBTI não tem mais teste: as páginas dele abrem pelo
 * resultado da Sociônica, como equivalente, e por links antigos.
 */
export const ACERVO_FICHAS: Ficha[] = ALL_FICHAS.filter((f) => f.system !== 'mbti');

const BY_SLUG = new Map(ALL_FICHAS.map((f) => [f.slug, f]));

export function getFicha(slug: string): Ficha | undefined {
  return BY_SLUG.get(slug);
}

export function basisOf(f: Ficha): Basis {
  return SYSTEM_BY_ID[f.system].basis;
}

export function toCard(f: Ficha): CardData {
  return {
    slug: f.slug,
    system: f.system,
    basis: basisOf(f),
    code: f.code,
    title: f.title,
    tagline: f.tagline,
    summary: f.summary,
  };
}
