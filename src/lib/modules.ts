// Registro dos módulos de teste: metadados, itens na ordem de apresentação,
// validação das respostas e cálculo do resultado. Usado no navegador e na API.

import { AP_ORDER, AP_QUESTIONS } from './data/questions/ap';
import { BIGFIVE_QUESTIONS } from './data/questions/bigfive';
import { ENNEA_ORDER, ENNEA_QUESTIONS } from './data/questions/eneagrama';
import { MBTI_ORDER, MBTI_QUESTIONS } from './data/questions/mbti';
import { scoreAp } from './scoring/ap';
import { scoreBigFive } from './scoring/bigfive';
import { scoreEnneagram } from './scoring/eneagrama';
import { scoreMbti } from './scoring/mbti';
import { assessQuality } from './scoring/quality';
import type { Answers, Basis, ModuleId, ModuleResult, QuizItem, SummaryByModule } from './types';

export interface ModuleDef {
  id: ModuleId;
  /** Muda sempre que perguntas ou cálculo mudarem — invalida progresso antigo. */
  version: string;
  title: string;
  short: string;
  minutes: number;
  basis: Basis;
  blurb: string;
  instructions: string;
  kind: QuizItem['kind'];
}

export const MODULE_IDS: ModuleId[] = ['bigfive', 'mbti', 'eneagrama', 'ap'];

export const MODULES: Record<ModuleId, ModuleDef> = {
  mbti: {
    id: 'mbti',
    version: 'mbti-1',
    title: 'Tipo junguiano (MBTI)',
    short: 'MBTI',
    minutes: 5,
    basis: 'parcial',
    blurb: '32 escolhas entre duas frases. Mede as quatro preferências (E/I, S/N, T/F, J/P) e a chance de cada um dos 16 tipos.',
    instructions:
      'Escolha a frase que mais combina com você no dia a dia — não no trabalho ideal nem em quem você gostaria de ser. Os dois lados são igualmente válidos.',
    kind: 'bipolar',
  },
  bigfive: {
    id: 'bigfive',
    version: 'ipip50-1',
    title: 'Big Five (IPIP-50)',
    short: 'Big Five',
    minutes: 6,
    basis: 'consolidada',
    blurb: '50 frases do IPIP, de domínio público. É o modelo com mais evidência científica deste site (selo A).',
    instructions:
      'Diga o quanto cada frase descreve como você é hoje, em geral — não como gostaria de ser. Compare-se com pessoas da sua faixa de idade.',
    kind: 'likert',
  },
  eneagrama: {
    id: 'eneagrama',
    version: 'enea-1',
    title: 'Eneagrama + Instintos',
    short: 'Eneagrama',
    minutes: 6,
    basis: 'limitada',
    blurb: '48 frases sobre motivações, medos e prioridades. Estima tipo, asa, instinto dominante e subtipo.',
    instructions:
      'Pense no motivo por trás do que você faz, não só no comportamento. Use as pontas da escala quando a frase for muito (ou nada) a sua cara.',
    kind: 'likert',
  },
  ap: {
    id: 'ap',
    version: 'ap-1',
    title: 'Psicosofia (AP)',
    short: 'Psicosofia',
    minutes: 4,
    basis: 'sem-validacao',
    blurb: '16 situações com 4 reações cada. Estima a ordem de Vontade, Lógica, Emoção e Física.',
    instructions:
      'Escolha a reação mais honesta, mesmo que não seja a mais bonita. Todo mundo tem áreas de segurança e áreas sensíveis.',
    kind: 'choice',
  },
};

export function isModuleId(x: unknown): x is ModuleId {
  return typeof x === 'string' && (MODULE_IDS as string[]).includes(x);
}

