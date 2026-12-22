import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { AvatarEditor, type EditorTab } from '../src/components/AvatarEditor';
import { type Avatar, colorLabel, DEFAULT_AVATAR, withColor } from '../src/lib/avatar';

function html(a: Partial<Avatar>, initialTab: EditorTab): string {
  const avatar = { ...DEFAULT_AVATAR, ...a } as Avatar;
  const nothing = () => {};
  return renderToStaticMarkup(
    createElement(AvatarEditor, { avatar, initialTab, onChange: nothing, onReset: nothing, onDone: nothing }),
  );
}
const legends = (h: string) => [...h.matchAll(/<legend[^>]*>([^<]*)<\/legend>/g)].map((m) => m[1]);

describe('AvatarEditor', () => {
  it('três abas, com só uma selecionada e ligada ao painel', () => {
    const h = html({}, 'pelo');
    expect(h.match(/role="tab"/g)).toHaveLength(3);
    expect(h.match(/aria-selected="true"/g)).toHaveLength(1);
    const panel = h.match(/role="tabpanel" id="([^"]+)"/)![1];
    expect(h).toContain(`aria-controls="${panel}"`);
  });

  it('pelo: mostra só as cores da pelagem em uso', () => {
    expect(legends(html({ pelagem: 'lisa' }, 'pelo'))).toEqual(['Pelagem', 'Cor do pelo', 'Partes claras']);
    expect(legends(html({ pelagem: 'bolinhas' }, 'pelo'))).toContain('Cor das bolinhas');
    expect(legends(html({ pelagem: 'malhado' }, 'pelo'))).toEqual([
      'Pelagem',
      'Cor do pelo',
      'Cor da primeira mancha',
      'Cor da segunda mancha',
      'Partes claras',
    ]);
  });

  it('rosto: o segundo olho só aparece com cores diferentes', () => {
    expect(legends(html({}, 'rosto'))).toEqual(['Orelhas', 'Olhos', 'Cor dos olhos', 'Boca']);
    const two = withColor(DEFAULT_AVATAR, 'irisD', '#33BD70');
    expect(legends(html(two, 'rosto'))).toEqual(['Orelhas', 'Olhos', 'Olho da esquerda', 'Olho da direita', 'Boca']);
    const wink = html({ ...two, olhos: 'piscando' }, 'rosto');
    expect(legends(wink)).toEqual(['Orelhas', 'Olhos', 'Cor do olho', 'Boca']);
    expect(wink).not.toContain('Olhos de cores diferentes');
  });

  it('acessórios: cor só para o que tem cor', () => {
    expect(legends(html({ pescoco: 'nenhum', extra: 'redondos' }, 'pose'))).toEqual(['Pose', 'Pescoço', 'Rosto']);
    expect(legends(html({ pescoco: 'guizo' }, 'pose'))).toEqual([
      'Pose',
      'Pescoço',
      'Cor da coleira',
      'Cor do guizo',
      'Rosto',
    ]);
    expect(legends(html({ pescoco: 'nenhum', extra: 'presilha' }, 'pose'))).toEqual([
      'Pose',
      'Pescoço',
      'Rosto',
      'Cor da presilha',
    ]);
  });

  it('toda escolha é um rádio com nome, e a atual vem marcada', () => {
    const h = html({}, 'pelo');
    expect(h).toMatch(/<input type="radio"[^>]*checked=""[^>]*value="listras"/);
    expect(h).toContain('Listras');
    expect(h).toContain('Laranja');
    expect(h.match(/type="color"/g)).toHaveLength(3);
  });
});

it('guizo e presilha dividem a mesma cor, e o nome diz isso', () => {
  expect(colorLabel({ ...DEFAULT_AVATAR, pescoco: 'guizo', extra: 'presilha' }, 'metal')).toBe(
    'Cor do guizo e da presilha',
  );
});
