/**
 * Contestação de uma parte do resultado.
 *
 * Primeiro a pessoa revisa as respostas que mais empurraram para aquela parte (com prévia
 * antes de salvar); como último recurso, marca o próprio tipo. O resultado oficial nunca é
 * apagado: a escolha aparece sempre ao lado dele, com o oficial riscado.
 *
 * Tudo aqui é puro: não lê nem grava nada. O motivo (`reason`) fica só no navegador.
 */
import { declaredOptions } from './declared';
import { BIPOLAR_LABELS } from './data/labels-quiz';
import { AP_QUESTIONS } from './data/questions/ap';
import { LIKERT_LABELS } from './data/questions/bigfive';
import { ENNEA_QUESTIONS } from './data/questions/eneagrama';
import { SOCIO_QUESTIONS } from './data/questions/socionics';
import { leiturasFor, leituraSummaries, topsOf, type Leitura, type LeituraSystem } from './leituras';
import { buildResult, getItems, validateAnswers } from './modules';
import { positionsOf } from './scoring/ap';
import { answerValue, elementWeights } from './scoring/socionics';
import { mbtiOf } from './socionics';
import type {
  Answers,
  ApSummary,
  ContestModule,
  ContestPart,
  EnneaSummary,
  ModuleId,
  ModuleResult,
  QuizItem,
  ResultsMap,
  SocioCalibration,
  SocionicsSummary,
  StoredResult,
} from './types';

export type { ContestModule, ContestPart };

export const CONTEST_PARTS: Record<ContestModule, readonly ContestPart[]> = {
  eneagrama: ['tipo', 'instinto'],
  socionics: ['tipo'],
  ap: ['ordem'],
};

/** Máximo de respostas na lista de revisão. */
export const MAX_TOWARD = 6;
/** Máximo de caracteres do motivo. */
export const MAX_REASON = 200;

const CONTEST_MODULES = Object.keys(CONTEST_PARTS) as ContestModule[];
const INSTINCTS = ['sp', 'so', 'sx'];

export function isContestModule(id: unknown): id is ContestModule {
  return typeof id === 'string' && (CONTEST_MODULES as string[]).includes(id);
}

export function isContestPart(module: ContestModule, part: unknown): part is ContestPart {
  return typeof part === 'string' && (CONTEST_PARTS[module] as readonly string[]).includes(part);
}

/** Códigos aceitos como escolha: sempre completos (no Eneagrama, instinto + tipo). */
export function choiceOptions(module: ContestModule): string[] {
  const all = declaredOptions(module);
  return module === 'eneagrama' ? all.filter((c) => c.length === 3) : all;
}

// ---------------------------------------------------------------- Resultado oficial

/** Código completo do resultado oficial: "LSI", "sp8" ou "VLEF". Vazio fora dos módulos contestáveis. */
export function officialCode(r: ModuleResult): string {
  switch (r.module) {
    case 'socionics':
      return (r.summary as SocionicsSummary).top;
    case 'eneagrama':
      return (r.summary as EnneaSummary).subtype.code;
    case 'ap':
      return (r.summary as ApSummary).top;
    default:
      return '';
  }
}

/** Valor oficial da parte e a chance dele: "LSI" 0,71 · "Tipo 5" · "sx" · "VLEF". */
export function partValue(r: ModuleResult, part: ContestPart): { label: string; p: number } {
  if (r.module === 'eneagrama') {
    const s = r.summary as EnneaSummary;
    if (part === 'instinto') return { label: s.instincts[0].inst, p: s.instincts[0].p };
    return { label: `Tipo ${s.top}`, p: s.topP };
  }
  const s = r.summary as ApSummary | SocionicsSummary;
  return { label: s.top, p: s.topP };
}

// ---------------------------------------------------------------- Respostas da parte

export interface ReviewItem {
  id: string;
  kind: QuizItem['kind'];
  prompt: string;
  options: { value: number; label: string }[];
  answer: number;
  /** Quanto a resposta empurra para o resultado oficial (maior = mais). */
  weight: number;
}

function optionsOf(item: QuizItem): { value: number; label: string }[] {
  if (item.kind === 'bipolar') {
    return BIPOLAR_LABELS.map(([label, side], value) => ({
      value,
      label: `${label}: ${side === 'A' ? item.a : item.b}`,
    }));
  }
  if (item.kind === 'likert') return LIKERT_LABELS.map((label, i) => ({ value: i + 1, label }));
  return item.options.map((o) => ({ value: o.value, label: o.text }));
}