/** Itens do módulo na ordem de apresentação. */
export function getItems(id: ModuleId): QuizItem[] {
  switch (id) {
    case 'mbti': {
      const byId = new Map(MBTI_QUESTIONS.map((q) => [q.id, q]));
      return MBTI_ORDER.map((qid) => {
        const q = byId.get(qid)!;
        return { kind: 'bipolar' as const, id: q.id, prompt: q.prompt, a: q.a, b: q.b };
      });
    }
    case 'bigfive':
      return BIGFIVE_QUESTIONS.map((q) => ({ kind: 'likert' as const, id: q.id, text: q.text }));
    case 'eneagrama': {
      const byId = new Map(ENNEA_QUESTIONS.map((q) => [q.id, q]));
      return ENNEA_ORDER.map((qid) => {
        const q = byId.get(qid)!;
        return { kind: 'likert' as const, id: q.id, text: q.text };
      });
    }
    case 'ap': {
      const byId = new Map(AP_QUESTIONS.map((q) => [q.id, q]));
      return AP_ORDER.map((qid) => {
        const q = byId.get(qid)!;
        return {
          kind: 'choice' as const,
          id: q.id,
          prompt: q.prompt,
          options: q.options.map((text, i) => ({ value: i + 1, text })),
        };
      });
    }
  }
}

const VALID_RANGE: Record<ModuleId, [number, number]> = {
  mbti: [0, 3],
  bigfive: [1, 5],
  eneagrama: [1, 5],
  ap: [1, 4],
};

/** Retorna uma mensagem de erro, ou null se as respostas estiverem completas e válidas. */
export function validateAnswers(id: ModuleId, answers: unknown): string | null {
  if (!answers || typeof answers !== 'object' || Array.isArray(answers)) return 'Respostas em formato inválido.';
  const rec = answers as Record<string, unknown>;
  const items = getItems(id);
  const [lo, hi] = VALID_RANGE[id];
  for (const item of items) {
    const v = rec[item.id];
    if (typeof v !== 'number' || !Number.isInteger(v) || v < lo || v > hi) {
      return `Resposta ausente ou inválida na pergunta ${item.id}.`;
    }
  }
  const known = new Set(items.map((i) => i.id));
  for (const key of Object.keys(rec)) {
    if (!known.has(key)) return `Pergunta desconhecida: ${key}.`;
  }
  return null;
}

export function scoreModule<M extends ModuleId>(id: M, answers: Answers): SummaryByModule[M] {
  switch (id) {
    case 'mbti':
      return scoreMbti(answers) as SummaryByModule[M];
    case 'bigfive':
      return scoreBigFive(answers) as SummaryByModule[M];
    case 'eneagrama':
      return scoreEnneagram(answers) as SummaryByModule[M];
    case 'ap':
      return scoreAp(answers) as SummaryByModule[M];
    default:
      throw new Error(`Módulo desconhecido: ${String(id)}`);
  }
}

/** Calcula resultado + qualidade a partir das respostas brutas. */
export function buildResult<M extends ModuleId>(
  id: M,
  answers: Answers,
  picks: Record<string, number>,
  times: Record<string, number>,
  completedAt = new Date().toISOString(),
): ModuleResult<M> {
  const summary = scoreModule(id, answers);
  const order = getItems(id).map((i) => i.id);
  const quality = assessQuality({ module: id, order, picks, times, summary });
  return { module: id, version: MODULES[id].version, completedAt, summary, quality };
}

/** Sanitiza mapas auxiliares (picks/times) vindos do navegador ou da rede. */
export function sanitizeNumberMap(id: ModuleId, input: unknown, max: number): Record<string, number> {
  const out: Record<string, number> = {};
  if (!input || typeof input !== 'object' || Array.isArray(input)) return out;
  const known = new Set(getItems(id).map((i) => i.id));
  for (const [k, v] of Object.entries(input as Record<string, unknown>)) {
    if (known.has(k) && typeof v === 'number' && Number.isFinite(v) && v >= 0 && v <= max) out[k] = v;
  }
  return out;
}
