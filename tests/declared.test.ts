import { readFileSync } from 'node:fs';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { AP_QUESTIONS } from '../src/lib/data/questions/ap';
import { ENNEA_QUESTIONS } from '../src/lib/data/questions/eneagrama';
import { SOCIO_QUESTIONS } from '../src/lib/data/questions/socionics';
import {
  chanceText,
  DECLARABLE,
  declaredComparison,
  declaredLabel,
  declaredOptions,
  isDeclarable,
  sanitizeDeclared,
} from '../src/lib/declared';
import { buildResult, getItems } from '../src/lib/modules';
import { enneaAnswers, idealAnswers } from './contest-fixtures';
import type { Answers, ModuleId, StoredResult } from '../src/lib/types';

// ---------------------------------------------------------------- localStorage em memória

const mem = new Map<string, string>();
const localStorage = {
  getItem: (k: string) => mem.get(k) ?? null,
  setItem: (k: string, v: string) => void mem.set(k, String(v)),
  removeItem: (k: string) => void mem.delete(k),
  key: (i: number) => [...mem.keys()][i] ?? null,
  clear: () => mem.clear(),
  get length() {
    return mem.size;
  },
};
vi.stubGlobal('window', { localStorage });
const storage = await import('../src/lib/storage');

const RESULTS_KEY = 'arquivo-psiquico:v2:results';

/** Respostas completas e válidas: o mesmo valor em todos os itens. */
function answersFor(id: ModuleId, value: number): Answers {
  return Object.fromEntries(getItems(id).map((it) => [it.id, value]));
}

function complete(id: ModuleId, value: number) {
  const p = storage.newProgress(id);
  p.answers = answersFor(id, value);
  return storage.completeModule(p);
}

// ---------------------------------------------------------------- Opções e validação

describe('palpite: opções por módulo', () => {
  it('só Eneagrama, Sociônica e Psicosofia perguntam', () => {
    expect([...DECLARABLE]).toEqual(['eneagrama', 'socionics', 'ap']);
    expect(isDeclarable('bigfive')).toBe(false);
    expect(isDeclarable('socionics')).toBe(true);
  });

  it('tem 16 tipos na Sociônica, 9 + 27 no Eneagrama, 24 ordens na Psicosofia e nada no Big Five', () => {
    expect(declaredOptions('socionics')).toHaveLength(16);
    expect(new Set(declaredOptions('socionics')).size).toBe(16);
    expect(declaredOptions('eneagrama')).toHaveLength(36);
    expect(declaredOptions('ap')).toHaveLength(24);
    expect(new Set(declaredOptions('ap')).size).toBe(24);
    expect(declaredOptions('bigfive')).toEqual([]);
  });

  it('usa os mesmos códigos que o resultado', () => {
    expect(declaredOptions('socionics')).toContain('EII');
    expect(declaredOptions('eneagrama')).toEqual(expect.arrayContaining(['1', '9', 'sp1', 'so5', 'sx4']));
    expect(declaredOptions('ap')).toEqual(expect.arrayContaining(['VLFE', 'FELV']));
  });
});

describe('palpite: validação', () => {
  it('aceita só códigos do próprio módulo', () => {
    expect(sanitizeDeclared('socionics', 'EII')).toBe('EII');
    expect(sanitizeDeclared('ap', 'EII')).toBeUndefined();
    expect(sanitizeDeclared('eneagrama', 'sx4')).toBe('sx4');
    expect(sanitizeDeclared('eneagrama', '4')).toBe('4');
    expect(sanitizeDeclared('socionics', 'XXXX')).toBeUndefined();
    expect(sanitizeDeclared('bigfive', 'O')).toBeUndefined();
  });

  it('"Não sei" é null e qualquer outra coisa é descartada', () => {
    expect(sanitizeDeclared('socionics', null)).toBeNull();
    expect(sanitizeDeclared('socionics', undefined)).toBeUndefined();
    expect(sanitizeDeclared('socionics', 42)).toBeUndefined();
    expect(sanitizeDeclared('socionics', { code: 'EII' })).toBeUndefined();
  });

  it('dá nomes legíveis', () => {
    expect(declaredLabel('socionics', 'EII')).toBe('EII');
    expect(declaredLabel('ap', 'VLFE')).toBe('VLFE');
    expect(declaredLabel('eneagrama', '4')).toBe('Tipo 4');
    expect(declaredLabel('eneagrama', 'sx4')).toBe('Tipo 4 · sx');
  });
});

// ---------------------------------------------------------------- Armazenamento

