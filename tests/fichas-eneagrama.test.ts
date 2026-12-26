import { describe, expect, it } from 'vitest';
import { getFicha } from '../src/lib/data/fichas';
import { INSTINTOS_ENEAGRAMA, TIPOS_ENEAGRAMA } from '../src/lib/data/fichas/eneagrama-comunidade';
import { ENNEA_TYPES, INSTINCTS } from '../src/lib/scoring/eneagrama';
import type { EnneaType, Instinct } from '../src/lib/types';

const section = (slug: string, heading: string) => getFicha(slug)!.sections.find((s) => s.heading === heading)!;
const entries = Object.entries(TIPOS_ENEAGRAMA).map(([t, x]) => [Number(t) as EnneaType, x] as const);

const typeTexts = entries.flatMap(([, t]) => [
  ...t.move,
  ...t.sinais,
  ...t.asas,
  t.pressao,
  t.cresce,
  ...t.confunde.map((c) => c.text),
  t.contratipo.text,
  t.divergencia,
]);
const instinctTexts = Object.values(INSTINTOS_ENEAGRAMA).flatMap((i) => [...i.sinais, ...i.confunde, i.divergencia]);

describe('fichas dos 9 tipos do Eneagrama', () => {
  it('cada tipo tem todas as partes', () => {
    expect(entries.map(([t]) => t)).toEqual(ENNEA_TYPES);
    for (const [type, t] of entries) {
      expect(t.move, `${type}`).toHaveLength(2);
      expect(t.sinais.length, `${type}`).toBeGreaterThanOrEqual(4);
      expect(t.sinais.length, `${type}`).toBeLessThanOrEqual(6);
      expect(t.asas, `${type}`).toHaveLength(2);
      const others = t.confunde.map((c) => c.type);
      expect(others, `${type}`).toHaveLength(3);
      expect(new Set(others).size, `${type}`).toBe(3);
      expect(others, `${type}`).not.toContain(type);
      expect(t.divergencia, `${type}`).toMatch(/Enneagram Institute|Eclectic Energies|Chestnut-Paes|Sociotype|Naranjo/);
    }
  });

  it('o contratipo de cada tipo segue a lista de Naranjo e Chestnut', () => {
    const got = entries.map(([type, t]) => `${t.contratipo.inst}${type}`);
    expect(got).toEqual(['sx1', 'sp2', 'sp3', 'sp4', 'sx5', 'sx6', 'so7', 'so8', 'so9']);
  });

  it('nada se repete, nem fala em absolutos, doença ou gente famosa', () => {
    const all = [...typeTexts, ...instinctTexts];
    expect(new Set(all).size).toBe(all.length);
    for (const t of all) {
      expect(t).not.toMatch(/\bnunca\b|\bsempre\b|imposs[ií]ve|não pode\b/i);
      expect(t).not.toMatch(/transtorno|depress[ãi]|narcis|borderline|obsessiv|paranoi|bipolar|vício|doença|patol/i);
      expect(t).not.toMatch(/\b(?:sp|so|sx)[1-9]\b|\b[1-9]w[1-9]\b/); // sigla pede explicação
    }
  });

  it.each(ENNEA_TYPES)('a ficha do tipo %i mostra as partes novas, com a fonte de cada uma', (type) => {
    const slug = `eneagrama-${type}`;
    for (const h of [
      'O que move por dentro',
      'Como costuma funcionar',
      'Sinais no dia a dia',
      'As duas asas',
      'Sob pressão e quando cresce',
      'Com quem costuma ser confundido',
      'Os três subtipos (Naranjo)',
      'O contratipo',
      'Onde os autores discordam',
    ]) {
      expect(section(slug, h), h).toBeDefined();
      expect(section(slug, h).fontes?.length, h).toBeGreaterThan(0);
    }
    const left = type === 1 ? 9 : type - 1;
    const right = type === 9 ? 1 : type + 1;
    const wings = section(slug, 'As duas asas').bullets!;
    expect(wings[0]).toContain(`${type}w${left}`);
    expect(wings[1]).toContain(`${type}w${right}`);
    const confused = section(slug, 'Com quem costuma ser confundido').bullets!;
    TIPOS_ENEAGRAMA[type].confunde.forEach((c, i) => expect(confused[i]).toContain(`Tipo ${c.type}`));
  });
});

describe('fichas dos 3 instintos', () => {
  it.each(INSTINCTS)('a ficha de %s tem sinais, confusões e divergência, com fonte', (inst: Instinct) => {
    const i = INSTINTOS_ENEAGRAMA[inst];
    expect(i.sinais.length).toBeGreaterThanOrEqual(4);
    expect(i.sinais.length).toBeLessThanOrEqual(6);
    expect(i.confunde.length).toBeGreaterThanOrEqual(2);
    for (const h of ['Como aparece', 'Sinais no dia a dia', 'O que costuma ser confundido', 'Onde os autores discordam']) {
      expect(section(`instinto-${inst}`, h), h).toBeDefined();
      expect(section(`instinto-${inst}`, h).fontes?.length, h).toBeGreaterThan(0);
    }
  });
});
