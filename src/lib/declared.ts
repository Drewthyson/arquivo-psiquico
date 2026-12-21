/**
 * Palpite de tipo declarado ANTES de ver o resultado.
 *
 * Só serve para comparação: nunca entra na pontuação, nas probabilidades
 * ou nos alertas de qualidade. Fica guardado no navegador, junto do resultado
 * do módulo, e não vai para o link de compartilhamento.
 */
import { AP_ASPECTS } from './scoring/ap';
import { MBTI_AXES } from './scoring/mbti';
import { permutations } from './scoring/stats';
import type { ModuleId } from './types';

/** Módulos que perguntam o palpite. O Big Five não tem "tipo" para declarar. */
export const DECLARABLE: readonly ModuleId[] = ['mbti', 'eneagrama', 'ap'];

export function isDeclarable(id: ModuleId): boolean {
  return DECLARABLE.includes(id);
}

const ENNEA_TYPES = ['1', '2', '3', '4', '5', '6', '7', '8', '9'];
const INSTINCTS = ['sp', 'so', 'sx'];

const MBTI_CODES: string[] = MBTI_AXES.reduce<string[]>(
  (codes, a) => codes.flatMap((c) => [c + a.first, c + a.second]),
  [''],
);
const ENNEA_CODES: string[] = [...ENNEA_TYPES, ...INSTINCTS.flatMap((i) => ENNEA_TYPES.map((t) => i + t))];
const AP_CODES: string[] = permutations([...AP_ASPECTS]).map((p) => p.join(''));

const OPTIONS: Record<ModuleId, string[]> = {
  mbti: MBTI_CODES,
  bigfive: [],
  eneagrama: ENNEA_CODES,
  ap: AP_CODES,
};

/** Todos os códigos aceitos como palpite, no mesmo formato do resultado. */
export function declaredOptions(id: ModuleId): string[] {
  return OPTIONS[id].slice();
}

/**
 * Valida um palpite lido de fora (navegador, arquivo importado).
 * Devolve o código se for válido, `null` para "Não sei" e `undefined` para todo o resto.
 */
export function sanitizeDeclared(id: ModuleId, v: unknown): string | null | undefined {
  if (v === null) return null;
  if (typeof v !== 'string') return undefined;
  return OPTIONS[id].includes(v) ? v : undefined;
}

/** Nome legível do palpite: "INFP", "VLFE", "Tipo 4" ou "Tipo 4 · sx". */
export function declaredLabel(id: ModuleId, code: string): string {
  if (id !== 'eneagrama') return code;
  const type = code.slice(-1);
  const inst = code.length > 1 ? code.slice(0, -1) : null;
  return inst ? `Tipo ${type} · ${inst}` : `Tipo ${type}`;
}
