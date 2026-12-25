import type { ReactElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import FichaPage from '../src/app/ficha/[slug]/page';
import FontesPage from '../src/app/fontes/page';
import { ALL_FICHAS } from '../src/lib/data/fichas';
import { FONTES, ORIGEM_INFO, ORIGEM_ORDER, origemOf, sectionOrigens, type FonteKind } from '../src/lib/data/fontes';

const byKind = (kind: FonteKind) => origemOf({ ...FONTES[0], kind });
const ids = new Set(FONTES.map((f) => f.id));
const sections = ALL_FICHAS.flatMap((f) => f.sections.map((s) => ({ slug: f.slug, s })));

describe('origem das fontes', () => {
  it('cada espécie de fonte tem uma origem só', () => {
    for (const k of ['meta-analise', 'revisao', 'artigo', 'manual', 'livro', 'norma'] as const) expect(byKind(k), k).toBe('estudo');
    for (const k of ['obra-original', 'divulgacao'] as const) expect(byKind(k), k).toBe('autor');
    expect(byKind('site')).toBe('site');
    expect(byKind('forum')).toBe('forum');
  });

  it('as cinco origens têm nome e explicação', () => {
    expect(ORIGEM_ORDER).toEqual(['estudo', 'autor', 'site', 'forum', 'deducao']);
    for (const o of ORIGEM_ORDER) {
      expect(ORIGEM_INFO[o].label.length, o).toBeGreaterThan(3);
      expect(ORIGEM_INFO[o].description.length, o).toBeGreaterThan(20);
    }
  });

  it('site e fórum contam o que a comunidade diz, e não provam a teoria', () => {
    for (const f of FONTES.filter((x) => x.kind === 'site' || x.kind === 'forum')) {
      expect(f.role, f.id).toBe('teoria');
      expect(f.url, f.id).toMatch(/^https:\/\//);
      expect(f.note, f.id).toBeTruthy();
    }
  });
});

describe('origem de cada parte da ficha', () => {
  it('toda fonte citada numa parte existe em /fontes', () => {
    for (const { slug, s } of sections) for (const id of s.fontes ?? []) expect(ids.has(id), `${slug} → ${id}`).toBe(true);
  });

  it('as origens saem das fontes, sem repetir, e a dedução vem por último', () => {
    expect(sectionOrigens({ heading: 'x' })).toEqual([]);
    expect(sectionOrigens({ heading: 'x', deducao: true })).toEqual(['deducao']);
    expect(sectionOrigens({ heading: 'x', fontes: ['sociotype', 'sociotype-elements', 'jung-1921'], deducao: true })).toEqual([
      'autor',
      'site',
      'deducao',
    ]);
  });

  it('a página da ficha mostra a etiqueta e leva à fonte', async () => {
    const html = renderToStaticMarkup((await FichaPage({ params: Promise.resolve({ slug: 'socionics-lsi' }) })) as ReactElement);
    expect(html).toContain('origem-site');
    expect(html).toContain('href="/fontes#sociotype"');
  });

  it('a página de fontes explica as cinco origens e marca cada referência', () => {
    const html = renderToStaticMarkup(FontesPage());
    for (const o of ORIGEM_ORDER) expect(html, o).toContain(ORIGEM_INFO[o].description);
    expect(html.match(/<li id=/g)).toHaveLength(FONTES.length);
    for (const f of FONTES) expect(html, f.id).toMatch(new RegExp(`<li id="${f.id}"><span class="tag origem origem-${origemOf(f)}"`));
  });
});