describe('palpite: armazenamento no navegador', () => {
  beforeEach(() => mem.clear());

  it('resultado antigo, sem palpite, continua válido e sem palpite', () => {
    complete('socionics', 0);
    const r = storage.loadVerifiedResults().socionics;
    expect(r).toBeDefined();
    expect(r!.declared).toBeUndefined();
    expect('declared' in r!).toBe(false);
  });

  it('guarda o palpite e o devolve na leitura verificada', () => {
    complete('socionics', 0);
    expect(storage.saveDeclared('socionics', 'EII')).toBe(true);
    expect(storage.loadVerifiedResults().socionics!.declared).toBe('EII');
    expect(storage.saveDeclared('socionics', null)).toBe(true);
    expect(storage.loadVerifiedResults().socionics!.declared).toBeNull();
  });

  it('recusa palpite inválido ou sem resultado', () => {
    expect(storage.saveDeclared('socionics', 'EII')).toBe(false);
    complete('socionics', 0);
    expect(storage.saveDeclared('socionics', 'VLFE')).toBe(false);
    expect(storage.loadVerifiedResults().socionics!.declared).toBeUndefined();
  });

  it('palpite adulterado é ignorado e o resultado continua válido', () => {
    complete('socionics', 0);
    const all = JSON.parse(mem.get(RESULTS_KEY)!);
    all.socionics.declared = 'XXXX';
    mem.set(RESULTS_KEY, JSON.stringify(all));
    const r = storage.loadVerifiedResults().socionics;
    expect(r).toBeDefined();
    expect(r!.declared).toBeUndefined();
  });

  it('refazer o módulo apaga o palpite antigo', () => {
    complete('socionics', 0);
    storage.saveDeclared('socionics', 'EII');
    complete('socionics', 3);
    expect(storage.loadVerifiedResults().socionics!.declared).toBeUndefined();
  });

  it('o palpite não muda resumo nem qualidade', () => {
    complete('eneagrama', 3);
    const before = storage.loadVerifiedResults().eneagrama!;
    storage.saveDeclared('eneagrama', 'sx4');
    const after = storage.loadVerifiedResults().eneagrama!;
    expect(after.summary).toEqual(before.summary);
    expect(after.quality).toEqual(before.quality);
  });

  it('exportar e importar mantém o palpite válido e descarta o inválido', () => {
    complete('socionics', 0);
    complete('ap', 1);
    storage.saveDeclared('socionics', 'EII');
    const file = storage.exportResults() as unknown as { results: Record<string, { declared?: unknown }> };
    file.results.ap.declared = 'EII';
    const text = JSON.stringify(file);
    mem.clear();
    storage.importResults(text);
    const r = storage.loadVerifiedResults();
    expect(r.socionics!.declared).toBe('EII');
    expect(r.ap).toBeDefined();
    expect(r.ap!.declared).toBeUndefined();
  });
});

// ---------------------------------------------------------------- Comparação

function stored(id: ModuleId, answers: Answers, declared?: string | null): StoredResult {
  const base = buildResult(id, answers, {}, {}, '2026-12-21T00:00:00.000Z');
  const r = { ...base, answers, picks: {}, times: {} } as StoredResult;
  if (declared !== undefined) r.declared = declared;
  return r;
}

