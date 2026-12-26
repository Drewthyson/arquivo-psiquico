// Armazenamento no navegador, à prova de falhas:
// - toda leitura/escrita tem try/catch (modo anônimo, armazenamento cheio ou bloqueado);
// - dados de versões antigas do teste são descartados em vez de quebrar a página;
// - se o localStorage não funcionar, usamos memória e avisamos a interface.

import { parseCalibration } from './calibration';
import { sanitizeContestFields, withChoice, withoutChoice, withRevision } from './contest';
import type { ContestModule, ContestPart } from './contest';
import { sanitizeDeclared } from './declared';
import { buildResult, getItems, isModuleId, MODULE_IDS, MODULES, RETIRED_MODULES, sanitizeNumberMap, validateAnswers } from './modules';
import type { Answers, ModuleId, ResultsMap, SocioCalibration, StoredResult } from './types';

const PREFIX = 'arquivo-psiquico:v2:';
const memory = new Map<string, string>();
let persistent: boolean | null = null;

function storageOk(): boolean {
  if (persistent !== null) return persistent;
  try {
    const k = PREFIX + '__teste__';
    window.localStorage.setItem(k, '1');
    window.localStorage.removeItem(k);
    persistent = true;
  } catch {
    persistent = false;
  }
  return persistent;
}

/** false quando o navegador não deixa salvar (os dados somem ao fechar a aba). */
export function isPersistent(): boolean {
  return typeof window !== 'undefined' && storageOk();
}

function readRaw(key: string): string | null {
  if (typeof window === 'undefined') return null;
  try {
    return storageOk() ? window.localStorage.getItem(PREFIX + key) : memory.get(key) ?? null;
  } catch {
    return memory.get(key) ?? null;
  }
}

function writeRaw(key: string, value: string | null): boolean {
  if (typeof window === 'undefined') return false;
  try {
    if (storageOk()) {
      if (value === null) window.localStorage.removeItem(PREFIX + key);
      else window.localStorage.setItem(PREFIX + key, value);
      return true;
    }
  } catch {
    // cai para a memória
  }
  if (value === null) memory.delete(key);
  else memory.set(key, value);
  return false;
}

function readJson<T>(key: string): T | null {
  const raw = readRaw(key);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as T;
  } catch {
    writeRaw(key, null); // dado corrompido: descarta
    return null;
  }
}

// ---------------------------------------------------------------- Progresso

export interface Progress {
  module: ModuleId;
  version: string;
  seed: number;
  answers: Answers;
  picks: Record<string, number>;
  times: Record<string, number>;
  index: number;
  startedAt: string;
  updatedAt: string;
}

export function newProgress(module: ModuleId): Progress {
  const now = new Date().toISOString();
  return {
    module,
    version: MODULES[module].version,
    seed: Math.floor(Math.random() * 2 ** 31),
    answers: {},
    picks: {},
    times: {},
    index: 0,
    startedAt: now,
    updatedAt: now,
  };
}

export function loadProgress(module: ModuleId): Progress | null {
  const p = readJson<Progress>(`progress:${module}`);
  if (!p || p.module !== module || p.version !== MODULES[module].version) return null;
  if (typeof p.seed !== 'number' || typeof p.answers !== 'object' || p.answers === null) return null;
  return {
    ...p,
    picks: p.picks ?? {},
    times: p.times ?? {},
    index: Number.isInteger(p.index) && p.index >= 0 ? p.index : 0,
  };
}

export function saveProgress(p: Progress): boolean {
  return writeRaw(`progress:${p.module}`, JSON.stringify({ ...p, updatedAt: new Date().toISOString() }));
}

export function clearProgress(module: ModuleId): void {
  writeRaw(`progress:${module}`, null);
}

// ---------------------------------------------------------------- Resultados

/** Lê resultados salvos, descartando os de versões antigas ou inválidos. */
export function loadResults(): ResultsMap {
  const raw = readJson<Record<string, StoredResult>>('results');
  const out: ResultsMap = {};
  if (!raw || typeof raw !== 'object') return out;
  for (const id of MODULE_IDS) {
    const r = raw[id];
    if (!r || r.module !== id || r.version !== MODULES[id].version) continue;
    if (validateAnswers(id, r.answers) !== null) continue;
    (out as Record<ModuleId, StoredResult>)[id] = r;
  }
  return out;
}