/** Peso de cada pergunta da parte (undefined = a pergunta não pertence à parte). */
function weightFn(r: StoredResult, part: ContestPart): ((id: string, v: number) => number | undefined) | null {
  const official = officialCode(r);
  if (r.module === 'socionics' && part === 'tipo') {
    const { calibration } = r.summary as SocionicsSummary;
    const w = { forca: elementWeights(official, 'forca'), valor: elementWeights(official, 'valor') };
    const byId = new Map(SOCIO_QUESTIONS.map((x) => [x.id, x]));
    return (id, v) => {
      const q = byId.get(id);
      return q ? answerValue(id, v, calibration) * (w[q.half][q.a.el] - w[q.half][q.b.el]) : undefined;
    };
  }
  if (r.module === 'eneagrama') {
    const targets = new Map(ENNEA_QUESTIONS.map((x) => [x.id, x.target]));
    if (part === 'tipo') {
      const type = Number(official.slice(-1));
      return (id, v) => {
        const t = targets.get(id);
        if (typeof t !== 'number') return undefined;
        return t === type ? v - 3 : 3 - v;
      };
    }
    if (part === 'instinto') {
      const inst = official.slice(0, -1);
      return (id, v) => {
        const t = targets.get(id);
        if (typeof t !== 'string') return undefined;
        return t === inst ? v - 3 : 3 - v;
      };
    }
    return null;
  }
  if (r.module === 'ap' && part === 'ordem') {
    const pos = positionsOf(official);
    const aspects = new Map(AP_QUESTIONS.map((x) => [x.id, x.aspect]));
    return (id, v) => {
      const a = aspects.get(id);
      return a ? 4 - Math.abs(v - pos[a]) : undefined;
    };
  }
  return null;
}

/** Todas as perguntas da parte, na ordem do questionário, com o peso de cada resposta. */
export function partItems(r: StoredResult, part: ContestPart): ReviewItem[] {
  const weigh = weightFn(r, part);
  if (!weigh) return [];
  const out: ReviewItem[] = [];
  for (const item of getItems(r.module)) {
    const answer = r.answers[item.id];
    const weight = weigh(item.id, answer);
    if (weight === undefined) continue;
    out.push({
      id: item.id,
      kind: item.kind,
      prompt: item.kind === 'likert' ? item.text : item.prompt,
      options: optionsOf(item),
      answer,
      weight,
    });
  }
  return out;
}

/** Até `max` respostas que mais empurraram para o oficial; só peso > 0, empate na ordem do questionário. */
export function towardItems(r: StoredResult, part: ContestPart, max = MAX_TOWARD): ReviewItem[] {
  return partItems(r, part)
    .map((item, order) => ({ item, order }))
    .filter((x) => x.item.weight > 0)
    .sort((x, y) => y.item.weight - x.item.weight || x.order - y.order)
    .slice(0, max)
    .map((x) => x.item);
}

/** Posição da opção na tela de revisão, que mostra as opções na ordem natural. */
export function naturalPick(kind: QuizItem['kind'], value: number): number {
  return kind === 'bipolar' ? value : value - 1;
}

// ---------------------------------------------------------------- Prévia e revisão

/** Só as edições de perguntas que existem, com valor inteiro dentro da faixa do módulo. */
function validEdits(module: ModuleId, edits: Answers): Answers {
  const out: Answers = {};
  const items = new Map(getItems(module).map((i) => [i.id, i]));
  for (const [id, v] of Object.entries(edits ?? {})) {
    const item = items.get(id);
    if (!item || typeof v !== 'number' || !Number.isInteger(v)) continue;
    const values = optionsOf(item).map((o) => o.value);
    if (v >= Math.min(...values) && v <= Math.max(...values)) out[id] = v;
  }
  return out;
}

/** Recalcula o resultado com as edições por cima das respostas. Não muda nada do original. */
export function previewResult<M extends ModuleId>(r: StoredResult<M>, edits: Answers): StoredResult<M> {
  const ok = validEdits(r.module, edits);
  const answers = { ...r.answers, ...ok };
  const picks = { ...r.picks };
  const kinds = new Map(getItems(r.module).map((i) => [i.id, i.kind]));
  for (const [id, v] of Object.entries(ok)) picks[id] = naturalPick(kinds.get(id)!, v);
  // Prévia e revisão usam a calibração do resultado que a pessoa está vendo.
  const calibration = r.module === 'socionics' ? (r.summary as SocionicsSummary).calibration : null;
  const built = buildResult(r.module, answers, picks, r.times, r.completedAt, calibration);
  return { ...r, ...built, answers, picks };
}

/** Quantas perguntas têm resposta diferente da original. */
export function revisedCount(first: Answers, now: Answers): number {
  return Object.keys(now).filter((id) => now[id] !== first[id]).length;
}

