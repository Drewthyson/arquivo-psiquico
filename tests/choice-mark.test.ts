import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { ChoiceMark } from '../src/components/results/ChoiceMark';
import { chanceText } from '../src/lib/declared';
import { AP_VLEF, ENNEA_SP8, SOCIO_LSI } from './contest-fixtures';

type Props = Parameters<typeof ChoiceMark>[0];
function html(p: Props): string {
  return renderToStaticMarkup(createElement(ChoiceMark, p));
}
function text(p: Props): string {
  return html(p).replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
}

const withChoice = { part: 'tipo' as const, code: 'LII', reason: 'Me vejo mais assim' };

describe('ChoiceMark', () => {
  it('self: oficial riscado, escolha, motivo e aviso', () => {
    const p: Props = { result: SOCIO_LSI, revised: 2, choice: withChoice, audience: 'self' };
    expect(html(p)).toMatch(/<s class="rasura">LSI<\/s>/);
    const t = text(p);
    expect(t).toContain('LII · escolha sua');
    expect(t).toContain('Oficial pelas respostas: LSI');
    expect(t).toContain(chanceText(SOCIO_LSI.summary.topP));
    expect(t).toContain('2 respostas revisadas');
    expect(t).toContain('&quot;Me vejo mais assim&quot; (só você vê)');
  });

  it('a escolha usa classe própria, não o <strong> de rótulo dos avisos', () => {
    const h = html({ result: SOCIO_LSI, revised: 0, choice: withChoice, audience: 'self' });
    expect(h).toContain('<b class="choice-pick">LII</b>');
    expect(h).not.toContain('<strong>');
  });

  it('public: sem motivo e com "escolha da pessoa"', () => {
    const t = text({ result: SOCIO_LSI, revised: 0, choice: withChoice, audience: 'public' });
    expect(t).toContain('escolha da pessoa');
    expect(t).not.toContain('escolha sua');
    expect(t).not.toContain('Me vejo mais assim');
    expect(t).not.toContain('só você vê');
  });

  it('Eneagrama e AP usam rótulos declarados', () => {
    const e = text({ result: ENNEA_SP8, revised: 0, choice: { part: 'tipo', code: 'sp7' }, audience: 'self' });
    expect(e).toContain('Tipo 8 · sp');
    expect(e).toContain('Tipo 7 · sp · escolha sua');
    const a = text({ result: AP_VLEF, revised: 1, choice: { part: 'ordem', code: 'VLFE' }, audience: 'public' });
    expect(a).toContain('VLEF');
    expect(a).toContain('VLFE · escolha da pessoa');
    expect(a).toContain('1 resposta revisada');
  });

  it('só revisadas, sem escolha', () => {
    expect(text({ result: SOCIO_LSI, revised: 1, choice: null, audience: 'self' })).toBe('1 resposta revisada');
    expect(html({ result: SOCIO_LSI, revised: 1, choice: null, audience: 'self' })).not.toContain('<s ');
  });

  it('nada para mostrar: vazio', () => {
    expect(html({ result: SOCIO_LSI, revised: 0, choice: null, audience: 'self' })).toBe('');
  });

  it('actions só no self; motivo é escapado', () => {
    const actions = createElement('button', null, 'Voltar ao oficial');
    const c = { ...withChoice, reason: '<script>x</script>' };
    const s = html({ result: SOCIO_LSI, revised: 0, choice: c, audience: 'self', actions });
    expect(s).not.toContain('<script>');
    expect(s).toContain('&lt;script&gt;');
    expect(s).toContain('Voltar ao oficial');
    expect(html({ result: SOCIO_LSI, revised: 0, choice: c, audience: 'public', actions })).not.toContain('Voltar ao oficial');
  });
});
