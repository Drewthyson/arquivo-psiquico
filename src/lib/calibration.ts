// Calibração do teste de Sociônica: desconta de cada pergunta a atração média das duas frases, medida em quem
// autorizou o uso anônimo das respostas. Sem gente suficiente, não há calibração.

import { SOCIO_QUESTIONS } from './data/questions/socionics';
import type { SocioCalibration } from './types';

/** Pessoas necessárias para calibrar. */
export const CALIBRATION_MIN = 100;
/** Com pouca gente a média oscila; o desconto encolhe como se houvesse mais 50 pessoas sem preferência. */
const SHRINK = 50;
/** Nenhuma frase desconta mais do que isto (as respostas vão de −1,5 a +1,5). */
const MAX_OFFSET = 1;

const IDS = SOCIO_QUESTIONS.map((q) => q.id);

/** `means`: média das respostas de cada pergunta, a favor da frase A (de −1,5 a +1,5). */
export function calibrationFromMeans(n: number, means: Record<string, number>): SocioCalibration | null {
  if (!Number.isInteger(n) || n < CALIBRATION_MIN) return null;
  const offsets: Record<string, number> = {};
  for (const id of IDS) {
    const m = means[id];
    if (typeof m !== 'number' || !Number.isFinite(m)) return null;
    offsets[id] = Math.max(-MAX_OFFSET, Math.min(MAX_OFFSET, (m * n) / (n + SHRINK)));
  }
  return { n, offsets };
}

/** Linhas da visão `socionics_norms` do banco: uma por pergunta. */
export function calibrationFromRows(rows: unknown): SocioCalibration | null {
  if (!Array.isArray(rows)) return null;
  const means: Record<string, number> = {};
  const counts: number[] = [];
  for (const row of rows as ({ item?: unknown; n?: unknown; mean?: unknown } | null)[]) {
    if (!row || typeof row.item !== 'string' || !IDS.includes(row.item) || row.mean == null) continue;
    means[row.item] = Number(row.mean);
    counts.push(Number(row.n));
  }
  return counts.length === IDS.length ? calibrationFromMeans(Math.min(...counts), means) : null;
}

/** Valida uma calibração vinda da rede ou do navegador. Qualquer defeito descarta tudo. */
export function parseCalibration(raw: unknown): SocioCalibration | null {
  if (!raw || typeof raw !== 'object') return null;
  const { n, offsets } = raw as { n?: unknown; offsets?: unknown };
  if (typeof n !== 'number' || !Number.isInteger(n) || n < CALIBRATION_MIN) return null;
  if (!offsets || typeof offsets !== 'object' || Object.keys(offsets).length !== IDS.length) return null;
  const out: Record<string, number> = {};
  for (const id of IDS) {
    const v = (offsets as Record<string, unknown>)[id];
    if (typeof v !== 'number' || !Number.isFinite(v) || Math.abs(v) > MAX_OFFSET) return null;
    out[id] = v;
  }
  return { n, offsets: out };
}