/** Salva a revisão. Se o novo oficial for igual à escolha, a escolha cai (`droppedChoice`). */
export function withRevision<M extends ModuleId>(
  r: StoredResult<M>,
  edits: Answers,
  now: string,
): { result: StoredResult<M>; droppedChoice: boolean } {
  const first = r.firstAnswers ?? r.answers;
  const next = previewResult(r, edits);
  const count = revisedCount(first, next.answers);
  const { revised: _revised, firstAnswers: _first, choice, ...rest } = next;
  const result: StoredResult<M> = { ...rest };
  if (count > 0) {
    result.revised = { count, at: now };
    result.firstAnswers = first;
  }
  const droppedChoice = !!choice && choice.code === officialCode(next);
  if (choice && !droppedChoice) result.choice = choice;
  return { result, droppedChoice };
}

// ---------------------------------------------------------------- Escolha

/** Monta o código completo da escolha a partir da base e do que a pessoa marcou na parte. */
export function composeChoice(module: ContestModule, part: ContestPart, base: string, picked: string): string {
  if (module !== 'eneagrama') return picked;
  return part === 'tipo' ? base.slice(0, -1) + picked : picked + base.slice(-1);
}

/** Base para compor: a escolha que já existe ou, sem ela, o oficial. */
export function choiceBase(r: StoredResult): string {
  return r.choice?.code ?? officialCode(r);
}

/** Vizinhos pelas respostas, com chance: no máximo 3, sempre códigos completos e nunca o oficial. */
export function neighborsForPart(r: StoredResult, part: ContestPart): { code: string; p: number }[] {
  const official = officialCode(r);
  let out: { code: string; p: number }[] = [];
  if (r.module === 'eneagrama') {
    const s = r.summary as EnneaSummary;
    const base = choiceBase(r);
    if (part === 'tipo') {
      out = s.types
        .sort((a, b) => b.p - a.p)
        .map((t) => ({ code: composeChoice('eneagrama', 'tipo', base, String(t.type)), p: t.p }));
    } else {
      out = s.instincts
        .filter((i) => i.inst !== s.instincts[0].inst)
        .sort((a, b) => b.p - a.p)
        .map((i) => ({ code: composeChoice('eneagrama', 'instinto', base, i.inst), p: i.p }));
    }
  } else if (r.module === 'ap' || r.module === 'socionics') {
    out = (r.summary as ApSummary | SocionicsSummary).ranking.slice(1);
  }
  return out
    .filter((x) => x.code !== official)
    .slice(0, 3)
    .map((x) => ({ code: x.code, p: x.p }));
}

/**
 * Códigos que a pessoa pode marcar na parte, sem o oficial. No Eneagrama a parte manda:
 * contestar o tipo troca só o número (com o instinto da base); contestar o instinto, só o instinto.
 */
export function otherOptions(r: StoredResult, part: ContestPart): string[] {
  if (!isContestModule(r.module)) return [];
  const official = officialCode(r);
  if (r.module !== 'eneagrama') return choiceOptions(r.module).filter((c) => c !== official);
  const base = choiceBase(r);
  const current = r.choice?.code;
  const picks = part === 'tipo' ? Array.from({ length: 9 }, (_, i) => String(i + 1)) : INSTINCTS;
  return picks
    .map((p) => composeChoice('eneagrama', part, base, p))
    .filter((c) => c !== official && c !== current);
}

/** Sistema das leituras que corresponde ao módulo: a Sociônica entra pelo equivalente do MBTI. */
function leituraSystem(module: ContestModule): LeituraSystem {
  return module === 'socionics' ? 'mbti' : module;
}

/** Código que as leituras olham: "sp8" vira "8" e "LSI" vira "ISTP". */
function leituraCode(module: ContestModule, code: string): string {
  if (module === 'socionics') return mbtiOf(code);
  return module === 'eneagrama' ? code.slice(-1) : code;
}

/** Leituras da comunidade que tocam o oficial ou algum vizinho (trocando só este módulo), sem repetir. */
export function contestLeituras(
  results: ResultsMap,
  module: ContestModule,
  neighbors: readonly { code: string; p: number }[],
  list?: readonly Leitura[],
): Leitura[] {
  const tops = topsOf(leituraSummaries(results));
  const seen = new Set<string>();
  const out: Leitura[] = [];
  const variants = [tops, ...neighbors.map((n) => ({ ...tops, [leituraSystem(module)]: leituraCode(module, n.code) }))];
  for (const t of variants) {
    for (const l of leiturasFor(t, list)) {
      if (seen.has(l.id)) continue;
      seen.add(l.id);
      out.push(l);
    }
  }
  return out;
}

function cleanReason(raw: string): string {
  // eslint-disable-next-line no-control-regex
  return raw.replace(/[\u0000-\u001f\u007f-\u009f]/g, '').trim().slice(0, MAX_REASON);
}

