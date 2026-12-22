import { beforeEach, describe, expect, it, vi } from 'vitest';
import { officialCode } from '../src/lib/contest';
import { SOCIO_QUESTIONS } from '../src/lib/data/questions/socionics';
import type { Progress } from '../src/lib/storage';
import { idealAnswers, SOCIO_LSI, T0 } from './contest-fixtures';

const ids = SOCIO_QUESTIONS.map((q) => q.id);
/** Muda só a primeira resposta. */
const flipFirst = { [ids[0]]: 3 - SOCIO_LSI.answers[ids[0]] };
/** Todas as respostas passam a seguir outro tipo. */
const allToSle = idealAnswers('SLE');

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
    storage.saveResult(SOCIO_LSI);
    const out = storage.saveRevision('socionics', allToSle);
    expect(out).toEqual({ ok: true, droppedChoice: false });
    const r = storage.loadVerifiedResults().socionics!;
    expect(r.revised!.count).toBeGreaterThan(0);
    expect(officialCode(r)).toBe('SLE');
    expect(r.firstAnswers).toBeDefined();
  });

  it('saveRevision sem resultado salvo devolve ok false', async () => {
    const { storage } = await fresh();
    expect(storage.saveRevision('socionics', allToSle)).toEqual({ ok: false, droppedChoice: false });
  });

  it('saveRevision avisa quando a escolha cai', async () => {
    const { storage } = await fresh();
    storage.saveResult(SOCIO_LSI);
    expect(storage.saveChoice('socionics', 'tipo', 'SLE', '')).toBe(true);
    const out = storage.saveRevision('socionics', allToSle);
    expect(out.droppedChoice).toBe(true);
    expect(storage.loadVerifiedResults().socionics!.choice).toBeUndefined();
  });

  it('saveChoice e clearChoice', async () => {
    const { storage } = await fresh();
    expect(storage.saveChoice('socionics', 'tipo', 'LII', '')).toBe(false);
    storage.saveResult(SOCIO_LSI);
    expect(storage.saveChoice('socionics', 'tipo', 'LSI', '')).toBe(false); // igual ao oficial
    expect(storage.saveChoice('socionics', 'tipo', 'LII', 'porque sim')).toBe(true);
    expect(storage.loadVerifiedResults().socionics!.choice).toMatchObject({ part: 'tipo', code: 'LII', reason: 'porque sim' });
    expect(storage.clearChoice('socionics')).toBe(true);
    expect(storage.loadVerifiedResults().socionics!.choice).toBeUndefined();
    expect(storage.loadVerifiedResults().socionics).toBeDefined();
  });

  it('choice inválida salva à mão some e o resultado continua', async () => {
    const { storage, ls } = await fresh();
    storage.saveResult(SOCIO_LSI);
    const raw = JSON.parse(ls.getItem('arquivo-psiquico:v2:results')!);
    raw.socionics.choice = { part: 'tipo', code: 'ZZZZ', at: T0 };
    raw.socionics.revised = { count: -3, at: T0 };
    ls.setItem('arquivo-psiquico:v2:results', JSON.stringify(raw));
    const r = storage.loadVerifiedResults().socionics!;
    expect(r).toBeDefined();
    expect(r.choice).toBeUndefined();
    expect(r.revised).toBeUndefined();
  });

  it('resultsSignature muda com a escolha e a revisão', async () => {
    const { storage } = await fresh();
    storage.saveResult(SOCIO_LSI);
    const base = storage.resultsSignature(storage.loadVerifiedResults());
    storage.saveChoice('socionics', 'tipo', 'LII', '');
    const withChoice = storage.resultsSignature(storage.loadVerifiedResults());
    expect(withChoice).not.toBe(base);
    expect(storage.sameSignature(base, withChoice)).toBe(false);
    storage.saveRevision('socionics', flipFirst);
    const withRev = storage.resultsSignature(storage.loadVerifiedResults());
    expect(withRev).toContain('~r');
    expect(storage.sameSignature(withChoice, withRev)).toBe(false);
  });

  it('exportar e importar mantém choice e revised', async () => {
    const a = await fresh();
    a.storage.saveResult(SOCIO_LSI);
    a.storage.saveRevision('socionics', flipFirst);
    a.storage.saveChoice('socionics', 'tipo', 'EII', 'motivo');
    const text = JSON.stringify(a.storage.exportResults());
    const before = a.storage.loadVerifiedResults().socionics!;

    const b = await fresh();
    expect(b.storage.loadVerifiedResults().socionics).toBeUndefined();
    expect(b.storage.importResults(text).imported).toEqual(['socionics']);
    const after = b.storage.loadVerifiedResults().socionics!;
    expect(after.choice).toEqual(before.choice);
    expect(after.revised).toEqual(before.revised);
    expect(after.firstAnswers).toEqual(before.firstAnswers);
  });

  it('refazer o módulo derruba choice, revised e firstAnswers', async () => {
    const { storage } = await fresh();
    storage.saveResult(SOCIO_LSI);
    storage.saveRevision('socionics', flipFirst);
    storage.saveChoice('socionics', 'tipo', 'EII', '');
    const p: Progress = {
      ...storage.newProgress('socionics'),
      answers: { ...SOCIO_LSI.answers },
    };
    storage.completeModule(p);
    const r = storage.loadVerifiedResults().socionics!;
    expect(r.choice).toBeUndefined();
    expect(r.revised).toBeUndefined();
    expect(r.firstAnswers).toBeUndefined();
  });
});
