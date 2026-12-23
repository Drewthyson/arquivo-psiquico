import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { AP_ORDER, AP_QUESTIONS } from '../src/lib/data/questions/ap';
import { BIGFIVE_QUESTIONS } from '../src/lib/data/questions/bigfive';
import { ENNEA_ORDER, ENNEA_QUESTIONS } from '../src/lib/data/questions/eneagrama';
import { SOCIO_ORDER, SOCIO_QUESTIONS } from '../src/lib/data/questions/socionics';
import { ALL_FICHAS, getFicha, SYSTEMS } from '../src/lib/data/fichas';
import { GLOSSARIO } from '../src/lib/data/glossario';
import { subtypeName } from '../src/lib/data/fichas/eneagrama';
import { AP_TYPE_CODES } from '../src/lib/data/fichas/ap';
import { sunSign } from '../src/lib/data/fichas/signos';
import { getItems, MODULE_IDS, MODULES } from '../src/lib/modules';
import { FONTES, fontesPrincipais, surnames } from '../src/lib/data/fontes';
import { BASIS_ORDER } from '../src/lib/data/systems';
import { SITE } from '../src/lib/site';
import { modelA } from '../src/lib/socionics';

const count = <T,>(xs: T[], pred: (x: T) => boolean) => xs.filter(pred).length;

