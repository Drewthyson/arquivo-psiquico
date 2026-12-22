// Validação e recálculo do que chega para ser salvo online.
// O servidor NUNCA confia no resumo enviado pelo navegador: recalcula tudo a partir das respostas.

import { choiceOptions, isContestModule, isContestPart, officialCode, type ContestPart, type ShareChoices } from './contest';
import { buildResult, getItems, isModuleId, MODULE_IDS, MODULES, RETIRED_MODULES, sanitizeNumberMap, validateAnswers } from './modules';
import type { Answers, BigFiveFactor, BigFiveSummary, ModuleId, ModuleResult, QualityReport, SharedModules, SocioCalibration } from './types';

export const SHARE_ID_RE = /^[A-Za-z0-9]{10}$/;
export const DELETE_TOKEN_RE = /^[A-Za-z0-9_-]{32}$/;

export interface PreparedShare {
  modules: SharedModules;
  quality: Partial<Record<ModuleId, QualityReport['level']>>;
  consent: boolean;
  /** Só preenchidos com consentimento. */
  answers: Partial<Record<ModuleId, Answers>> | null;
  bigfive: Partial<Record<BigFiveFactor, number>> | null;
  /** Revisões e escolhas validadas contra o resultado recalculado. Nunca inclui o motivo. */
  choices: ShareChoices;
}

/** Linha da tabela `results`; `choices` só existe depois da migração. */
export interface ResultsRow {
  app_version: string;
  modules: SharedModules;
  quality: PreparedShare['quality'];
  research_consent: boolean;
  answers: PreparedShare['answers'];
  bigfive: PreparedShare['bigfive'];
  delete_token_hash: string;
  choices?: ShareChoices;
}

/** Monta a linha do insert. Sem escolhas, omite `choices` (banco antigo, sem a coluna, continua aceitando). */
export function resultsInsert(row: Omit<ResultsRow, 'choices'>, choices: ShareChoices): ResultsRow {
  return Object.keys(choices).length > 0 ? { ...row, choices } : { ...row };
}

/**
 * Valida as escolhas contra os módulos recalculados (também usado ao ler do banco: o que
 * está guardado não é confiável). Só sobram contagem e escolha; o motivo e qualquer outra chave caem.
 */
export function parseChoices(raw: unknown, modules: SharedModules): ShareChoices {
  const out: ShareChoices = {};
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return out;
  for (const [id, entry] of Object.entries(raw as Record<string, unknown>)) {
    if (!isContestModule(id) || !modules[id]) continue;
    if (!entry || typeof entry !== 'object' || Array.isArray(entry)) continue;
    const e = entry as { revised?: unknown; choice?: unknown };

    const max = getItems(id).length;
    const revised =
      typeof e.revised === 'number' && Number.isFinite(e.revised) ? Math.min(max, Math.max(0, Math.trunc(e.revised))) : 0;

    let picked: { part: ContestPart; code: string } | null = null;
    if (e.choice && typeof e.choice === 'object' && !Array.isArray(e.choice)) {
      const c = e.choice as { part?: unknown; code?: unknown };
      if (
        isContestPart(id, c.part) &&
        typeof c.code === 'string' &&
        choiceOptions(id).includes(c.code) &&
        c.code !== officialCode(modules[id]!)
      ) {
        picked = { part: c.part, code: c.code };
      }
    }
    if (revised === 0 && picked === null) continue;
    out[id] = { revised, choice: picked };
  }
  return out;
}

/** Aceita só módulos da versão atual do teste, com o formato esperado. */
function usable(id: ModuleId, r: unknown): r is ModuleResult {
  if (!r || typeof r !== 'object') return false;
  const m = r as Partial<ModuleResult>;
  return m.module === id && m.version === MODULES[id].version && Boolean(m.summary) && Boolean(m.quality);
}

/** Separa o que está guardado num link: o que dá para mostrar e o nome dos testes de versões anteriores. */
export function readSharedModules(raw: unknown): { modules: SharedModules; outdated: string[] } {
  const stored = raw && typeof raw === 'object' && !Array.isArray(raw) ? (raw as Record<string, unknown>) : {};
  const modules: SharedModules = {};
  const outdated = Object.keys(RETIRED_MODULES)
    .filter((id) => id in stored)
    .map((id) => RETIRED_MODULES[id]);
  for (const id of MODULE_IDS) {
    if (!(id in stored)) continue;
    const r = stored[id];
    if (usable(id, r)) (modules as Record<ModuleId, ModuleResult>)[id] = r;
    else outdated.push(MODULES[id].short);
  }
  return { modules, outdated };
}

const EARLIEST = Date.parse('2025-01-01T00:00:00Z');

function safeDate(x: unknown, now: number): string {
  const t = typeof x === 'string' ? Date.parse(x) : NaN;
  if (!Number.isFinite(t) || t < EARLIEST || t > now + 24 * 3600_000) return new Date(now).toISOString();
  return new Date(t).toISOString();
}

/** `calibration` é sempre a do servidor; a que vier do navegador é ignorada. */
export function prepareShare(
  body: unknown,
  now = Date.now(),
  calibration: SocioCalibration | null = null,
): { ok: true; value: PreparedShare } | { ok: false; error: string } {
  if (!body || typeof body !== 'object' || Array.isArray(body)) return { ok: false, error: 'Pedido em formato inválido.' };
  const { modules, consent, choices } = body as { modules?: unknown; consent?: unknown; choices?: unknown };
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
    const result = buildResult(id, answers, picks, times, safeDate(r.completedAt, now), calibration);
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
    value: {
      modules: out,
      quality,
      consent: allow,
      answers: allow ? answersOut : null,
      bigfive,
      choices: parseChoices(choices, out),
    },
  };
}
