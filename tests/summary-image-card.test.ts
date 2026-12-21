import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { SummaryImageCard } from '../src/components/SummaryImageCard';
import type { ResultsMap } from '../src/lib/types';
import { ap } from './leituras-fixtures';

describe('cartão da imagem do resumo', () => {
  it('mostra o botão quando há resultados', () => {
    const results = {
      ap: { module: 'ap', version: 'x', completedAt: '', summary: ap([['VLEF', 0.4]]), quality: {}, answers: {}, picks: {}, times: {} },
    } as unknown as ResultsMap;
    const html = renderToStaticMarkup(createElement(SummaryImageCard, { results }));
    expect(html).toContain('Baixar imagem do resumo');
    expect(html).toContain('Imagem');
    expect(html).toContain('gerada aqui no seu navegador');
  });

  it('sem resultados não aparece', () => {
    expect(renderToStaticMarkup(createElement(SummaryImageCard, { results: {} }))).toBe('');
  });
});