describe('perguntas', () => {
  it('IDs são únicos em cada módulo e a ordem cobre todas as perguntas exatamente uma vez', () => {
    const check = (ids: string[], order: string[]) => {
      expect(new Set(ids).size).toBe(ids.length);
      expect([...order].sort()).toEqual([...ids].sort());
    };
    check(SOCIO_QUESTIONS.map((q) => q.id), SOCIO_ORDER);
    check(ENNEA_QUESTIONS.map((q) => q.id), ENNEA_ORDER);
    check(AP_QUESTIONS.map((q) => q.id), AP_ORDER);
    expect(new Set(BIGFIVE_QUESTIONS.map((q) => q.id)).size).toBe(50);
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

// ---------------------------------------------------------------- Fontes e selos

const normName = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

/** Citações no texto: "Goldberg (1992)", "Barrick & Mount, 1991", "Kotov et al., 2010", "Allport e Odbert, 1936". */
const CITATION = /([A-ZÀ-ÖØ-Þ][\p{L}'’-]+)(?: et al\.|,? (?:&|e) [A-ZÀ-ÖØ-Þ][\p{L}'’-]+)?,? \(?((?:18|19|20)\d{2})(?!\d)/gu;

const citationsIn = (text: string) => [...text.matchAll(CITATION)].map((m) => ({ name: m[1], year: Number(m[2]) }));

function hasFonte(name: string, year: number): boolean {
  return FONTES.some(
    (f) =>
      (f.year === year || f.originalYear === year) &&
      [surnames(f)[0], ...(f.short ? f.short.split(/[\s,&]+/) : [])].some((s) => normName(s) === normName(name)),
  );
}

/** Texto de uma página TSX com entidades e quebras de linha normalizadas. */
const pageText = (rel: string) =>
  readFileSync(new URL(rel, import.meta.url), 'utf8')
    .replace(/&amp;/g, '&')
    .replace(/\{' '\}/g, ' ')
    .replace(/\s+/g, ' ');

describe('fontes', () => {
  it('ids únicos, campos preenchidos e DOIs bem formados', () => {
    const ids = FONTES.map((f) => f.id);
    expect(new Set(ids).size).toBe(ids.length);
    const groups = new Set<string>([...SYSTEMS.map((s) => s.id), 'criterios', 'metodo']);
    for (const f of FONTES) {
      expect(f.id, f.id).toMatch(/^[a-z0-9-]+$/);
      expect(f.authors.length, f.id).toBeGreaterThan(0);
      expect(f.title.trim().length, f.id).toBeGreaterThan(3);
      expect(f.year, f.id).toBeGreaterThanOrEqual(1900);
      expect(f.year, f.id).toBeLessThanOrEqual(2026);
      expect(f.groups.length, f.id).toBeGreaterThan(0);
      for (const g of f.groups) expect(groups.has(g), `${f.id} → ${g}`).toBe(true);
      if (f.doi) expect(f.doi, f.id).toMatch(/^10\.\d{4,9}\/\S+$/);
      if (f.role === 'metodo') expect(['criterios', 'metodo']).toContain(f.groups[0]);
    }
  });

  it('todo sistema tem fontes e pelo menos uma fonte principal', () => {
    for (const s of SYSTEMS) {
      expect(FONTES.some((f) => f.groups.includes(s.id)), s.id).toBe(true);
      expect(fontesPrincipais(s.id).length, s.id).toBeGreaterThan(0);
    }
  });

  it('obras dos criadores e livros de divulgação nunca contam como evidência', () => {
    for (const f of FONTES) {
      if (f.kind === 'obra-original' || f.kind === 'divulgacao') expect(f.role, f.id).toBe('teoria');
    }
  });

  it('toda citação no texto do site tem a referência completa em /fontes', () => {
    const texts = [
      JSON.stringify(ALL_FICHAS),
      JSON.stringify(GLOSSARIO),
      JSON.stringify(SYSTEMS),
      JSON.stringify(MODULES),
      pageText('../src/app/metodologia/page.tsx'),
      pageText('../src/app/signo/page.tsx'),
      pageText('../src/app/page.tsx'),
      pageText('../src/components/results/ModuleResults.tsx'),
      pageText('../src/components/results/SocionicsResult.tsx'),
    ];
    const found = texts.flatMap(citationsIn);
    expect(found.length).toBeGreaterThan(40);
    const missing = found.filter((c) => !hasFonte(c.name, c.year)).map((c) => `${c.name} ${c.year}`);
    expect(missing).toEqual([]);
  });
});

describe('Sociônica nos textos', () => {
  const PAGES = [
    'page', 'acervo/page', 'teste/page', 'leituras/page', 'metodologia/page', 'privacidade/page', 'fontes/page', 'exemplo/page',
  ].map((p) => pageText(`../src/app/${p}.tsx`));
  const visible = [
    ...PAGES,
    JSON.stringify([SYSTEMS, GLOSSARIO, MODULES]),
    // Endereços das fichas continuam com "socionics" e não aparecem na tela.
    JSON.stringify(ALL_FICHAS),
    // Título de obra fica como foi publicado.
    JSON.stringify(FONTES.map(({ title: _title, where: _where, ...f }) => f)),
    SITE.description,
    readFileSync(new URL('../README.md', import.meta.url), 'utf8'),
    readFileSync(new URL('../package.json', import.meta.url), 'utf8'),
  ];

  it('o nome do sistema é "Sociônica"', () => {
    for (const t of visible) expect(t.match(/.{0,40}\bSocionics\b.{0,20}/)?.[0]).toBeUndefined();
  });

  it('nenhum texto oferece o teste de MBTI, que saiu do site', () => {
    const offers = visible.flatMap((t) => t.match(/.{0,30}testes? de MBTI.{0,30}/g) ?? []);
    for (const o of offers) expect(o).toMatch(/saiu do site|deu lugar/);
    expect(pageText('../src/app/teste/page.tsx')).not.toContain('MBTI');
  });

  it('a apresentação do site não lista o MBTI entre os sistemas', () => {
    const intro = readFileSync(new URL('../README.md', import.meta.url), 'utf8').split('\n\n')[1];
    const pkg = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8')).description as string;
    for (const t of [SITE.description, pkg, intro]) {
      expect(t).toContain('Sociônica');
      expect(t).not.toContain('MBTI');
    }
  });

  it('nenhum texto descreve o cálculo do teste antigo, que media quatro preferências', () => {
    for (const t of visible) expect(t.match(/.{0,40}(mede as quatro preferências|deduz (a ordem d)?as funções).{0,20}/)?.[0]).toBeUndefined();
  });

  it('o número de perguntas no resumo do teste é o real', () => {
    expect(MODULES.socionics.blurb.startsWith(`${SOCIO_QUESTIONS.length} escolhas`)).toBe(true);
  });

  it('a ficha de cada tipo traz as 8 funções nas posições do Modelo A', () => {
    const f = getFicha('socionics-lsi')!;
    const bullets = f.sections.find((s) => s.heading.includes('Modelo A'))!.bullets!;
    expect(bullets).toHaveLength(8);
    modelA('LSI').forEach((el, i) => expect(bullets[i]).toContain(`(${el})`));
  });

  it('páginas da internet usadas como fonte têm endereço e dizem o que foi conferido', () => {
    const sites = FONTES.filter((f) => f.kind === 'site');
    expect(sites.map((f) => f.id)).toContain('sociotype');
    // O Wikisocion mudou de endereço: wikisocion.net não serve mais como link.
    expect(FONTES.filter((f) => f.url?.includes('wikisocion.net')).map((f) => f.id)).toEqual([]);
    for (const f of sites) {
      expect(f.role, f.id).toBe('teoria');
      expect(f.url, f.id).toMatch(/^https:\/\//);
      expect(f.note, f.id).toBeTruthy();
    }
    for (const f of FONTES) if (f.url) expect(() => new URL(f.url!), f.id).not.toThrow();
  });

  it('as obras de quem criou a teoria estão nas fontes', () => {
    const names = FONTES.filter((f) => f.groups.includes('socionics')).flatMap(surnames);
    for (const n of ['Augustinavičiūtė', 'Kępiński', 'Jung']) expect(names).toContain(n);
  });
});

describe('ordem de credibilidade', () => {
  const rank = (b: string) => BASIS_ORDER.indexOf(b as (typeof BASIS_ORDER)[number]);
  const sorted = (xs: number[]) => [...xs].sort((a, b) => a - b);

  it('sistemas, fichas e módulos vêm do mais ao menos sustentado', () => {
    const sysRanks = SYSTEMS.map((s) => rank(s.basis));
    expect(sysRanks).toEqual(sorted(sysRanks));
    const sysIndex = (id: string) => SYSTEMS.findIndex((s) => s.id === id);
    const fichaOrder = ALL_FICHAS.map((f) => sysIndex(f.system));
    expect(fichaOrder).toEqual(sorted(fichaOrder));
    const modRanks = MODULE_IDS.map((id) => rank(MODULES[id].basis));
    expect(modRanks).toEqual(sorted(modRanks));
  });

  it('cada módulo tem o mesmo selo do sistema que mede', () => {
    for (const id of MODULE_IDS) expect(MODULES[id].basis, id).toBe(SYSTEMS.find((s) => s.id === id)!.basis);
  });
});

describe('banco: palpite no retorno', () => {
  it('o esquema cria a coluna self_type_before sem quebrar bancos já existentes', () => {
    const sql = readFileSync(new URL('../supabase/schema.sql', import.meta.url), 'utf8');
    expect(sql).toContain('alter table public.feedback add column if not exists self_type_before boolean;');
  });
});
