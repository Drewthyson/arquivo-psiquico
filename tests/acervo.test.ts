import { createElement, type ReactElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { readFileSync } from 'fs';
import { describe, expect, it } from 'vitest';
import FichaPage from '../src/app/ficha/[slug]/page';
import sitemap from '../src/app/sitemap';
import { Catalog } from '../src/components/Catalog';
import { ACERVO_FICHAS, basisOf, getFicha, toCard } from '../src/lib/data/fichas';
import { equivalentForSearch } from '../src/lib/mbti';
import { ELEMENT_TEXT, modelA, POSITIONS, SOCIO_CODES, SOCIO_ELEMENTS } from '../src/lib/socionics';

const page = (rel: string) => readFileSync(new URL(`../src/app/${rel}/page.tsx`, import.meta.url), 'utf8');
const fichaHtml = async (slug: string) =>
  renderToStaticMarkup((await FichaPage({ params: Promise.resolve({ slug }) })) as ReactElement);

describe('acervo sem o MBTI', () => {
  it('a lista não tem fichas de MBTI, mas as páginas continuam abrindo', () => {
    expect(ACERVO_FICHAS.filter((f) => f.system === 'mbti')).toEqual([]);
    expect(ACERVO_FICHAS).toHaveLength(81);
    expect(getFicha('mbti-istp')).toBeDefined();
  });

  it('os filtros só mostram sistemas e selos que têm ficha na lista', () => {
    const html = renderToStaticMarkup(createElement(Catalog, { cards: ACERVO_FICHAS.map(toCard) }));
    expect(html).toContain('Sociônica<span class="count">16</span>');
    expect(html).not.toContain('MBTI');
    expect(html).not.toContain('Evidência parcial');
    expect(html).toContain('Evidência limitada');
  });

  it('nenhuma ficha da lista tem cartão que leva a uma de MBTI', () => {
    for (const f of ACERVO_FICHAS) expect((f.related ?? []).filter((r) => r.startsWith('mbti-')), f.slug).toEqual([]);
  });

  it('o mapa do site traz as fichas da lista e deixa as de MBTI de fora', () => {
    const urls = sitemap().map((u) => u.url);
    expect(urls.some((u) => u.endsWith('/ficha/socionics-lsi'))).toBe(true);
    expect(urls.filter((u) => u.includes('/ficha/mbti-'))).toEqual([]);
  });

  it('a página de MBTI não ganha número de página do acervo', async () => {
    expect(await fichaHtml('socionics-lsi')).toContain('Pág.');
    const mbti = await fichaHtml('mbti-istp');
    expect(mbti).not.toContain('Pág.');
    expect(mbti).toContain('só como equivalente');
  });

  it('quem busca uma sigla do MBTI recebe o equivalente pelas funções', () => {
    // INTJ equivale a ILI; a busca por texto acharia LII, que na Sociônica se escreve INTj.
    expect(equivalentForSearch('INTJ')).toEqual({ mbti: 'INTJ', socionics: 'ILI' });
    expect(equivalentForSearch(' intj ')).toEqual({ mbti: 'INTJ', socionics: 'ILI' });
    expect(equivalentForSearch('INTj')).toBeNull(); // grafia da Sociônica
    expect(equivalentForSearch('LSI')).toBeNull();
    expect(equivalentForSearch('')).toBeNull();
  });

  it('os textos não dizem que o MBTI está no acervo', () => {
    expect(page('acervo')).not.toContain('MBTI');
    const readme = readFileSync(new URL('../README.md', import.meta.url), 'utf8');
    for (const t of [page('metodologia'), readme]) {
      expect(t.replace(/\s+/g, ' ')).not.toMatch(/continuam? no acervo|só no acervo/);
    }
  });
});

describe('fichas de Funções pela Sociônica', () => {
  const ficha = (el: string) => getFicha(`funcao-${el.toLowerCase()}`)!;

  it('usam o mesmo nome que aparece no resultado', () => {
    for (const el of SOCIO_ELEMENTS) expect(ficha(el).title).toBe(ELEMENT_TEXT[el].name);
  });

  it('dizem quais tipos têm a função em cada posição do Modelo A', () => {
    for (const el of SOCIO_ELEMENTS) {
      const bullets = ficha(el).sections.find((s) => s.bullets?.length === 8)!.bullets!;
      POSITIONS.forEach((p, i) => {
        const types = SOCIO_CODES.filter((c) => modelA(c)[i] === el);
        expect(types).toHaveLength(2);
        expect(bullets[i]).toContain(p.name);
        for (const t of types) expect(bullets[i], `${el} ${p.name}`).toContain(t);
      });
    }
  });

  it('têm o selo da Sociônica, de onde vêm as definições', () => {
    for (const el of SOCIO_ELEMENTS) expect(basisOf(ficha(el))).toBe(basisOf(getFicha('socionics-lsi')!));
  });

  it('não usam a ordem de funções do MBTI', () => {
    for (const el of SOCIO_ELEMENTS) expect(JSON.stringify(ficha(el))).not.toMatch(/dominante|auxiliar|terciária|inferior|Grant|Beebe/i);
  });

  it('levam aos tipos que têm a função no Ego', () => {
    expect(ficha('Ti').related!.sort()).toEqual(['socionics-ile', 'socionics-lii', 'socionics-lsi', 'socionics-sle']);
  });
});
