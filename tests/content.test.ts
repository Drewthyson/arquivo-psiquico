import { describe, expect, it } from 'vitest';
import { AP_ORDER, AP_QUESTIONS } from '../src/lib/data/questions/ap';
import { BIGFIVE_QUESTIONS } from '../src/lib/data/questions/bigfive';
import { ENNEA_ORDER, ENNEA_QUESTIONS } from '../src/lib/data/questions/eneagrama';
import { MBTI_ORDER, MBTI_QUESTIONS } from '../src/lib/data/questions/mbti';
import { ALL_FICHAS, getFicha, SYSTEMS } from '../src/lib/data/fichas';
import { GLOSSARIO } from '../src/lib/data/glossario';
import { subtypeName } from '../src/lib/data/fichas/eneagrama';
import { AP_TYPE_CODES } from '../src/lib/data/fichas/ap';
import { sunSign } from '../src/lib/data/fichas/signos';
import { getItems, MODULE_IDS } from '../src/lib/modules';

const count = <T,>(xs: T[], pred: (x: T) => boolean) => xs.filter(pred).length;

describe('perguntas', () => {
  it('IDs são únicos em cada módulo e a ordem cobre todas as perguntas exatamente uma vez', () => {
    const check = (ids: string[], order: string[]) => {
      expect(new Set(ids).size).toBe(ids.length);
      expect([...order].sort()).toEqual([...ids].sort());
    };
    check(MBTI_QUESTIONS.map((q) => q.id), MBTI_ORDER);
    check(ENNEA_QUESTIONS.map((q) => q.id), ENNEA_ORDER);
    check(AP_QUESTIONS.map((q) => q.id), AP_ORDER);
    expect(new Set(BIGFIVE_QUESTIONS.map((q) => q.id)).size).toBe(50);
  });

  it('MBTI tem 8 itens por eixo', () => {
    for (const axis of ['EI', 'SN', 'TF', 'JP'] as const) {
      expect(count(MBTI_QUESTIONS, (q) => q.axis === axis)).toBe(8);
    }
  });

  it('IPIP-50 tem 10 itens por fator com as chaves do original', () => {
    const expected: Record<string, [number, number]> = { E: [5, 5], A: [6, 4], C: [6, 4], N: [8, 2], O: [7, 3] };
    for (const [factor, [pos, neg]] of Object.entries(expected)) {
      expect(count(BIGFIVE_QUESTIONS, (q) => q.factor === factor && q.key === 1)).toBe(pos);
      expect(count(BIGFIVE_QUESTIONS, (q) => q.factor === factor && q.key === -1)).toBe(neg);
    }
  });

  it('Eneagrama tem 4 itens por tipo e por instinto', () => {
    for (const t of [1, 2, 3, 4, 5, 6, 7, 8, 9, 'sp', 'so', 'sx']) {
      expect(count(ENNEA_QUESTIONS, (q) => q.target === t)).toBe(4);
    }
  });

  it('Psicosofia tem 4 situações por aspecto, cada uma com 4 opções diferentes', () => {
    for (const a of ['V', 'L', 'E', 'F']) {
      expect(count(AP_QUESTIONS, (q) => q.aspect === a)).toBe(4);
    }
    for (const q of AP_QUESTIONS) expect(new Set(q.options).size).toBe(4);
  });

  it('nenhum texto de pergunta está vazio', () => {
    for (const id of MODULE_IDS) {
      for (const item of getItems(id)) {
        const texts = item.kind === 'bipolar' ? [item.prompt, item.a, item.b] : item.kind === 'likert' ? [item.text] : [item.prompt, ...item.options.map((o) => o.text)];
        for (const t of texts) expect(t.trim().length).toBeGreaterThan(5);
      }
    }
  });
});

describe('fichas', () => {
  it('slugs são únicos e seguros para URL', () => {
    const slugs = ALL_FICHAS.map((f) => f.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
    for (const s of slugs) expect(s).toMatch(/^[a-z0-9-]+$/);
  });

  it('todas as fichas relacionadas existem (sem link quebrado)', () => {
    for (const f of ALL_FICHAS) {
      for (const r of f.related ?? []) {
        expect(getFicha(r), `${f.slug} → ${r}`).toBeDefined();
      }
    }
  });

  it('quantidade de fichas por sistema', () => {
    const by = (id: string) => count(ALL_FICHAS, (f) => f.system === id);
    expect(by('mbti')).toBe(16);
    expect(by('funcoes')).toBe(8);
    expect(by('bigfive')).toBe(5);
    expect(by('eneagrama')).toBe(9);
    expect(by('instintos')).toBe(3);
    expect(by('ap')).toBe(28);
    expect(by('socionics')).toBe(16);
    expect(by('signos')).toBe(12);
    expect(SYSTEMS.every((s) => by(s.id) > 0)).toBe(true);
  });

  it('cada ficha tem conteúdo mínimo', () => {
    for (const f of ALL_FICHAS) {
      expect(f.title.length, f.slug).toBeGreaterThan(2);
      expect(f.summary.length, f.slug).toBeGreaterThan(20);
      expect(f.sections.length, f.slug).toBeGreaterThan(0);
    }
  });

  it('os 24 tipos da Psicosofia são distintos e os 27 subtipos têm nome', () => {
    expect(new Set(AP_TYPE_CODES).size).toBe(24);
    for (const i of ['sp', 'so', 'sx']) for (let t = 1; t <= 9; t++) expect(subtypeName(`${i}${t}`)).toBeTruthy();
  });

  it('links do glossário apontam para fichas ou páginas existentes', () => {
    const pages = ['/metodologia', '/signo', '/teste', '/fontes', '/glossario'];
    for (const g of GLOSSARIO) {
      if (!g.href) continue;
      if (g.href.startsWith('/ficha/')) expect(getFicha(g.href.replace('/ficha/', '')), g.href).toBeDefined();
      else expect(pages).toContain(g.href);
    }
  });
});

describe('signo solar', () => {
  it('calcula signos e cúspides', () => {
    expect(sunSign(1, 1)?.sign.name).toBe('Capricórnio');
    expect(sunSign(12, 31)?.sign.name).toBe('Capricórnio');
    expect(sunSign(7, 10)?.sign.name).toBe('Câncer');
    expect(sunSign(3, 21)?.cusp).toBe(true);
    expect(sunSign(3, 21)?.other?.name).toBe('Peixes');
    expect(sunSign(8, 1)?.cusp).toBe(false);
    expect(sunSign(13, 1)).toBeNull();
    // todos os dias do ano têm signo
    for (let m = 1; m <= 12; m++) for (let d = 1; d <= 28; d++) expect(sunSign(m, d)).not.toBeNull();
  });
});