describe('palpite: comparação com o resultado', () => {
  const socioLse = idealAnswers('LSE');

  it('Sociônica: palpite diferente mostra as 3 respostas que mais pesaram contra', () => {
    const r = stored('socionics', socioLse, 'EII');
    expect((r.summary as { top: unknown }).top).toBe('LSE');
    const c = declaredComparison(r)!;
    expect(c.agrees).toBe(false);
    expect(c.code).toBe('EII');
    expect(c.label).toBe('EII');
    expect(c.p).toBe((r.summary as { ranking: { code: string; p: number }[] }).ranking.find((x) => x.code === 'EII')!.p);
    expect(c.against).toHaveLength(3);
    for (const a of c.against) {
      expect(a.answer).toBe('com certeza');
      const q = SOCIO_QUESTIONS.find((x) => x.id === a.id)!;
      expect([q.a.text, q.b.text].some((t) => a.text.endsWith(t))).toBe(true);
      expect(a.text).not.toContain('…');
    }
  });

  it('Sociônica: palpite igual ao resultado concorda e não lista nada', () => {
    const c = declaredComparison(stored('socionics', socioLse, 'LSE'))!;
    expect(c.agrees).toBe(true);
    expect(c.against).toEqual([]);
  });

  it('Sociônica: o que pesou contra são respostas que separam os dois tipos', () => {
    const c = declaredComparison(stored('socionics', socioLse, 'LIE'))!;
    expect(c.agrees).toBe(false);
    // LSE e LIE têm a mesma base (Te) e diferem na percepção.
    for (const a of c.against) {
      const q = SOCIO_QUESTIONS.find((x) => x.id === a.id)!;
      expect([q.a.el, q.b.el].some((e) => ['Ne', 'Ni', 'Se', 'Si'].includes(e))).toBe(true);
    }
  });

  it('Eneagrama: lista os pares em que o vencedor ganhou ou o palpite perdeu, com a frase escolhida', () => {
    const ans = enneaAnswers(8, 'sp');
    const r = stored('eneagrama', ans, '4');
    expect((r.summary as { top: unknown }).top).toBe(8);
    const c = declaredComparison(r)!;
    expect(c.agrees).toBe(false);
    expect(c.label).toBe('Tipo 4');
    expect(c.against).toHaveLength(3);
    for (const a of c.against) {
      expect(a.answer).toBe('com certeza');
      const q = ENNEA_QUESTIONS.find((x) => x.id === a.id)!;
      const won = q.a.target === 8 ? q.a : q.b;
      expect(won.target).toBe(8);
      expect(a.text.endsWith(won.text)).toBe(true);
      expect(a.text).not.toContain('…');
    }
    // O par direto entre os dois pesa em dobro e vem primeiro.
    expect(c.against[0].id).toBe('t48');
  });

  it('Eneagrama: tipo certo concorda e o instinto do palpite ganha sua chance', () => {
    const ans = enneaAnswers(8, 'sp');
    const c = declaredComparison(stored('eneagrama', ans, 'sx8'))!;
    expect(c.agrees).toBe(true);
    expect(c.against).toEqual([]);
    expect(c.instinct?.inst).toBe('sx');
    expect(c.instinct!.p).toBeLessThan(0.01);
    expect(declaredComparison(stored('eneagrama', ans, '8'))!.instinct).toBeUndefined();
  });

  it('Psicosofia: com tudo na 1ª posição, nunca lista o aspecto que o palpite põe em 1º', () => {
    const r = stored('ap', answersFor('ap', 1), 'FELV');
    const c = declaredComparison(r)!;
    expect(c.against.length).toBeLessThanOrEqual(3);
    for (const a of c.against) {
      const q = AP_QUESTIONS.find((x) => x.id === a.id)!;
      expect(q.aspect).not.toBe('F');
      expect(a.answer).toBe(q.options[0]);
      expect(a.text).toBe(q.prompt);
    }
  });

  it('Psicosofia: respostas que seguem VLEF contra o palpite FELV', () => {
    const pos = { V: 1, L: 2, E: 3, F: 4 } as const;
    const ans: Answers = Object.fromEntries(AP_QUESTIONS.map((q) => [q.id, pos[q.aspect]]));
    const r = stored('ap', ans, 'FELV');
    expect((r.summary as { top: unknown }).top).toBe('VLEF');
    const c = declaredComparison(r)!;
    expect(c.agrees).toBe(false);
    expect(c.against).toHaveLength(3);
    // V (1ª → palpite 4ª) e F (4ª → palpite 1ª) distam 3 posições; L e E distam 1.
    for (const a of c.against) expect(['V', 'F']).toContain(AP_QUESTIONS.find((x) => x.id === a.id)!.aspect);
  });

  it('Sociônica: palpite empatado em 1º lugar concorda', () => {
    const r = stored('socionics', socioLse, 'SLI');
    const s = r.summary as { ranking: { code: string; p: number }[] };
    s.ranking = [{ code: 'LSE', p: 0.4 }, { code: 'SLI', p: 0.4 }, ...s.ranking.slice(2)];
    const c = declaredComparison(r)!;
    expect(c.agrees).toBe(true);
    expect(c.against).toEqual([]);
  });

  it('sem palpite, "Não sei" ou Big Five não há comparação', () => {
    expect(declaredComparison(stored('socionics', socioLse))).toBeNull();
    expect(declaredComparison(stored('socionics', socioLse, null))).toBeNull();
    expect(declaredComparison(stored('bigfive', answersFor('bigfive', 3), 'EII'))).toBeNull();
  });

  it('não altera o resultado recebido', () => {
    const r = stored('socionics', socioLse, 'EII');
    const copy = structuredClone(r);
    declaredComparison(r);
    expect(r).toEqual(copy);
  });
});

// ---------------------------------------------------------------- Só no dossiê

describe('palpite: só no dossiê da própria pessoa', () => {
  const read = (p: string) => readFileSync(new URL('../' + p, import.meta.url), 'utf8');

  it('a página pública, o corpo do resultado e o link não usam o palpite', () => {
    for (const p of ['src/app/r/[id]/page.tsx', 'src/components/results/ModuleBody.tsx', 'src/components/ShareBox.tsx']) {
      const src = read(p);
      expect(src, p).not.toContain('DeclaredCard');
      expect(src, p).not.toContain('declared');
    }
  });

  it('o dossiê mostra o cartão do palpite', () => {
    expect(read('src/components/Dossie.tsx')).toContain('<DeclaredCard');
  });
});

describe('palpite: texto da chance', () => {
  it('nunca mostra 0% nem 100%, porque arredondamento não é certeza', () => {
    expect(chanceText(0)).toBe('menos de 1%');
    expect(chanceText(0.004)).toBe('menos de 1%');
    expect(chanceText(0.005)).toBe('1%');
    expect(chanceText(0.46)).toBe('46%');
    expect(chanceText(0.996)).toBe('mais de 99%');
    expect(chanceText(1)).toBe('mais de 99%');
  });
});
