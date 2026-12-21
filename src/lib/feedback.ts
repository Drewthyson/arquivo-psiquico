import { isModuleId } from './modules';
import type { ModuleId } from './types';

export type Rating = 'bateu' | 'parcial' | 'nao';

const RATINGS = new Set<string>(['bateu', 'parcial', 'nao']);

/** Linha da tabela `feedback` (sem `app_version`, que a rota acrescenta). */
export interface FeedbackRow {
  module: ModuleId;
  result_code: string | null;
  rating: Rating;
  self_type: string | null;
  /** true = o tipo enviado é o palpite declarado antes do resultado, sem edição. */
  self_type_before: boolean | null;
  comment: string | null;
}

/** Remove caracteres de controle e limita o tamanho. */
function clean(x: unknown, max: number): string | null {
  if (typeof x !== 'string') return null;
  // eslint-disable-next-line no-control-regex
  const s = x.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '').trim().slice(0, max);
  return s.length ? s : null;
}

/** Valida o corpo enviado pela caixa de retorno. */
export function parseFeedback(body: unknown): { ok: true; row: FeedbackRow } | { ok: false; error: string } {
  const b = (body ?? {}) as Record<string, unknown>;
  if (!isModuleId(b.module)) return { ok: false, error: 'Módulo inválido.' };
  if (typeof b.rating !== 'string' || !RATINGS.has(b.rating)) return { ok: false, error: 'Avaliação inválida.' };
  if (b.selfTypeBefore !== undefined && typeof b.selfTypeBefore !== 'boolean') {
    return { ok: false, error: 'Campo inválido.' };
  }
  const selfType = clean(b.selfType, 40);
  return {
    ok: true,
    row: {
      module: b.module,
      result_code: clean(b.code, 60),
      rating: b.rating as Rating,
      self_type: selfType,
      self_type_before: selfType !== null && typeof b.selfTypeBefore === 'boolean' ? b.selfTypeBefore : null,
      comment: clean(b.comment, 500),
    },
  };
}
