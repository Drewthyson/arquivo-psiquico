// Validação e recálculo do que chega para ser salvo online.
// O servidor NUNCA confia no resumo enviado pelo navegador: recalcula tudo a partir das respostas.

import { buildResult, isModuleId, MODULE_IDS, MODULES, sanitizeNumberMap, validateAnswers } from './modules';
import type { Answers, BigFiveFactor, BigFiveSummary, ModuleId, QualityReport, SharedModules } from './types';

export const SHARE_ID_RE = /^[A-Za-z0-9]{10}$/;
export const DELETE_TOKEN_RE = /^[A-Za-z0-9_-]{32}$/;

export interface PreparedShare {
  modules: SharedModules;
  quality: Partial<Record<ModuleId, QualityReport['level']>>;
  consent: boolean;
  /** Só preenchidos com consentimento. */
  answers: Partial<Record<ModuleId, Answers>> | null;
  bigfive: Partial<Record<BigFiveFactor, number>> | null;
}

const EARLIEST = Date.parse('2025-01-01T00:00:00Z');

function safeDate(x: unknown, now: number): string {
  const t = typeof x === 'string' ? Date.parse(x) : NaN;
  if (!Number.isFinite(t) || t < EARLIEST || t > now + 24 * 3600_000) return new Date(now).toISOString();
  return new Date(t).toISOString();
}

export function prepareShare(body: unknown, now = Date.now()): { ok: true; value: PreparedShare } | { ok: false; error: string } {
  if (!body || typeof body !== 'object' || Array.isArray(body)) return { ok: false, error: 'Pedido em formato inválido.' };
  const { modules, consent } = body as { modules?: unknown; consent?: unknown };
  if (!modules || typeof modules !== 'object' || Array.isArray(modules)) {
    return { ok: false, error: 'Nenhum módulo enviado.' };
  }

  const out: SharedModules = {};
  const quality: PreparedShare['quality'] = {};
  const answersOut: Partial<Record<ModuleId, Answers>> = {};

  for (const [id, raw] of Object.entries(modules as Record<string, unknown>)) {
    if (!isModuleId(id)) return { ok: false, error: `Módulo desconhecido: ${id.slice(0, 20)}.` };
    if (!raw || typeof raw !== 'object') return { ok: false, error: `Dados inválidos em ${MODULES[id].short}.` };
    const r = raw as { answers?: unknown; picks?: unknown; times?: unknown; completedAt?: unknown };
    const problem = validateAnswers(id, r.answers);
    if (problem) return { ok: false, error: `${MODULES[id].short}: ${problem}` };
    const answers = r.answers as Answers;
    const picks = sanitizeNumberMap(id, r.picks, 10);
    const times = sanitizeNumberMap(id, r.times, 3_600_000);
    const result = buildResult(id, answers, picks, times, safeDate(r.completedAt, now));
    (out as Record<ModuleId, unknown>)[id] = result;
    quality[id] = result.quality.level;
    answersOut[id] = answers;
  }

  const ids = MODULE_IDS.filter((id) => out[id]);
  if (ids.length === 0) return { ok: false, error: 'Nenhum módulo enviado.' };

  const allow = consent === true;
  let bigfive: PreparedShare['bigfive'] = null;
  if (allow && out.bigfive) {
    bigfive = {};
    for (const f of (out.bigfive.summary as BigFiveSummary).factors) bigfive[f.factor] = f.mean;
  }

  return {
    ok: true,
    value: { modules: out, quality, consent: allow, answers: allow ? answersOut : null, bigfive },
  };
}
