import { describe, expect, it } from 'vitest';
import { getFicha } from '../src/lib/data/fichas';
import { AP_TYPE_CODES, ASPECT_NAMES } from '../src/lib/data/fichas/ap';
import { AREAS_PSICOSOFIA, TIPOS_PSICOSOFIA } from '../src/lib/data/fichas/ap-comunidade';
import { AP_ASPECTS } from '../src/lib/scoring/ap';
import type { ApAspect } from '../src/lib/types';

const section = (slug: string, heading: string) => getFicha(slug)!.sections.find((s) => s.heading === heading)!;

const typeTexts = Object.values(TIPOS_PSICOSOFIA).flatMap((t) => [...t.retrato, ...t.sinais, t.firmes, t.sensivel, t.divergencia]);
const areaTexts = Object.values(AREAS_PSICOSOFIA).flatMap((a) => [a.reune, ...a.sinais, ...a.divergencia]);

describe('fichas dos 24 tipos da Psicosofia', () => {
  it('cada tipo tem todas as partes e cita os dois lados da divergência', () => {
    expect(Object.keys(TIPOS_PSICOSOFIA).sort()).toEqual([...AP_TYPE_CODES].sort());
    for (const [code, t] of Object.entries(TIPOS_PSICOSOFIA)) {
      expect(t.retrato, code).toHaveLength(2);
      expect(t.sinais, code).toHaveLength(4);
      expect(t.divergencia, code).toMatch(/Best Socionics/);
      // As áreas firmes são a 1ª e a 2ª do código, e nenhuma outra.
      const named = AP_ASPECTS.filter((a) => t.firmes.includes(ASPECT_NAMES[a]) || (a === 'F' && /\bcorpo\b/.test(t.firmes)));
      for (const a of code.slice(0, 2)) expect(named, code).toContain(a);
    }
  });

  it('nada se repete, nem fala em absolutos, doença, gente famosa ou ofensa', () => {
    const all = [...typeTexts, ...areaTexts];
    expect(new Set(all).size).toBe(all.length);
    for (const t of all) {
      expect(t).not.toMatch(/\bnunca\b|\bsempre\b|imposs[ií]ve|não pode\b/i);
      expect(t).not.toMatch(/transtorno|depress[ãi]|narcis|borderline|obsessiv|paranoi|bipolar|vício|doença|patol|anorex/i);
      expect(t).not.toMatch(/Einstein|Napole|Lenin|Tolst|S[óo]crates|Plat[ãa]o|Akhm|Ahmat|Pushkin|Goethe|Tch?[eé]kh|Rousseau|Augustin|Epicur|Pascal|Bukhar|Lao/i);
      expect(t).not.toMatch(/burr|idiot|perigos|crimin|tiran|covarde/i);
    }
  });

  it.each(AP_TYPE_CODES)('a ficha %s mostra as partes novas, com a fonte de cada uma', (code) => {
    const slug = `ap-${code.toLowerCase()}`;
    for (const h of [
      'Retrato',
      'Sinais no dia a dia',
      'As duas áreas firmes',
      'O ponto sensível',
      'Com quem costuma ser confundido',
      'Onde os autores discordam',
      'Posição por posição',
      'Como ler',
      'Leia com cautela',
    ]) {
      expect(section(slug, h), h).toBeDefined();
      expect(section(slug, h).fontes?.length, h).toBeGreaterThan(0);
    }
    const [a, b, c, d] = code;
    const confused = section(slug, 'Com quem costuma ser confundido').bullets!;
    expect(confused[0]).toMatch(new RegExp(`^${d + b + c + a}:`)); // troca a 1ª com a 4ª
    expect(confused[1]).toMatch(new RegExp(`^${a + d + c + b}:`)); // troca a 2ª com a 4ª
    expect(getFicha(slug)!.related).toEqual(expect.arrayContaining([`ap-${(d + b + c + a).toLowerCase()}`]));
  });
});

describe('fichas das 4 áreas', () => {
  it.each(AP_ASPECTS)('a ficha da área %s tem posições, sinais e divergência, com fonte', (a: ApAspect) => {
    const slug = `ap-aspecto-${a.toLowerCase()}`;
    for (const h of ['O que entra aqui', 'As quatro posições', 'Sinais de cada posição', 'Onde os autores discordam', 'Leia com cautela']) {
      expect(section(slug, h), h).toBeDefined();
      expect(section(slug, h).fontes?.length, h).toBeGreaterThan(0);
    }
    expect(section(slug, 'Sinais de cada posição').bullets).toHaveLength(4);
  });

  it('nenhuma ficha diz mais que não existe estudo', () => {
    for (const code of AP_TYPE_CODES) {
      const text = JSON.stringify(getFicha(`ap-${code.toLowerCase()}`));
      expect(text).not.toMatch(/não tem estudos|nenhum estudo empírico/);
      expect(text).toContain('Zvonareva, 2026');
    }
  });
});
