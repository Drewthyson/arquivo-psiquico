import { beforeEach, describe, expect, it, vi } from 'vitest';
import { officialCode } from '../src/lib/contest';
import { MBTI_QUESTIONS } from '../src/lib/data/questions/mbti';
import type { Progress } from '../src/lib/storage';
import { MBTI_ISTP, T0 } from './contest-fixtures';

const eiIds = MBTI_QUESTIONS.filter((q) => q.axis === 'EI').map((q) => q.id);
const allEiToE = Object.fromEntries(eiIds.map((id) => [id, 0]));

function fakeStorage(): Storage {
  const m = new Map<string, string>();
  return {
    get length() {
      return m.size;
    },
    key: (i: number) => [...m.keys()][i] ?? null,
    getItem: (k: string) => m.get(k) ?? null,
    setItem: (k: string, v: string) => void m.set(k, String(v)),
    removeItem: (k: string) => void m.delete(k),
    clear: () => m.clear(),
  };
}

async function fresh() {
  vi.resetModules();
  const ls = fakeStorage();
  vi.stubGlobal('window', { localStorage: ls });
  const storage = await import('../src/lib/storage');
  return { ls, storage };
}

describe('contestação: armazenamento no navegador', () => {
  beforeEach(() => {
    vi.unstubAllGlobals();
  });

  it('saveRevision muda o oficial e guarda a contagem', async () => {
    const { storage } = await fresh();
    storage.saveResult(MBTI_ISTP);
    const out = storage.saveRevision('mbti', allEiToE);
    expect(out).toEqual({ ok: true, droppedChoice: false });
    const r = storage.loadVerifiedResults().mbti!;
    expect(r.revised!.count).toBeGreaterThan(0);
    expect(officialCode(r)[0]).toBe('E');
    expect(r.firstAnswers).toBeDefined();
  });

  it('saveRevision sem resultado salvo devolve ok false', async () => {
    const { storage } = await fresh();
    expect(storage.saveRevision('mbti', allEiToE)).toEqual({ ok: false, droppedChoice: false });
  });

  it('saveRevision avisa quando a escolha cai', async () => {
    const { storage } = await fresh();
    storage.saveResult(MBTI_ISTP);
    expect(storage.saveChoice('mbti', 'EI', 'ESTP', '')).toBe(true);
    const out = storage.saveRevision('mbti', allEiToE);
    expect(out.droppedChoice).toBe(true);
    expect(storage.loadVerifiedResults().mbti!.choice).toBeUndefined();
  });

  it('saveChoice e clearChoice', async () => {
    const { storage } = await fresh();
    expect(storage.saveChoice('mbti', 'EI', 'INTP', '')).toBe(false);
    storage.saveResult(MBTI_ISTP);
    expect(storage.saveChoice('mbti', 'EI', 'ISTP', '')).toBe(false); // igual ao oficial
    expect(storage.saveChoice('mbti', 'TF', 'INTP', 'porque sim')).toBe(true);
    expect(storage.loadVerifiedResults().mbti!.choice).toMatchObject({ part: 'TF', code: 'INTP', reason: 'porque sim' });
    expect(storage.clearChoice('mbti')).toBe(true);
    expect(storage.loadVerifiedResults().mbti!.choice).toBeUndefined();
    expect(storage.loadVerifiedResults().mbti).toBeDefined();
  });

  it('choice inválida salva à mão some e o resultado continua', async () => {
    const { storage, ls } = await fresh();
    storage.saveResult(MBTI_ISTP);
    const raw = JSON.parse(ls.getItem('arquivo-psiquico:v2:results')!);
    raw.mbti.choice = { part: 'EI', code: 'ZZZZ', at: T0 };
    raw.mbti.revised = { count: -3, at: T0 };
    ls.setItem('arquivo-psiquico:v2:results', JSON.stringify(raw));
    const r = storage.loadVerifiedResults().mbti!;
    expect(r).toBeDefined();
    expect(r.choice).toBeUndefined();
    expect(r.revised).toBeUndefined();
  });

  it('resultsSignature muda com a escolha e a revisão', async () => {
    const { storage } = await fresh();
    storage.saveResult(MBTI_ISTP);
    const base = storage.resultsSignature(storage.loadVerifiedResults());
    storage.saveChoice('mbti', 'EI', 'INTP', '');
    const withChoice = storage.resultsSignature(storage.loadVerifiedResults());
    expect(withChoice).not.toBe(base);
    expect(storage.sameSignature(base, withChoice)).toBe(false);
    storage.saveRevision('mbti', { [eiIds[0]]: 2 });
    const withRev = storage.resultsSignature(storage.loadVerifiedResults());
    expect(withRev).toContain('~r');
    expect(storage.sameSignature(withChoice, withRev)).toBe(false);
  });

  it('exportar e importar mantém choice e revised', async () => {
    const a = await fresh();
    a.storage.saveResult(MBTI_ISTP);
    a.storage.saveRevision('mbti', { [eiIds[0]]: 2 });
    a.storage.saveChoice('mbti', 'TF', 'INFP', 'motivo');
    const text = JSON.stringify(a.storage.exportResults());
    const before = a.storage.loadVerifiedResults().mbti!;

    const b = await fresh();
    expect(b.storage.loadVerifiedResults().mbti).toBeUndefined();
    expect(b.storage.importResults(text).imported).toEqual(['mbti']);
    const after = b.storage.loadVerifiedResults().mbti!;
    expect(after.choice).toEqual(before.choice);
    expect(after.revised).toEqual(before.revised);
    expect(after.firstAnswers).toEqual(before.firstAnswers);
  });

  it('refazer o módulo derruba choice, revised e firstAnswers', async () => {
    const { storage } = await fresh();
    storage.saveResult(MBTI_ISTP);
    storage.saveRevision('mbti', { [eiIds[0]]: 2 });
    storage.saveChoice('mbti', 'TF', 'INFP', '');
    const p: Progress = {
      ...storage.newProgress('mbti'),
      answers: { ...MBTI_ISTP.answers },
    };
    storage.completeModule(p);
    const r = storage.loadVerifiedResults().mbti!;
    expect(r.choice).toBeUndefined();
    expect(r.revised).toBeUndefined();
    expect(r.firstAnswers).toBeUndefined();
  });
});
