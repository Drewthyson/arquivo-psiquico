/**
 * Palpite de tipo declarado ANTES de ver o resultado.
 *
 * Só serve para comparação: nunca entra na pontuação, nas probabilidades
 * ou nos alertas de qualidade. Fica guardado no navegador, junto do resultado
 * do módulo, e não vai para o link de compartilhamento.
 */
import { AP_QUESTIONS } from './data/questions/ap';
import { ENNEA_QUESTIONS } from './data/questions/eneagrama';
import { SOCIO_QUESTIONS } from './data/questions/socionics';
import { AP_ASPECTS } from './scoring/ap';
import { pullToward, UNSURE } from './scoring/pairs';
import { answerValue, elementWeights } from './scoring/socionics';
import { permutations } from './scoring/stats';
import { SOCIO_CODES } from './socionics';
import type {
  ApAspect,
  ApSummary,
  EnneaSummary,
  EnneaTarget,
  EnneaType,
  Instinct,
  ModuleId,
  PairQuestion,
  SocionicsSummary,
  StoredResult,
} from './types';

/** Módulos que perguntam o palpite. O Big Five não tem "tipo" para declarar. */
export const DECLARABLE: readonly ModuleId[] = ['eneagrama', 'socionics', 'ap'];

export function isDeclarable(id: ModuleId): boolean {
  return DECLARABLE.includes(id);
}

const ENNEA_TYPES = ['1', '2', '3', '4', '5', '6', '7', '8', '9'];
const INSTINCTS = ['sp', 'so', 'sx'];

const ENNEA_CODES: string[] = [...ENNEA_TYPES, ...INSTINCTS.flatMap((i) => ENNEA_TYPES.map((t) => i + t))];
const AP_CODES: string[] = permutations([...AP_ASPECTS]).map((p) => p.join(''));

const OPTIONS: Record<ModuleId, string[]> = {
  socionics: [...SOCIO_CODES],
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

/** Nome legível do palpite: "LSI", "VLFE", "Tipo 4" ou "Tipo 4 · sx". */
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

/** A situação completada pela frase escolhida, como a pessoa leu no teste. */
const sentence = (prompt: string, chosen: string) => `${prompt.replace(/…$/, '')} ${chosen}`;
const sureness = (sure: boolean) => (sure ? 'com certeza' : 'mais para esta');

/** Respostas que mais aproximaram do tipo do resultado e afastaram do palpite. */
function socioAgainst(s: SocionicsSummary, code: string, answers: StoredResult['answers']): AgainstItem[] {
  return pickTop(
    SOCIO_QUESTIONS.map((q, order) => {
      const v = answers[q.id];
      const top = elementWeights(s.top, q.half);
      const mine = elementWeights(code, q.half);
      const pull = top[q.a.el] - mine[q.a.el] - (top[q.b.el] - mine[q.b.el]);
      return {
        id: q.id,
        text: sentence(q.prompt, v <= 1 ? q.a.text : q.b.text),
        answer: sureness(v === 0 || v === 3),
        weight: answerValue(q.id, v, s.calibration) * pull,
        order,
      };
    }),
  );
}

/** Nos testes em pares: o quanto cada resposta puxou para o alvo do resultado e para longe do alvo do palpite. */
function pairsAgainst<T, Q extends PairQuestion<T>>(
  questions: readonly Q[],
  answers: StoredResult['answers'],
  targets: (q: Q) => { top: T; mine: T },
): AgainstItem[] {
  return pickTop(
    questions.map((q, order) => {
      const v = answers[q.id];
      const { top, mine } = targets(q);
      return {
        id: q.id,
        text: sentence(q.prompt, v < UNSURE ? q.a.text : q.b.text),
        answer: sureness(v === 0 || v === 4),
        weight: pullToward<T>(q, v, top) - pullToward<T>(q, v, mine),
        order,
      };
    }),
  );
}

function enneaAgainst(s: EnneaSummary, type: number, answers: StoredResult['answers']): AgainstItem[] {
  return pairsAgainst<EnneaTarget, (typeof ENNEA_QUESTIONS)[number]>(ENNEA_QUESTIONS, answers, () => ({
    top: s.top,
    mine: type as EnneaType,
  }));
}

/** Na Psicosofia, cada pergunta é de uma posição: compara a área que cada código põe nela. */
function apAgainst(s: ApSummary, code: string, answers: StoredResult['answers']): AgainstItem[] {
  return pairsAgainst<ApAspect, (typeof AP_QUESTIONS)[number]>(AP_QUESTIONS, answers, (q) => ({
    top: s.top[q.pos - 1] as ApAspect,
    mine: code[q.pos - 1] as ApAspect,
  }));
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

  if (id === 'socionics') {
    const s = r.summary as SocionicsSummary;
    const p = s.ranking.find((x) => x.code === code)?.p ?? 0;
    const agrees = p >= s.ranking[0].p; // empate no 1º lugar também concorda
    return { ...base, p, agrees, against: agrees ? [] : socioAgainst(s, code, r.answers) };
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
  return { ...base, p, agrees, against: agrees ? [] : apAgainst(s, code, r.answers) };
}
