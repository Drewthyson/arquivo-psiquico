import { choiceOptions, isContestModule, isContestPart } from './contest';
import type { ContestModule, ContestPart } from './contest';
import { getItems } from './modules';

/** Linha da tabela `contests` (sem `app_version`, que a rota acrescenta). Nunca leva o motivo. */
export interface ContestRow {
  module: ContestModule;
  part: ContestPart;
  official_code: string;
  chosen_code: string;
  revised_count: number;
}

/** Valida o corpo do envio anônimo: só módulo, parte, códigos e contagem. Outras chaves são ignoradas. */
export function parseContest(body: unknown): { ok: true; row: ContestRow } | { ok: false; error: string } {
  const b = (body ?? {}) as Record<string, unknown>;
  if (!isContestModule(b.module)) return { ok: false, error: 'Módulo inválido.' };
  const module = b.module;
  if (!isContestPart(module, b.part)) return { ok: false, error: 'Parte inválida.' };
  const options = choiceOptions(module);
  if (typeof b.official !== 'string' || !options.includes(b.official)) {
    return { ok: false, error: 'Resultado inválido.' };
  }
  if (typeof b.chosen !== 'string' || !options.includes(b.chosen) || b.chosen === b.official) {
    return { ok: false, error: 'Escolha inválida.' };
  }
  const revised = b.revised;
  if (
    typeof revised !== 'number' ||
    !Number.isInteger(revised) ||
    revised < 0 ||
    revised > getItems(module).length
  ) {
    return { ok: false, error: 'Contagem inválida.' };
  }
  return {
    ok: true,
    row: { module, part: b.part, official_code: b.official, chosen_code: b.chosen, revised_count: revised },
  };
}