/** Nomes dos testes que saíram do site e ainda têm resultado guardado neste navegador. */
export function retiredResults(): string[] {
  const raw = readJson<Record<string, unknown>>('results');
  if (!raw || typeof raw !== 'object') return [];
  return Object.keys(RETIRED_MODULES)
    .filter((id) => raw[id])
    .map((id) => RETIRED_MODULES[id]);
}

/** Testes com resultado guardado neste navegador, mas feito com uma versão anterior das perguntas. */
export function outdatedResults(): ModuleId[] {
  const raw = readJson<Record<string, Partial<StoredResult> | null>>('results');
  if (!raw || typeof raw !== 'object') return [];
  return MODULE_IDS.filter((id) => typeof raw[id]?.version === 'string' && raw[id]?.version !== MODULES[id].version);
}

export function saveResult(result: StoredResult): boolean {
  const all = loadResults() as Record<string, StoredResult>;
  all[result.module] = result;
  return writeRaw('results', JSON.stringify(all));
}

/** Remove o resultado de um teste e os anteriores dele. */
export function removeResult(module: ModuleId): void {
  const all = loadResults() as Record<string, StoredResult>;
  delete all[module];
  writeRaw('results', JSON.stringify(all));
  removePrevious(module);
}

/** Campo `declared` validado; um palpite inválido some sem invalidar o resultado. */
function declaredField(id: ModuleId, v: unknown): { declared?: string | null } {
  const d = sanitizeDeclared(id, v);
  return d === undefined ? {} : { declared: d };
}

/**
 * Guarda o palpite ("Não sei" = null) no resultado já salvo do módulo.
 * Devolve false se não houver resultado ou se o palpite for inválido.
 */
export function saveDeclared(module: ModuleId, declared: string | null): boolean {
  const current = loadResults()[module];
  const d = sanitizeDeclared(module, declared);
  if (!current || d === undefined) return false;
  return saveResult({ ...current, declared: d } as StoredResult);
}

/** Recalcula resumo e qualidade a partir das respostas. Lança erro se as respostas não derem um resultado. */
function rebuild(id: ModuleId, r: Partial<StoredResult>, calibration: SocioCalibration | null): StoredResult {
  const answers = r.answers as Answers;
  const picks = sanitizeNumberMap(id, r.picks, 10);
  const times = sanitizeNumberMap(id, r.times, 3_600_000);
  const completedAt = typeof r.completedAt === 'string' ? r.completedAt : new Date().toISOString();
  const base = buildResult(id, answers, picks, times, completedAt, calibration);
  return { ...base, answers, picks, times, ...declaredField(id, r.declared), ...sanitizeContestFields(id, r, answers, calibration) };
}

/**
 * Lê os resultados e RECALCULA resumo e qualidade a partir das respostas.
 * Assim um dado corrompido ou editado à mão nunca chega à tela.
 */
export function loadVerifiedResults(): ResultsMap {
  const raw = loadResults();
  const calibration = loadCalibration();
  const out: ResultsMap = {};
  for (const id of MODULE_IDS) {
    const r = raw[id];
    if (!r) continue;
    try {
      (out as Record<ModuleId, StoredResult>)[id] = rebuild(id, r, calibration);
    } catch {
      // módulo ilegível: ignorado
    }
  }
  return out;
}

// ---------------------------------------------------------------- Resultados anteriores

/** Resultados substituídos ao refazer cada teste, do mais novo para o mais antigo. */
export type PreviousMap = Partial<Record<ModuleId, StoredResult[]>>;

const PREVIOUS_KEY = 'anteriores';
/** Quantos anteriores ficam guardados por teste. */
export const MAX_PREVIOUS = 10;

