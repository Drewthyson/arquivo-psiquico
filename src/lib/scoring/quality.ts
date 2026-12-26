import type { ModuleId, QualityFlag, QualityReport, SummaryByModule } from '../types';
import { median } from './stats';

/** Tempo mediano mínimo por item (ms) abaixo do qual as respostas parecem apressadas. */
const MIN_MEDIAN_MS: Record<ModuleId, number> = {
  socionics: 1800,
  bigfive: 1100,
  eneagrama: 1800,
  ap: 2200,
};

interface QualityInput<M extends ModuleId> {
  module: M;
  /** IDs na ordem em que foram apresentados. */
  order: string[];
  /** Índice do botão escolhido na tela (para detectar "sempre o mesmo botão"). */
  picks: Record<string, number>;
  times: Record<string, number>;
  summary: SummaryByModule[M];
}

function longestRun(values: number[]): number {
  let best = 0;
  let run = 0;
  let prev: number | null = null;
  for (const v of values) {
    run = v === prev ? run + 1 : 1;
    prev = v;
    if (run > best) best = run;
  }
  return best;
}

export function assessQuality<M extends ModuleId>(input: QualityInput<M>): QualityReport {
  const flags: QualityFlag[] = [];
  const { module, order, picks, times } = input;

  // 1) Velocidade
  const ts = order.map((id) => times[id]).filter((t): t is number => typeof t === 'number' && t > 0);
  const medianMs = ts.length >= order.length * 0.8 ? median(ts) : null;
  if (medianMs !== null) {
    const min = MIN_MEDIAN_MS[module];
    if (medianMs < min * 0.6) {
      flags.push({
        code: 'muito-rapido',
        level: 'grave',
        message: `Respostas muito rápidas (mediana de ${(medianMs / 1000).toLocaleString('pt-BR', { maximumFractionDigits: 1 })} s por pergunta). Dá tempo de ler a pergunta inteira?`,
      });
    } else if (medianMs < min) {
      flags.push({
        code: 'rapido',
        level: 'atencao',
        message: `Respostas rápidas (mediana de ${(medianMs / 1000).toLocaleString('pt-BR', { maximumFractionDigits: 1 })} s por pergunta). Vale conferir se você leu todas com calma.`,
      });
    }
  }

  // 2) Padrão repetitivo (mesmo botão na tela)
  const seq = order.map((id) => picks[id]).filter((p): p is number => typeof p === 'number');
  if (seq.length === order.length && seq.length > 0) {
    const freq = new Map<number, number>();
    for (const p of seq) freq.set(p, (freq.get(p) ?? 0) + 1);
    const maxShare = Math.max(...freq.values()) / seq.length;
    const run = longestRun(seq);
    if (maxShare >= 0.85 || run >= Math.max(10, Math.ceil(seq.length * 0.4))) {
      flags.push({
        code: 'repetitivo',
        level: 'grave',
        message: 'Quase todas as respostas foram no mesmo botão. Isso costuma indicar respostas no automático.',
      });
    }
  }

  // 3) Sinais específicos de cada módulo
  if (module === 'bigfive') {
    const s = input.summary as SummaryByModule['bigfive'];
    if (Math.abs(s.acquiescence) > 0.75) {
      flags.push({
        code: 'aquiescencia',
        level: 'atencao',
        message:
          s.acquiescence > 0
            ? 'Você concordou tanto com frases quanto com o oposto delas (ex.: “falo muito” e “não falo muito”). Isso puxa os resultados para o meio.'
            : 'Você discordou tanto de frases quanto do oposto delas. Isso puxa os resultados para o meio.',
      });
    }
  }
  if (module === 'eneagrama') {
    const s = input.summary as SummaryByModule['eneagrama'];
    if (s.unsure >= 0.4) {
      flags.push({
        code: 'pouca-diferenciacao',
        level: 'atencao',
        message: 'Você marcou “Não sei” em boa parte dos pares, então o resultado se apoia em poucas respostas. Se um lado pesar um pouco mais, marque “Mais para”.',
      });
    }
  }
  if (module === 'ap') {
    const s = input.summary as SummaryByModule['ap'];
    if (s.desirability >= 0.85) {
      flags.push({
        code: 'autoimagem',
        level: 'atencao',
        message:
          'Quase todas as escolhas foram as opções mais “confiantes”. Na Psicosofia todo mundo tem um aspecto inseguro e um despreocupado — releia pensando nos seus pontos fracos reais.',
      });
    }
  }

  const level: QualityReport['level'] = flags.some((f) => f.level === 'grave')
    ? 'baixa'
    : flags.some((f) => f.level === 'atencao')
      ? 'atencao'
      : 'ok';

  return { level, flags, medianMs: medianMs === null ? null : Math.round(medianMs) };
}
