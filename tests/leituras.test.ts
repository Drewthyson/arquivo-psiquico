import { readFileSync } from 'fs';
import { describe, expect, it } from 'vitest';
import { groupByPair, leituraErrors, leiturasFor, matchesCode, neighborsOf, systemLabel, topsOf } from '../src/lib/leituras';
import { LEITURAS } from '../src/lib/data/leituras';
import type { Leitura } from '../src/lib/leituras';
import { AFINIDADE_INFP_4, ap, ennea, INFP_5, mbti, TENSAO_FI_5, TENSAO_INVERTIDA } from './leituras-fixtures';

describe('matchesCode', () => {
  it('MBTI por função dominante', () => {
    const m = { system: 'mbti', dominant: 'Fi' } as const;
    expect(matchesCode(m, 'INFP')).toBe(true);
    expect(matchesCode(m, 'ISFP')).toBe(true);
    expect(matchesCode(m, 'ENFP')).toBe(false);
  });
  it('Psicosofia por posição de aspecto', () => {
    const m = { system: 'ap', aspect: 'F', positions: [1] } as const;
    expect(matchesCode(m, 'FVLE')).toBe(true);
    expect(matchesCode(m, 'VLEF')).toBe(false);
  });
  it('Eneagrama por tipo', () => {
    const m = { system: 'eneagrama', types: [5] } as const;
    expect(matchesCode(m, '5')).toBe(true);
    expect(matchesCode(m, '4')).toBe(false);
  });
});

describe('leiturasFor', () => {
  const list = [AFINIDADE_INFP_4, TENSAO_FI_5];
  it('casa os dois lados', () => {
    expect(leiturasFor({ mbti: 'INFP', eneagrama: '5' }, [TENSAO_FI_5])).toEqual([TENSAO_FI_5]);
  });
  it('com um sistema só, nada', () => {
    expect(leiturasFor({ mbti: 'INFP' }, list)).toEqual([]);
  });
  it('sem bater, nada', () => {
    expect(leiturasFor({ mbti: 'ENTJ', eneagrama: '5' }, list)).toEqual([]);
  });
  it('a ordem a/b da leitura não importa', () => {
    expect(leiturasFor({ mbti: 'INFP', eneagrama: '5' }, [TENSAO_INVERTIDA])).toEqual([TENSAO_INVERTIDA]);
  });
  it('tensões antes das afinidades', () => {
    expect(leiturasFor({ mbti: 'INFP', eneagrama: '5' }, list).map((l) => l.id)).toEqual(['teste-fi-5', 'teste-infp-4']);
  });
});

describe('neighborsOf', () => {
  it('Eneagrama: dois vizinhos com pelo menos 5%, sem o principal', () => {
    expect(neighborsOf('eneagrama', INFP_5)).toEqual([
      { code: '4', p: 0.31 },
      { code: '9', p: 0.12 },
    ]);
  });
  it('MBTI: empate em ordem alfabética, no máximo 2', () => {
    const s = { mbti: mbti('INFP', [['INFP', 0.4], ['INTP', 0.2], ['INFJ', 0.2], ['ISFP', 0.1]]) };
    expect(neighborsOf('mbti', s).map((n) => n.code)).toEqual(['INFJ', 'INTP']);
  });
  it('sem resultado, sem vizinhos', () => {
    expect(neighborsOf('ap', INFP_5)).toEqual([]);
  });
  it('Psicosofia pelo ranking', () => {
    const s = { ap: ap([['VLFE', 0.5], ['VFLE', 0.2], ['LVFE', 0.04]]) };
    expect(neighborsOf('ap', s)).toEqual([{ code: 'VFLE', p: 0.2 }]);
  });
});

describe('topsOf e systemLabel', () => {
  it('tipos principais, mesmo com MBTI indefinido', () => {
    const s = { mbti: mbti('INFP', [['INFP', 0.3]], 0.3), eneagrama: ennea({ 5: 0.5, 4: 0.3 }) };
    expect(topsOf(s)).toEqual({ mbti: 'INFP', eneagrama: '5' });
  });
  it('rótulos', () => {
    expect(systemLabel('eneagrama', '4')).toBe('Eneagrama 4');
    expect(systemLabel('ap', 'VLFE')).toBe('Psicosofia VLFE');
    expect(systemLabel('mbti', 'INTP')).toBe('INTP');
  });
});

