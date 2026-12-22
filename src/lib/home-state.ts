import { MODULE_IDS } from './modules';
import type { ModuleId } from './types';

export interface ModuleStatus {
  /** Respostas do questionário em andamento (0 quando não há nada em andamento). */
  answered: number;
  total: number;
  completedAt: string | null;
}

export type StatusMap = Record<ModuleId, ModuleStatus>;

/** Quantos testes têm resultado pronto. Refazer um teste não desfaz o resultado anterior. */
export function completedCount(s: StatusMap | null): number {
  return s ? MODULE_IDS.filter((id) => s[id].completedAt).length : 0;
}

/** Botão principal da capa. `null` = ainda não lemos o navegador. */
export function homeAction(s: StatusMap | null): { label: string; href: string } {
  if (!s) return { label: 'Começar testes', href: `/teste/${MODULE_IDS[0]}` };
  const running = MODULE_IDS.find((id) => s[id].answered > 0);
  if (running) return { label: 'Continuar testes', href: `/teste/${running}` };
  const missing = MODULE_IDS.find((id) => !s[id].completedAt);
  if (!missing) return { label: 'Ver meu dossiê', href: '/resultado' };
  return { label: completedCount(s) ? 'Continuar testes' : 'Começar testes', href: `/teste/${missing}` };
}