/** Aceita só o que ainda dá para comparar: mesma versão das perguntas, respostas completas e data legível. */
function readPrevious(raw: unknown): PreviousMap {
  const out: PreviousMap = {};
  if (!raw || typeof raw !== 'object') return out;
  const calibration = loadCalibration();
  for (const id of MODULE_IDS) {
    const list = (raw as Record<string, unknown>)[id];
    if (!Array.isArray(list)) continue;
    const byDate = new Map<string, StoredResult>();
    for (const r of list as (Partial<StoredResult> | null)[]) {
      if (!r || r.version !== MODULES[id].version || Number.isNaN(Date.parse(String(r.completedAt)))) continue;
      if (validateAnswers(id, r.answers) !== null) continue;
      byDate.set(String(r.completedAt), rebuild(id, r, calibration));
    }
    const kept = [...byDate.values()]
      .sort((a, b) => Date.parse(b.completedAt) - Date.parse(a.completedAt))
      .slice(0, MAX_PREVIOUS);
    if (kept.length) out[id] = kept;
  }
  return out;
}

export function loadPrevious(): PreviousMap {
  return readPrevious(readJson(PREVIOUS_KEY));
}

function savePrevious(map: PreviousMap): void {
  writeRaw(PREVIOUS_KEY, Object.keys(map).length ? JSON.stringify(map) : null);
}

function addPrevious(id: ModuleId, results: StoredResult[]): void {
  const map = loadPrevious();
  savePrevious(readPrevious({ ...map, [id]: [...(map[id] ?? []), ...results] }));
}

export function removePrevious(id: ModuleId): void {
  const map = loadPrevious();
  delete map[id];
  savePrevious(map);
}

/**
 * Salva a revisão das respostas de um módulo. `droppedChoice` é true quando o novo resultado oficial
 * ficou igual à escolha da pessoa e a escolha foi apagada.
 */
export function saveRevision(module: ContestModule, edits: Answers): { ok: boolean; droppedChoice: boolean } {
  const current = loadVerifiedResults()[module];
  if (!current) return { ok: false, droppedChoice: false };
  const { result, droppedChoice } = withRevision(current, edits, new Date().toISOString());
  return { ok: saveResult(result), droppedChoice };
}

/** Marca o tipo escolhido pela pessoa. Devolve false se não houver resultado ou a escolha não valer. */
export function saveChoice(module: ContestModule, part: ContestPart, code: string, reason: string): boolean {
  const current = loadVerifiedResults()[module];
  if (!current) return false;
  const next = withChoice(current, part, code, reason, new Date().toISOString());
  return next ? saveResult(next) : false;
}

/** Remove a escolha da pessoa, se houver. */
export function clearChoice(module: ContestModule): boolean {
  const current = loadVerifiedResults()[module];
  if (!current) return false;
  return saveResult(withoutChoice(current));
}

/** Finaliza um módulo: calcula e guarda o resultado, passa o que havia para os anteriores e apaga o progresso. */
export function completeModule(p: Progress): StoredResult {
  const known = new Set(getItems(p.module).map((i) => i.id));
  const answers: Answers = {};
  for (const [k, v] of Object.entries(p.answers)) if (known.has(k)) answers[k] = v;
  const problem = validateAnswers(p.module, answers);
  if (problem) throw new Error(problem);
  const picks = sanitizeNumberMap(p.module, p.picks, 10);
  const times = sanitizeNumberMap(p.module, p.times, 3_600_000);
  const base = buildResult(p.module, answers, picks, times, undefined, loadCalibration());
  const stored: StoredResult = { ...base, answers, picks, times };
  const replaced = loadVerifiedResults()[p.module];
  if (replaced) addPrevious(p.module, [replaced]);
  saveResult(stored);
  clearProgress(p.module);
  return stored;
}

// ---------------------------------------------------------------- Pequenos registros locais

export function readLocal<T>(key: string): T | null {
  return readJson<T>(`x:${key}`);
}

export function writeLocal(key: string, value: unknown): void {
  writeRaw(`x:${key}`, value === null || value === undefined ? null : JSON.stringify(value));
}

const CALIBRATION_KEY = 'calibracao-socionica';

function loadCalibration(): SocioCalibration | null {
  return parseCalibration(readLocal(CALIBRATION_KEY));
}

