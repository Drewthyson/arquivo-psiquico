import { describe, expect, it } from 'vitest';
import { getFicha } from '../src/lib/data/fichas';
import { TIPOS_COMUNIDADE } from '../src/lib/data/fichas/socionics-comunidade';
import { modelA, relationOf, RELATIONS, SOCIO_CODES, SOCIO_ELEMENTS, type RelationId } from '../src/lib/socionics';

const section = (slug: string, heading: string) => getFicha(slug)!.sections.find((s) => s.heading === heading)!;

describe('fichas dos 16 tipos', () => {
  it('cada tipo tem retrato, sinais, divergência e dois subtipos', () => {
    expect(Object.keys(TIPOS_COMUNIDADE).sort()).toEqual([...SOCIO_CODES].sort());
    for (const [code, t] of Object.entries(TIPOS_COMUNIDADE)) {
      expect(t.retrato.length, code).toBeGreaterThanOrEqual(2);
      expect(t.sinais.length, code).toBeGreaterThanOrEqual(4);
      expect(t.sinais.length, code).toBeLessThanOrEqual(6);
      expect(t.divergencia, code).toMatch(/Filatova|Gulenko/);
      expect(t.subtipos, code).toHaveLength(2);
    }
  });

  it('nenhum texto se repete entre tipos, nem fala em absolutos', () => {
    const texts = Object.values(TIPOS_COMUNIDADE).flatMap((t) => [...t.retrato, ...t.sinais, t.divergencia, ...t.subtipos]);
    expect(new Set(texts).size).toBe(texts.length);
    for (const t of texts) {
      expect(t).not.toMatch(/\bnunca\b|\bsempre\b|imposs[ií]ve|não pode\b|Socionics/i);
      // Sigla ou letra de função pede explicação que o texto corrido não dá.
      expect(t).not.toMatch(/\b[NSTF][ei]\b/);
    }
  });

  it('a ficha traz as partes novas, com a fonte de cada uma', () => {
    for (const code of SOCIO_CODES) {
      const slug = `socionics-${code.toLowerCase()}`;
      for (const h of ['Retrato', 'Sinais no dia a dia', 'Onde os autores discordam', 'Dois subtipos', 'Relações com outros tipos']) {
        expect(section(slug, h), `${code} · ${h}`).toBeDefined();
        expect(section(slug, h).fontes?.length, `${code} · ${h}`).toBeGreaterThan(0);
      }
      // O resumo já abre a página: repetir o texto logo abaixo seria ruído.
      expect(getFicha(slug)!.sections.flatMap((s) => s.paragraphs ?? [])).not.toContain(getFicha(slug)!.summary);
    }
  });

  it('os subtipos seguem a base e a criativa do tipo', () => {
    for (const code of SOCIO_CODES) {
      const [base, creative] = modelA(code);
      const bullets = section(`socionics-${code.toLowerCase()}`, 'Dois subtipos').bullets!;
      expect(bullets[0]).toContain(`(${base})`);
      expect(bullets[1]).toContain(`(${creative})`);
    }
  });
});

describe('relações entre tipos', () => {
  const IDS = Object.keys(RELATIONS) as RelationId[];

  it.each([
    ['ILE', 'SEI', 'dual'],
    ['LSI', 'EIE', 'dual'],
    ['ILE', 'ESE', 'ativacao'],
    ['SLI', 'EII', 'ativacao'],
    ['ILE', 'LII', 'espelho'],
    ['LSI', 'SLE', 'espelho'],
    ['ILE', 'ESI', 'conflito'],
    ['LSI', 'IEE', 'conflito'],
    ['ILE', 'ILE', null],
    ['ILE', 'LIE', null],
  ])('%s e %s: %s, como na tabela do Wikisocion', (a, b, expected) => {
    expect(relationOf(a, b)).toBe(expected);
    expect(relationOf(b, a)).toBe(expected);
  });

  it('cada tipo tem exatamente um par de cada relação', () => {
    for (const a of SOCIO_CODES) {
      for (const id of IDS) expect(SOCIO_CODES.filter((b) => relationOf(a, b) === id), `${a} ${id}`).toHaveLength(1);
    }
  });

  it('código desconhecido não tem relação', () => {
    expect(relationOf('XXX', 'ILE')).toBeNull();
    expect(relationOf('ILE', 'XXX')).toBeNull();
    expect(relationOf('XXX', 'YYY')).toBeNull();
  });
});

describe('fichas das 8 funções', () => {
  it('cada função mostra como aparece na fala, com exemplos só dela', () => {
    const all = SOCIO_ELEMENTS.flatMap((el) => {
      const s = section(`funcao-${el.toLowerCase()}`, 'Como aparece na fala');
      expect(s, el).toBeDefined();
      expect(s.fontes, el).toContain('wikisocion-vocabulario');
      expect(s.bullets, el).toHaveLength(4);
      return s.bullets!;
    });
    expect(new Set(all).size).toBe(all.length);
  });

  it('todas as partes, fora o aviso final, dizem de onde vieram', () => {
    for (const el of SOCIO_ELEMENTS) {
      for (const s of getFicha(`funcao-${el.toLowerCase()}`)!.sections.filter((x) => x.heading !== 'Leia com cautela')) {
        expect(s.fontes?.length, `${el} · ${s.heading}`).toBeGreaterThan(0);
      }
    }
  });
});
