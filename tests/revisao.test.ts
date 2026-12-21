import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { Revisao } from '../src/components/Revisao';
import { partValue, towardItems } from '../src/lib/contest';
import { chanceText } from '../src/lib/declared';
import type { ResultsMap } from '../src/lib/types';
import { AP_VLEF, ENNEA_SP8, MBTI_ISTP } from './contest-fixtures';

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
    const h = html('mbti', 'EI', { mbti: MBTI_ISTP });
    const v = partValue(MBTI_ISTP, 'EI');
    const t = text(h);
    expect(t).toContain(`Você tirou ${v.label} (${chanceText(v.p)})`);
    expect(t).toContain('Seu resultado vem das suas respostas.');
    const n = groups(h);
    expect(n).toBe(towardItems(MBTI_ISTP, 'EI').length);
    expect(n).toBeGreaterThan(0);
    expect(n).toBeLessThanOrEqual(6);
    expect(h).toMatch(/<button[^>]*disabled=""[^>]*>Salvar revisão<\/button>/);
    expect(t).toContain('ver todas desse grupo');
    expect(t).toContain('Descartar');
    expect(t).toContain('Ainda não me reconheço');
    expect(t).not.toContain('Com essas mudanças');
    expect(h).toContain('href="/resultado#mbti"');
  });

  it('a resposta da pessoa vem marcada', () => {
    const h = html('mbti', 'EI', { mbti: MBTI_ISTP });
    expect((h.match(/checked=""/g) ?? []).length).toBe(groups(h));
  });

  it('Eneagrama e Psicosofia abrem', () => {
    expect(text(html('eneagrama', 'tipo', { eneagrama: ENNEA_SP8 }))).toContain('Você tirou Tipo 8');
    expect(text(html('ap', 'ordem', { ap: AP_VLEF }))).toContain('Você tirou VLEF');
  });

  it('entrada ruim ou sem resultado: aviso com link para o dossiê', () => {
    for (const h of [
      html('mbti', 'XX', { mbti: MBTI_ISTP }),
      html('bigfive', 'EI', { mbti: MBTI_ISTP }),
      html('mbti', undefined, { mbti: MBTI_ISTP }),
      html('mbti', 'EI', {}),
    ]) {
      expect(text(h)).toContain('Não há o que revisar aqui.');
      expect(h).toContain('href="/resultado"');
    }
  });
});
