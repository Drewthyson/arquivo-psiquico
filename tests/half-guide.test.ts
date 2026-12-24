import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { HalfGuide } from '../src/components/HalfGuide';

const html = (active?: 'forca' | 'valor') => renderToStaticMarkup(createElement(HalfGuide, { active }));
/** Títulos marcados como os da pergunta atual. */
const current = (h: string) => [...h.matchAll(/aria-current="true"[^>]*>\s*<dt>([^<]+)/g)].map((m) => m[1]);

describe('explicação das duas metades da Sociônica', () => {
  it('mostra as duas, sem nada para abrir', () => {
    for (const h of [html(), html('forca'), html('valor')]) {
      expect(h).toContain('Sai mais fácil');
      expect(h).toContain('Pesa mais');
      expect(h).not.toMatch(/<details|<button|hidden/);
    }
  });

  it('destaca a metade da pergunta atual', () => {
    expect(current(html('forca'))).toEqual(['Sai mais fácil']);
    expect(current(html('valor'))).toEqual(['Pesa mais']);
    expect(current(html())).toEqual([]);
  });
});