describe('leituraErrors', () => {
  const ok = AFINIDADE_INFP_4;
  const bad = (patch: Partial<Leitura>) => leituraErrors({ ...ok, ...patch });
  it('leitura válida não tem erro', () => {
    expect(leituraErrors(ok)).toEqual([]);
    expect(leituraErrors(TENSAO_FI_5)).toEqual([]);
  });
  it.each<[string, Partial<Leitura>]>([
    ['MBTI inexistente', { a: { system: 'mbti', codes: ['XXXX'] } }],
    ['Eneagrama 10', { b: { system: 'eneagrama', types: [10] } }],
    ['código AP inválido', { b: { system: 'ap', codes: ['VVLE'] } }],
    ['posição AP fora de 1–4', { b: { system: 'ap', aspect: 'F', positions: [5] } }],
    ['função dominante inválida', { a: { system: 'mbti', dominant: 'Zz' } }],
    ['mesmo sistema dos dois lados', { b: { system: 'mbti', codes: ['INTP'] } }],
    ['porquê vazio', { porque: '  ' }],
    ['absoluto "nunca"', { porque: 'Um INFP nunca seria 5.' }],
    ['absoluto "Não pode"', { titulo: 'Não pode ser 5' }],
    ['absoluto na contestação', { contestada: 'Isso é impossível de medir.' }],
    ['sem fonte e sem dedução', { deducao: false, fontes: [] }],
    ['link http', { fontes: [{ label: 'x', url: 'http://example.org' }] }],
    ['link de Discord', { fontes: [{ label: 'x', url: 'https://discord.gg/abc' }] }],
    ['link de PDF', { fontes: [{ label: 'x', url: 'https://example.org/livro.pdf' }] }],
  ])('%s gera erro', (_, patch) => {
    expect(bad(patch).length).toBeGreaterThan(0);
  });
  it('a lista real é válida e sem id repetido', () => {
    expect(LEITURAS.flatMap((l) => leituraErrors(l).map((e) => `${l.id}: ${e}`))).toEqual([]);
    expect(new Set(LEITURAS.map((l) => l.id)).size).toBe(LEITURAS.length);
  });
});

describe('groupByPair', () => {
  it('agrupa por par na ordem fixa, sem grupos vazios', () => {
    const apEnea = { ...AFINIDADE_INFP_4, id: 'x', a: { system: 'ap', codes: ['FLEV'] }, b: { system: 'eneagrama', types: [8] } } as Leitura;
    const groups = groupByPair([apEnea, TENSAO_INVERTIDA, AFINIDADE_INFP_4]);
    expect(groups.map((g) => g.pair)).toEqual(['MBTI × Eneagrama', 'Eneagrama × Psicosofia']);
    expect(groups[0].items.map((l) => l.id)).toEqual(['teste-invertida', 'teste-infp-4']);
  });
  it('lista vazia', () => {
    expect(groupByPair([])).toEqual([]);
  });
});

describe('linguagem absoluta', () => {
  it.each(['O 5 nem sempre se afasta dos sentimentos.', 'Não podemos afirmar isso.', 'Isso não poderia ser medido aqui.'])(
    'aceita a ressalva: %s',
    (porque) => {
      expect(leituraErrors({ ...AFINIDADE_INFP_4, porque })).toEqual([]);
    },
  );
  it.each(['Combinações impossíveis.', 'É impossi\u0301vel.', 'Ele sempre foge.'])('barra: %s', (porque) => {
    expect(leituraErrors({ ...AFINIDADE_INFP_4, porque }).length).toBeGreaterThan(0);
  });
});

describe('página pública', () => {
  it('/r/[id] não usa nada das leituras', () => {
    const src = readFileSync('src/app/r/[id]/page.tsx', 'utf8');
    expect(src).not.toMatch(/LeiturasCard|lib\/leituras|data\/leituras/);
  });
});
