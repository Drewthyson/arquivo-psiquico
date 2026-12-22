/**
 * Certificado de conclusão dos quatro testes: regras e textos (partes puras).
 * O apelido só existe na tela enquanto a pessoa prepara a imagem: nunca é salvo nem enviado.
 */
import { declaredLabel } from './declared';
import { MODULE_IDS, MODULES } from './modules';
import { resultCode } from './result-code';
import type { ApSummary, EnneaSummary, ModuleId, ResultsMap, SocionicsSummary, StoredResult } from './types';

export const ANONYMOUS = 'Gato anônimo';
export const MAX_NICKNAME = 28;

export interface CertificateRow {
  label: string;
  value: string;
}

export function certificateUnlocked(r: ResultsMap): boolean {
  return MODULE_IDS.every((id) => r[id]);
}

/** Data do teste concluído por último, em dd/mm/aaaa. */
export function certificateDate(r: ResultsMap): string {
  const last = Math.max(...MODULE_IDS.map((id) => Date.parse(r[id]?.completedAt ?? '')).filter(Number.isFinite));
  return Number.isFinite(last)
    ? new Date(last).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric' })
    : '';
}

/** "LSI" ou, quando as respostas não decidem, "LSI ou SLI?". */
function closeTypes(s: SocionicsSummary): string {
  return s.verdict === 'inconclusivo' ? `${s.top} ou ${s.ranking[1].code}?` : s.top;
}

/** Texto curto de um resultado. Dúvida aparece como dúvida; a escolha da pessoa vem identificada. */
function valueText(id: ModuleId, r: StoredResult): string {
  const chosen = r.choice?.code;
  if (chosen) return `${declaredLabel(id, chosen)} · escolha sua`;
  if (id === 'eneagrama') {
    const s = r.summary as EnneaSummary;
    if (s.verdict !== 'inconclusivo') return `Tipo ${resultCode(r)}`;
    const second = s.types.filter((t) => t.type !== s.top).sort((a, b) => b.p - a.p)[0];
    return second ? `Tipo ${s.top} ou ${second.type}?` : `Tipo ${s.top}?`;
  }
  if (id === 'ap' && (r.summary as ApSummary).verdict === 'inconclusivo') return `${resultCode(r)}?`;
  if (id === 'socionics') return closeTypes(r.summary as SocionicsSummary);
  return resultCode(r);
}

export function certificateRows(r: ResultsMap): CertificateRow[] {
  return MODULE_IDS.flatMap((id) => {
    const result = r[id] as StoredResult | undefined;
    return result ? [{ label: MODULES[id].short, value: valueText(id, result) }] : [];
  });
}

/** Letras como a pessoa as vê: um emoji composto conta como uma e nunca é cortado ao meio. */
function graphemes(s: string): string[] {
  if (typeof Intl.Segmenter !== 'function') return Array.from(s);
  return Array.from(new Intl.Segmenter('pt-BR', { granularity: 'grapheme' }).segment(s), (x) => x.segment);
}

export function cleanNickname(s: string): string {
  const clean = s.trim().replace(/\s+/g, ' ');
  return graphemes(clean).slice(0, MAX_NICKNAME).join('').trim() || ANONYMOUS;
}

export function certificateAlt(o: { name: string; date: string; rows: CertificateRow[]; hide: boolean }): string {
  const results = o.hide ? 'Resultados ocultos.' : `${o.rows.map((r) => `${r.label}: ${r.value}`).join('. ')}.`;
  return `Certificado de participação de ${o.name}, ${o.date}. ${results}`;
}
