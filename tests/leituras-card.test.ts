import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { LeiturasCard } from '../src/components/results/LeiturasCard';
import type { Leitura, LeituraSummaries } from '../src/lib/leituras';
import { AFINIDADE_INFP_4, ennea, INFP_5, mbti, TENSAO_FI_5 } from './leituras-fixtures';

function html(summaries: LeituraSummaries, list: Leitura[]): string {
  return renderToStaticMarkup(createElement(LeiturasCard, { summaries, list }));
}
function text(summaries: LeituraSummaries, list: Leitura[]): string {
  return html(summaries, list).replace(/<[^>]+>/g, '').replace(/\s+/g, ' ');
}

describe('cartão das leituras', () => {
  it('tensão aparece com porquê, vizinhos e aviso', () => {
    const t = text(INFP_5, [TENSAO_FI_5]);
    expect(t).toContain('Leitura da comunidade · fora da escala A–E');
    expect(t).toContain(TENSAO_FI_5.titulo);
    expect(t).toContain(TENSAO_FI_5.porque);
    expect(t).toContain('Se não se reconheceu, seus vizinhos são:');
    expect(t).toContain('Eneagrama 4 (31%)');
    expect(t).toContain('INTP (12%)');
    expect(t).toContain('Isso não muda o seu resultado.');
    expect(t).toContain('Ver compatibilidade completa');
    expect(html(INFP_5, [TENSAO_FI_5])).toContain('href="/leituras"');
  });

  it('marca dedução e contestada', () => {
    expect(text(INFP_5, [TENSAO_FI_5])).toContain('dedução');
    expect(text(INFP_5, [{ ...TENSAO_FI_5, contestada: 'Dados de teste discordam.' }])).toContain('contestada');
  });

  it('sem tensão: sem cartão de tensão, mas com o botão', () => {
    const s = { mbti: mbti('ENTJ', [['ENTJ', 0.6]]), eneagrama: ennea({ 8: 0.6, 3: 0.2 }) };
    const t = text(s, [TENSAO_FI_5]);
    expect(t).not.toContain('Leitura da comunidade · fora da escala A–E');
    expect(t).toContain('Ver compatibilidade completa');
  });

  it('afinidade fica atrás do botão', () => {
    const t = text(INFP_5, [TENSAO_FI_5, AFINIDADE_INFP_4]);
    expect(t).not.toContain(AFINIDADE_INFP_4.titulo);
  });

  it('com um sistema só, não renderiza nada', () => {
    expect(html({ mbti: INFP_5.mbti }, [TENSAO_FI_5])).toBe('');
  });

  it('com a escolha: linha à parte com as leituras da combinação trocada', () => {
    const t = renderToStaticMarkup(
      createElement(LeiturasCard, {
        summaries: INFP_5,
        list: [TENSAO_FI_5, AFINIDADE_INFP_4],
        choiceTops: { system: 'eneagrama', code: '4' },
      }),
    )
      .replace(/<[^>]+>/g, '')
      .replace(/\s+/g, ' ');
    expect(t).toContain('Com a sua escolha (Eneagrama 4), a comunidade diz…');
    expect(t).toContain(AFINIDADE_INFP_4.titulo);
  });

  it('com a escolha sem leitura curada', () => {
    const t = renderToStaticMarkup(
      createElement(LeiturasCard, { summaries: INFP_5, list: [TENSAO_FI_5], choiceTops: { system: 'mbti', code: 'ESTJ' } }),
    ).replace(/<[^>]+>/g, '');
    expect(t).toContain('Com a sua escolha (ESTJ), a comunidade diz…');
    expect(t).toContain('Nada curado para essa combinação ainda.');
  });

  it('sem escolha, sem a linha', () => {
    expect(text(INFP_5, [TENSAO_FI_5])).not.toContain('Com a sua escolha');
  });

  it('não mexe nos resultados', () => {
    const before = JSON.stringify(INFP_5);
    html(INFP_5, [TENSAO_FI_5, AFINIDADE_INFP_4]);
    expect(JSON.stringify(INFP_5)).toBe(before);
  });
});
