// Quando vale refazer um teste. Nada vence: são só sugestões na tela.
// Os prazos são escolha do site (ver /metodologia#validade). O site não pergunta a idade: mostra as duas datas.

import type { ModuleId } from './types';

/** Meses até sugerir refazer o Big Five. */
export const REVIEW_MONTHS = 12;
/** Para quem tem menos de 25 anos, idade até a qual os traços ainda estão se firmando (Bleidorn et al., 2022). */
export const REVIEW_MONTHS_YOUNG = 6;

/** Só o Big Five tem prazo: as teorias de tipo não dizem que o tipo muda com o tempo. */
export function hasReviewDate(id: ModuleId): boolean {
  return id === 'bigfive';
}

/** Soma meses. Quando o dia não existe no mês de chegada, usa o último dia dele. */
export function addMonths(date: Date, months: number): Date {
  const out = new Date(date);
  out.setDate(1);
  out.setMonth(out.getMonth() + months);
  const lastDay = new Date(out.getFullYear(), out.getMonth() + 1, 0).getDate();
  out.setDate(Math.min(date.getDate(), lastDay));
  return out;
}

export interface Review {
  from: Date;
  /** Data para quem tem menos de 25 anos. */
  youngFrom: Date;
  due: boolean;
  youngDue: boolean;
}

/** `null` quando a data do teste não dá para ler. */
export function reviewOf(completedAt: string, now: Date): Review | null {
  const done = new Date(completedAt);
  if (Number.isNaN(done.getTime())) return null;
  const from = addMonths(done, REVIEW_MONTHS);
  const youngFrom = addMonths(done, REVIEW_MONTHS_YOUNG);
  return { from, youngFrom, due: now >= from, youngDue: now >= youngFrom };
}

const DAY = 86_400_000;
const count = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

/** Meses completos entre duas datas. */
export function monthsBetween(a: Date, b: Date): number {
  let n = (b.getFullYear() - a.getFullYear()) * 12 + b.getMonth() - a.getMonth();
  if (addMonths(a, n) > b) n--;
  return Math.max(0, n);
}

/** Intervalo por extenso: "3 dias", "8 meses", "1 ano e 2 meses". Menos de um dia vira "menos de um dia". */
export function gapText(a: Date, b: Date): string {
  const months = monthsBetween(a, b);
  if (months === 0) {
    const days = Math.floor((b.getTime() - a.getTime()) / DAY);
    return days < 1 ? 'menos de um dia' : count(days, 'dia', 'dias');
  }
  const years = Math.floor(months / 12);
  const rest = months % 12;
  const parts = [];
  if (years) parts.push(count(years, 'ano', 'anos'));
  if (rest) parts.push(count(rest, 'mês', 'meses'));
  return parts.join(' e ');
}