/** Marca a escolha. Devolve null se a parte, o código ou a diferença para o oficial não valerem. */
export function withChoice<M extends ModuleId>(
  r: StoredResult<M>,
  part: ContestPart,
  code: string,
  reason: string,
  now: string,
): StoredResult<M> | null {
  if (!isContestModule(r.module) || !isContestPart(r.module, part)) return null;
  if (!choiceOptions(r.module).includes(code) || code === officialCode(r)) return null;
  const clean = cleanReason(typeof reason === 'string' ? reason : '');
  return { ...r, choice: { part, code, ...(clean ? { reason: clean } : {}), at: now } };
}

export function withoutChoice<M extends ModuleId>(r: StoredResult<M>): StoredResult<M> {
  const { choice: _choice, ...rest } = r;
  return rest;
}

// ---------------------------------------------------------------- Validação de fora (navegador, arquivo)

function isDate(v: unknown): v is string {
  return typeof v === 'string' && !Number.isNaN(Date.parse(v));
}

/**
 * Valida os campos de contestação lidos de fora. Cada campo ruim é descartado sozinho;
 * nunca lança. `answers` e `calibration` são as atuais, de onde sai o oficial para comparar.
 */
export function sanitizeContestFields(
  id: ModuleId,
  raw: Partial<StoredResult>,
  answers: Answers,
  calibration: SocioCalibration | null = null,
): Pick<StoredResult, 'revised' | 'firstAnswers' | 'choice'> {
  const out: Pick<StoredResult, 'revised' | 'firstAnswers' | 'choice'> = {};
  if (!isContestModule(id) || !raw || typeof raw !== 'object') return out;

  const rv = raw.revised as { count?: unknown; at?: unknown } | undefined;
  if (
    rv &&
    typeof rv === 'object' &&
    typeof rv.count === 'number' &&
    Number.isInteger(rv.count) &&
    rv.count >= 1 &&
    rv.count <= getItems(id).length &&
    isDate(rv.at)
  ) {
    // Sem as primeiras respostas válidas a contagem não tem de onde partir: cai junto.
    if (validateAnswers(id, raw.firstAnswers) === null) {
      out.revised = { count: rv.count, at: rv.at };
      out.firstAnswers = { ...(raw.firstAnswers as Answers) };
    }
  }

  const ch = raw.choice as { part?: unknown; code?: unknown; reason?: unknown; at?: unknown } | undefined;
  if (
    ch &&
    typeof ch === 'object' &&
    isContestPart(id, ch.part) &&
    typeof ch.code === 'string' &&
    choiceOptions(id).includes(ch.code) &&
    isDate(ch.at) &&
    (ch.reason === undefined || (typeof ch.reason === 'string' && ch.reason.length <= MAX_REASON)) &&
    validateAnswers(id, answers) === null &&
    ch.code !== officialCode(buildResult(id, answers, {}, {}, undefined, calibration))
  ) {
    out.choice = {
      part: ch.part,
      code: ch.code,
      ...(typeof ch.reason === 'string' && ch.reason ? { reason: ch.reason } : {}),
      at: ch.at,
    };
  }
  return out;
}

// ---------------------------------------------------------------- Leituras e envio

/**
 * Escolha que entra na linha à parte das leituras: a do primeiro módulo com escolha (Sociônica, Eneagrama,
 * Psicosofia) que muda de fato o que as leituras olham. No Eneagrama as leituras olham só o tipo;
 * escolher só o instinto repetiria as leituras oficiais, então esse módulo é pulado.
 */
export function choiceTopsOf(results: ResultsMap): { system: LeituraSystem; code: string } | null {
  for (const id of ['socionics', 'eneagrama', 'ap'] as const) {
    const r = results[id] as StoredResult | undefined;
    const code = r?.choice?.code;
    if (!r || !code) continue;
    const reading = leituraCode(id, code);
    if (reading === leituraCode(id, officialCode(r))) continue;
    return { system: leituraSystem(id), code: reading };
  }
  return null;
}

/** Corpo do envio anônimo: só módulo, parte, códigos e contagem. O motivo nunca sai do navegador. */
export function contestPayload(
  r: StoredResult,
  part: ContestPart,
  chosen: string,
): { module: ContestModule; part: ContestPart; official: string; chosen: string; revised: number } {
  return { module: r.module as ContestModule, part, official: officialCode(r), chosen, revised: r.revised?.count ?? 0 };
}

// ---------------------------------------------------------------- Link

export type ShareChoices = Partial<
  Record<ContestModule, { revised: number; choice: { part: ContestPart; code: string } | null }>
>;

/** O que vai no link: só contagem e escolha. Nunca o motivo nem as respostas antigas. */
export function shareChoices(results: ResultsMap): ShareChoices {
  const out: ShareChoices = {};
  for (const id of CONTEST_MODULES) {
    const r = results[id] as StoredResult | undefined;
    if (!r) continue;
    const revised = r.revised?.count ?? 0;
    if (revised <= 0 && !r.choice) continue;
    out[id] = { revised, choice: r.choice ? { part: r.choice.part, code: r.choice.code } : null };
  }
  return out;
}
