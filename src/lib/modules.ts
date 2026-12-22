// Registro dos módulos de teste: metadados, itens na ordem de apresentação,
// validação das respostas e cálculo do resultado. Usado no navegador e na API.

import { AP_ORDER, AP_QUESTIONS } from './data/questions/ap';
import { BIGFIVE_QUESTIONS } from './data/questions/bigfive';
import { ENNEA_ORDER, ENNEA_QUESTIONS } from './data/questions/eneagrama';
import { SOCIO_ORDER, SOCIO_QUESTIONS } from './data/questions/socionics';
import { scoreAp } from './scoring/ap';
import { scoreBigFive } from './scoring/bigfive';
import { scoreEnneagram } from './scoring/eneagrama';
import { assessQuality } from './scoring/quality';
import { scoreSocionics } from './scoring/socionics';
import type { Answers, Basis, ModuleId, ModuleResult, QuizItem, SocioCalibration, SummaryByModule } from './types';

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

/** Do mais ao menos sustentado por evidência. */
export const MODULE_IDS: ModuleId[] = ['bigfive', 'eneagrama', 'socionics', 'ap'];

/** Testes que já existiram. Resultados deles podem aparecer em links, arquivos e navegadores antigos. */
export const RETIRED_MODULES: Record<string, string> = { mbti: 'MBTI' };

export const MODULES: Record<ModuleId, ModuleDef> = {
  socionics: {
    id: 'socionics',
    version: 'socionica-1',
    title: 'Teste de Sociônica',
    short: 'Sociônica',
    minutes: 8,
    basis: 'sem-validacao',
    blurb: '48 escolhas entre duas frases. Mede o que sai fácil para você e o que pesa mais, e estima a chance de cada um dos 16 tipos.',
    instructions:
      'Há dois tipos de pergunta. Em “sai mais fácil”, escolha o que você faz com menos esforço, mesmo sem dar muita importância. Em “pesa mais”, escolha o que faz mais falta para você, mesmo que não seja o seu forte. As duas frases são boas: não existe lado certo.',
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
    case 'socionics': {
      const byId = new Map(SOCIO_QUESTIONS.map((q) => [q.id, q]));
      return SOCIO_ORDER.map((qid) => {
        const q = byId.get(qid)!;
        return { kind: 'bipolar' as const, id: q.id, prompt: q.prompt, a: q.a.text, b: q.b.text };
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
  socionics: [0, 3],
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

export function scoreModule<M extends ModuleId>(
  id: M,
  answers: Answers,
  calibration: SocioCalibration | null = null,
): SummaryByModule[M] {
  switch (id) {
    case 'socionics':
      return scoreSocionics(answers, calibration) as SummaryByModule[M];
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

/** Calcula resultado + qualidade a partir das respostas brutas. A calibração só vale para a Sociônica. */
export function buildResult<M extends ModuleId>(
  id: M,
  answers: Answers,
  picks: Record<string, number>,
  times: Record<string, number>,
  completedAt = new Date().toISOString(),
  calibration: SocioCalibration | null = null,
): ModuleResult<M> {
  const summary = scoreModule(id, answers, calibration);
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
