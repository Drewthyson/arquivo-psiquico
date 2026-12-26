import { beforeEach, describe, expect, it, vi } from 'vitest';
import { getItems } from '../src/lib/modules';
import type { Progress } from '../src/lib/storage';
import type { Answers, ModuleId } from '../src/lib/types';

const KEY = 'arquivo-psiquico:v2:anteriores';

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
  return { ls, storage: await import('../src/lib/storage') };
}
type Storage_ = Awaited<ReturnType<typeof fresh>>['storage'];

const answers = (id: ModuleId, v: number): Answers => Object.fromEntries(getItems(id).map((i) => [i.id, v]));

/** Responde o teste inteiro com o mesmo valor, na data pedida. */
function take(storage: Storage_, id: ModuleId, v: number, at: string) {
  vi.setSystemTime(new Date(at));
  return storage.completeModule({ ...storage.newProgress(id), answers: answers(id, v) } as Progress);
}

describe('resultados anteriores', () => {
  beforeEach(() => {
    vi.unstubAllGlobals();
    vi.useFakeTimers();
    return () => vi.useRealTimers();
  });

  it('o primeiro teste não tem anterior; refazer guarda o que havia', async () => {
    const { storage } = await fresh();
    take(storage, 'bigfive', 2, '2026-01-10T12:00:00Z');
    expect(storage.loadPrevious()).toEqual({});
    take(storage, 'bigfive', 4, '2027-01-10T12:00:00Z');
    const prev = storage.loadPrevious().bigfive!;
    expect(prev.map((r) => r.completedAt)).toEqual(['2026-01-10T12:00:00.000Z']);
    expect(prev[0].answers).toEqual(answers('bigfive', 2));
    expect(storage.loadVerifiedResults().bigfive!.completedAt).toBe('2027-01-10T12:00:00.000Z');
  });

  it('o mais novo vem primeiro, e ficam só os 10 últimos', async () => {
    const { storage } = await fresh();
    for (let m = 1; m <= 13; m++) take(storage, 'ap', m % 5, new Date(Date.UTC(2026, m, 1)).toISOString());
    const prev = storage.loadPrevious().ap!;
    expect(prev).toHaveLength(storage.MAX_PREVIOUS);
    expect(prev[0].completedAt).toBe(new Date(Date.UTC(2026, 12, 1)).toISOString());
    expect(prev.at(-1)!.completedAt).toBe(new Date(Date.UTC(2026, 3, 1)).toISOString());
  });

  it('ignora versão antiga, respostas faltando, data ruim e lixo, e recalcula o resto', async () => {
    const { ls, storage } = await fresh();
    take(storage, 'bigfive', 2, '2026-01-10T12:00:00Z');
    take(storage, 'bigfive', 4, '2027-01-10T12:00:00Z');
    const [good] = JSON.parse(ls.getItem(KEY)!).bigfive;
    ls.setItem(
      KEY,
      JSON.stringify({
        bigfive: [null, 7, { ...good, version: 'velha' }, { ...good, answers: {} }, { ...good, completedAt: 'x' }, { ...good, summary: { factors: 'editado' } }],
        ap: 'lixo',
        outro: [good],
      }),
    );
    const prev = storage.loadPrevious();
    expect(Object.keys(prev)).toEqual(['bigfive']);
    expect(prev.bigfive).toHaveLength(1);
    expect(prev.bigfive![0].summary).toMatchObject({ factors: expect.arrayContaining([expect.objectContaining({ factor: 'O' })]) });
    ls.setItem(KEY, '{quebrado');
    expect(storage.loadPrevious()).toEqual({});
  });

  it('remover o teste leva os anteriores dele; apagar só os anteriores mantém o atual', async () => {
    const { ls, storage } = await fresh();
    for (const id of ['bigfive', 'ap'] as const) {
      take(storage, id, 2, '2026-01-10T12:00:00Z');
      take(storage, id, 3, '2027-01-10T12:00:00Z');
    }
    storage.removePrevious('bigfive');
    expect(Object.keys(storage.loadPrevious())).toEqual(['ap']);
    expect(storage.loadResults().bigfive).toBeDefined();
    storage.removeResult('ap');
    expect(storage.loadPrevious()).toEqual({});
    expect(ls.getItem(KEY)).toBeNull();
    take(storage, 'bigfive', 5, '2028-01-10T12:00:00Z');
    storage.clearAll();
    expect(storage.loadPrevious()).toEqual({});
  });

  it('exportar e importar leva os anteriores, sem repetir; arquivo antigo continua valendo', async () => {
    const a = await fresh();
    take(a.storage, 'bigfive', 2, '2026-01-10T12:00:00Z');
    take(a.storage, 'bigfive', 4, '2027-01-10T12:00:00Z');
    const file = a.storage.exportResults();

    const b = await fresh();
    b.storage.importResults(JSON.stringify(file));
    b.storage.importResults(JSON.stringify(file));
    expect(b.storage.loadPrevious().bigfive).toHaveLength(1);

    const c = await fresh();
    const { previous: _previous, ...old } = file;
    expect(c.storage.importResults(JSON.stringify(old)).imported).toEqual(['bigfive']);
    expect(c.storage.loadPrevious()).toEqual({});
  });

  it('o link compartilhado não muda por causa dos anteriores', async () => {
    const { storage } = await fresh();
    take(storage, 'bigfive', 2, '2026-01-10T12:00:00Z');
    take(storage, 'bigfive', 4, '2027-01-10T12:00:00Z');
    expect(storage.resultsSignature(storage.loadVerifiedResults())).toBe('bigfive@2027-01-10T12:00:00.000Z');
  });
});
