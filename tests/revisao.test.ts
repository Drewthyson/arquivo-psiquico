import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { Revisao } from '../src/components/Revisao';
import { partValue, towardItems } from '../src/lib/contest';
import { chanceText } from '../src/lib/declared';
import type { ResultsMap } from '../src/lib/types';
import { AP_VLEF, ENNEA_SP8, SOCIO_LSI } from './contest-fixtures';

function html(modulo: string, parte: string | undefined, initialResults: ResultsMap): string {
  return renderToStaticMarkup(createElement(Revisao, { modulo, parte, initialResults }));
}
function text(h: string): string {
  return h.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ');
}
function groups(h: string): number {
  return (h.match(/role="radiogroup"/g) ?? []).length;
}

describe('página de revisão', () => {
  it('cabeçalho, até 6 grupos e Salvar desativado', () => {
    const h = html('socionics', 'tipo', { socionics: SOCIO_LSI });
    const v = partValue(SOCIO_LSI, 'tipo');
    const t = text(h);
    expect(t).toContain(`Você tirou ${v.label} (${chanceText(v.p)})`);
    expect(t).toContain('Seu resultado vem das suas respostas.');
    const n = groups(h);
    expect(n).toBe(towardItems(SOCIO_LSI, 'tipo').length);
    expect(n).toBeGreaterThan(0);
    expect(n).toBeLessThanOrEqual(6);
    expect(h).toMatch(/<button[^>]*disabled=""[^>]*>Salvar revisão<\/button>/);
    expect(t).toContain('ver todas desse grupo');
    expect(t).toContain('Descartar');
    expect(t).toContain('Ainda não me reconheço');
    expect(t).not.toContain('Com essas mudanças');
    expect(h).toContain('href="/resultado#socionics"');
  });

  it('a resposta da pessoa vem marcada', () => {
    const h = html('socionics', 'tipo', { socionics: SOCIO_LSI });
    expect((h.match(/checked=""/g) ?? []).length).toBe(groups(h));
  });

  it('na Sociônica, a diferença entre as duas metades fica sempre à vista', () => {
    const h = html('socionics', 'tipo', { socionics: SOCIO_LSI });
    expect(text(h)).toContain('o que você faz com menos esforço');
    expect(text(h)).toContain('o que faz mais falta para você');
    expect(h).not.toContain('<details');
    expect(text(html('ap', 'ordem', { ap: AP_VLEF }))).not.toContain('com menos esforço');
  });

  it('Eneagrama e Psicosofia abrem', () => {
    expect(text(html('eneagrama', 'tipo', { eneagrama: ENNEA_SP8 }))).toContain('Você tirou Tipo 8');
    expect(text(html('ap', 'ordem', { ap: AP_VLEF }))).toContain('Você tirou VLEF');
  });

  it('entrada ruim ou sem resultado: aviso com link para o dossiê', () => {
    for (const h of [
      html('socionics', 'XX', { socionics: SOCIO_LSI }),
      html('bigfive', 'tipo', { socionics: SOCIO_LSI }),
      html('socionics', undefined, { socionics: SOCIO_LSI }),
      html('socionics', 'tipo', {}),
    ]) {
      expect(text(h)).toContain('Não há o que revisar aqui.');
      expect(h).toContain('href="/resultado"');
    }
  });
});