/** Guarda a última calibração informada pelo servidor (ou a falta dela). Devolve true se ela mudou. */
export function saveCalibration(raw: unknown): boolean {
  const next = parseCalibration(raw);
  if (JSON.stringify(next) === JSON.stringify(loadCalibration())) return false;
  writeLocal(CALIBRATION_KEY, next);
  return true;
}

/** Apaga tudo o que este site guardou neste navegador. */
export function clearAll(): void {
  memory.clear();
  if (typeof window === 'undefined' || !storageOk()) return;
  try {
    const keys: string[] = [];
    for (let i = 0; i < window.localStorage.length; i++) {
      const k = window.localStorage.key(i);
      if (k && k.startsWith(PREFIX)) keys.push(k);
    }
    keys.forEach((k) => window.localStorage.removeItem(k));
  } catch {
    // nada a fazer
  }
}

// ---------------------------------------------------------------- Link compartilhado

export interface ShareInfo {
  id: string;
  token: string;
  savedAt: string;
  /** Quais módulos (e de quando) estão no link salvo. */
  signature: string;
}

export function resultsSignature(results: ResultsMap): string {
  return MODULE_IDS.filter((id) => results[id])
    .map((id) => {
      const r = results[id]!;
      return `${id}@${r.completedAt}` + (r.revised ? `~r${r.revised.at}` : '') + (r.choice ? `~c${r.choice.at}` : '');
    })
    .sort()
    .join('|');
}

/**
 * Compara duas assinaturas sem depender da ordem dos módulos. A ordem de exibição pode mudar entre versões do
 * site, e um link salvo antes disso continua valendo se os módulos e as datas forem os mesmos.
 */
export function sameSignature(a: string, b: string): boolean {
  const norm = (s: string) => s.split('|').sort().join('|');
  return norm(a) === norm(b);
}

export function loadShare(): ShareInfo | null {
  const s = readJson<ShareInfo>('share');
  if (!s || typeof s.id !== 'string' || typeof s.token !== 'string') return null;
  return s;
}

export function saveShare(s: ShareInfo | null): void {
  writeRaw('share', s ? JSON.stringify(s) : null);
}

// ---------------------------------------------------------------- Exportar / importar

export interface ExportFile {
  app: 'arquivo-psiquico';
  format: 2;
  exportedAt: string;
  results: ResultsMap;
  /** Ausente nos arquivos exportados antes de o site guardar os anteriores. */
  previous?: PreviousMap;
}

export function exportResults(): ExportFile {
  return { app: 'arquivo-psiquico', format: 2, exportedAt: new Date().toISOString(), results: loadResults(), previous: loadPrevious() };
}

/** Importa um arquivo exportado. Recalcula tudo a partir das respostas (nunca confia no resumo do arquivo). */
export function importResults(text: string): { imported: ModuleId[]; skipped: string[] } {
  let data: unknown;
  try {
    data = JSON.parse(text);
  } catch {
    throw new Error('O arquivo não é um JSON válido.');
  }
  const file = data as Partial<ExportFile>;
  if (!file || file.app !== 'arquivo-psiquico' || !file.results || typeof file.results !== 'object') {
    throw new Error('Este arquivo não parece ser uma exportação do Arquivo Psíquico.');
  }
  const calibration = loadCalibration();
  const imported: ModuleId[] = [];
  const skipped: string[] = [];
  for (const [id, r] of Object.entries(file.results as Record<string, Partial<StoredResult>>)) {
    if (!isModuleId(id) || !r) {
      skipped.push(Object.hasOwn(RETIRED_MODULES, id) ? `${RETIRED_MODULES[id]} (este teste saiu do site)` : id);
      continue;
    }
    if (r.version !== MODULES[id].version) {
      skipped.push(`${MODULES[id].short} (versão antiga do teste)`);
      continue;
    }
    if (validateAnswers(id, r.answers) !== null) {
      skipped.push(`${MODULES[id].short} (respostas incompletas)`);
      continue;
    }
    saveResult(rebuild(id, r, calibration));
    imported.push(id);
  }
  for (const [id, list] of Object.entries(readPrevious(file.previous))) addPrevious(id as ModuleId, list);
  return { imported, skipped };
}
