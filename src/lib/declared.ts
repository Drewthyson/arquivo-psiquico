/**
 * Palpite de tipo declarado ANTES de ver o resultado.
 *
 * Só serve para comparação: nunca entra na pontuação, nas probabilidades
 * ou nos alertas de qualidade. Fica guardado no navegador, junto do resultado
 * do módulo, e não vai para o link de compartilhamento.
 */
import { AP_QUESTIONS } from './data/questions/ap';
import { LIKERT_LABELS } from './data/questions/bigfive';
import { ENNEA_QUESTIONS } from './data/questions/eneagrama';
import { MBTI_QUESTIONS } from './data/questions/mbti';
import { AP_ASPECTS, positionsOf } from './scoring/ap';
import { MBTI_AXES, MBTI_VALUES } from './scoring/mbti';
import { permutations } from './scoring/stats';
import type { ApSummary, EnneaSummary, Instinct, MbtiSummary, ModuleId, StoredResult } from './types';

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

// ---------------------------------------------------------------- Comparação com o resultado

export interface AgainstItem {
  id: string;
  /** Frase ou situação do item, como aparece no teste. */
  text: string;
  /** O que a pessoa respondeu. */
  answer: string;
}

export interface DeclaredComparison {
  module: ModuleId;
  code: string;
  label: string;
  /** Chance do tipo do palpite segundo as respostas (0–1). */
  p: number;
  /** O palpite é o tipo mais provável (ou empata com ele). */
  agrees: boolean;
  /** Só no Eneagrama, quando o palpite inclui instinto. */
  instinct?: { inst: Instinct; p: number };
  /** Até 3 respostas que mais pesaram contra o palpite (vazio quando concorda). */
  against: AgainstItem[];
}

const MAX_AGAINST = 3;

/** Chance em texto, sem 0% nem 100%: arredondamento não é impossibilidade nem certeza. */
export function chanceText(p: number): string {
  const n = Math.round(p * 100);
  if (n < 1) return 'menos de 1%';
  if (n > 99) return 'mais de 99%';
  return `${n}%`;
}

interface Weighted extends AgainstItem {
  weight: number;
  order: number;
}

/** Maiores pesos primeiro; empate fica na ordem do questionário; só peso > 0. */
function pickTop(items: Weighted[]): AgainstItem[] {
  return items
    .filter((x) => x.weight > 0)
    .sort((x, y) => y.weight - x.weight || x.order - y.order)
    .slice(0, MAX_AGAINST)
    .map(({ id, text, answer }) => ({ id, text, answer }));
}

function mbtiAgainst(s: MbtiSummary, code: string, answers: StoredResult['answers']): AgainstItem[] {
  const out: Weighted[] = [];
  s.axes.forEach((axis, i) => {
    const mine = code[i];
    if (mine === axis.letter) return;
    const mineIsFirst = mine === axis.first;
    MBTI_QUESTIONS.forEach((q, order) => {
      if (q.axis !== axis.axis) return;
      const v = answers[q.id];
      const toFirst = MBTI_VALUES[v];
      out.push({
        id: q.id,
        text: v <= 1 ? q.a : q.b,
        answer: v === 0 || v === 3 ? 'com certeza' : 'mais para esta',
        weight: mineIsFirst ? -toFirst : toFirst,
        order,
      });
    });
  });
  return pickTop(out);
}

function enneaAgainst(s: EnneaSummary, type: number, answers: StoredResult['answers']): AgainstItem[] {
  const out: Weighted[] = [];
  ENNEA_QUESTIONS.forEach((q, order) => {
    const v = answers[q.id];
    const weight = q.target === type ? 3 - v : q.target === s.top ? v - 3 : 0;
    out.push({ id: q.id, text: q.text, answer: LIKERT_LABELS[v - 1], weight, order });
  });
  return pickTop(out);
}

function apAgainst(code: string, answers: StoredResult['answers']): AgainstItem[] {
  const pos = positionsOf(code);
  return pickTop(
    AP_QUESTIONS.map((q, order) => {
      const v = answers[q.id];
      return { id: q.id, text: q.prompt, answer: q.options[v - 1], weight: Math.abs(v - pos[q.aspect]), order };
    }),
  );
}

/**
 * Compara o palpite com o resultado. Só lê: não muda nada no resultado.
 * Devolve null sem palpite, com "Não sei" ou em módulo que não pergunta.
 */
export function declaredComparison(r: StoredResult): DeclaredComparison | null {
  const id = r.module;
  if (!isDeclarable(id)) return null;
  const code = sanitizeDeclared(id, r.declared);
  if (typeof code !== 'string') return null;
  const base = { module: id, code, label: declaredLabel(id, code) };

  if (id === 'mbti') {
    const s = r.summary as MbtiSummary;
    const p = s.ranking.find((x) => x.code === code)?.p ?? 0;
    const agrees = p >= s.ranking[0].p; // empate no 1º lugar também concorda
    return { ...base, p, agrees, against: agrees ? [] : mbtiAgainst(s, code, r.answers) };
  }
  if (id === 'eneagrama') {
    const s = r.summary as EnneaSummary;
    const type = Number(code.slice(-1));
    const p = s.types.find((t) => t.type === type)?.p ?? 0;
    const agrees = p >= Math.max(...s.types.map((t) => t.p));
    const inst = code.length > 1 ? (code.slice(0, -1) as Instinct) : null;
    const instinct = inst ? { inst, p: s.instincts.find((x) => x.inst === inst)?.p ?? 0 } : undefined;
    return {
      ...base,
      p,
      agrees,
      ...(instinct ? { instinct } : {}),
      against: agrees ? [] : enneaAgainst(s, type, r.answers),
    };
  }
  const s = r.summary as ApSummary;
  const p = s.ranking.find((x) => x.code === code)?.p ?? 0;
  const agrees = p >= s.ranking[0].p;
  return { ...base, p, agrees, against: agrees ? [] : apAgainst(code, r.answers) };
}
