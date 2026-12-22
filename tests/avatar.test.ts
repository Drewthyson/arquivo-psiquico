import { describe, expect, it } from 'vitest';
import {
  type Avatar,
  avatarText,
  BASE_COLORS,
  type ColorKey,
  DEFAULT_AVATAR,
  layerIds,
  OPTION_LABELS,
  type OptionKey,
  OPTIONS,
  paletteFor,
  randomAvatar,
  sanitizeAvatar,
  visibleColors,
  withColor,
  withOption,
} from '../src/lib/avatar';
import { avatarSvg } from '../src/lib/avatar-svg';
import parts from '../src/lib/data/avatar-parts.json';

const KEYS = Object.keys(OPTIONS) as OptionKey[];
const BLACK = '#352328';

/** Sorteio previsível para os testes. */
function seeded(seed: number) {
  let s = seed;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}
function set(o: Partial<Avatar>): Avatar {
  return { ...DEFAULT_AVATAR, ...o } as Avatar;
}

describe('peças do gato', () => {
  it('toda combinação usa só peças que existem, e nenhuma peça sobra', () => {
    const seen = new Set<string>();
    let n = 0;
    const walk = (i: number, a: Avatar) => {
      if (i === KEYS.length) {
        n++;
        for (const id of layerIds(a)) seen.add(id);
        return;
      }
      for (const v of OPTIONS[KEYS[i]]) walk(i + 1, { ...a, [KEYS[i]]: v } as Avatar);
    };
    walk(0, DEFAULT_AVATAR);
    expect(n).toBe(40_000);
    expect([...seen].sort()).toEqual(Object.keys(parts).sort());
  });

  it('todas as opções têm nome para mostrar', () => {
    for (const k of KEYS) for (const v of OPTIONS[k]) expect(OPTION_LABELS[k][v], `${k}/${v}`).toBeTruthy();
  });

  it('as peças só têm desenho: nada de script, link ou imagem de fora', () => {
    for (const [id, svg] of Object.entries(parts)) {
      const tags = new Set([...svg.matchAll(/<(\w+)/g)].map((m) => m[1]));
      for (const t of tags) expect(['g', 'path', 'ellipse', 'defs', 'clipPath', 'pattern'], id).toContain(t);
      expect(svg, id).not.toMatch(/\son\w+=|href/i);
    }
  });

  it('os ids internos não se repetem e toda referência existe', () => {
    for (let i = 1; i <= 60; i++) {
      const svg = avatarSvg(randomAvatar(seeded(i * 7919)), 600);
      const ids = [...svg.matchAll(/ id="([^"]+)"/g)].map((m) => m[1]);
      expect(new Set(ids).size).toBe(ids.length);
      for (const m of svg.matchAll(/url\(#([^)]+)\)/g)) expect(ids).toContain(m[1]);
    }
  });

  it('no aceno o curativo vai para a bochecha livre', () => {
    const start = (a: Avatar) => avatarSvg(a, 600).split('<g data-part="extra/curativo">')[1].slice(0, 80);
    expect(start(set({ pose: 'aceno', extra: 'curativo' }))).toContain('translate(600 0) scale(-1 1)');
    expect(start(set({ pose: 'soquinho', extra: 'curativo' }))).not.toContain('scale(-1 1)');
  });
});

describe('cores', () => {
  const count = (svg: string, hex: string) => svg.split(hex).length - 1;

  it('trocar o pelo não mexe no contorno nem nas outras cores', () => {
    const before = avatarSvg(DEFAULT_AVATAR, 600);
    const after = avatarSvg(withColor(DEFAULT_AVATAR, 'pelo', '#123456'), 600);
    expect(count(before, BASE_COLORS.pelo)).toBeGreaterThan(5);
    expect(count(after, '#123456')).toBe(count(before, BASE_COLORS.pelo));
    expect(after.replaceAll('#123456', BASE_COLORS.pelo)).toBe(before);
  });

  it('trocar duas cores entre si não mistura os canais', () => {
    const a = withColor(withColor(DEFAULT_AVATAR, 'pelo', BASE_COLORS.desenho), 'desenho', BASE_COLORS.pelo);
    const base = avatarSvg(DEFAULT_AVATAR, 600);
    const svg = avatarSvg(a, 600);
    expect(count(svg, BASE_COLORS.pelo)).toBe(count(base, BASE_COLORS.desenho));
    expect(count(svg, BASE_COLORS.desenho)).toBe(count(base, BASE_COLORS.pelo));
  });

  it('só mostra as cores das peças em uso', () => {
    expect(visibleColors(set({ pelagem: 'lisa', pescoco: 'nenhum', extra: 'redondos' }))).toEqual([
      'pelo',
      'claro',
      'irisE',
      'irisD',
    ]);
    expect(visibleColors(set({ pelagem: 'malhado' }))).toContain('mancha');
    expect(visibleColors(set({ pelagem: 'listras' }))).not.toContain('mancha');
    expect(visibleColors(set({ olhos: 'piscando' }))).not.toContain('irisD');
    expect(visibleColors(set({ pescoco: 'guizo' }))).toEqual(expect.arrayContaining(['tecido', 'metal']));
    expect(visibleColors(set({ pescoco: 'lenco', extra: 'nenhum' }))).not.toContain('metal');
    expect(visibleColors(set({ pescoco: 'nenhum', extra: 'presilha' }))).toContain('metal');
  });

  it('cor inválida é ignorada', () => {
    expect(withColor(DEFAULT_AVATAR, 'pelo', 'red')).toEqual(DEFAULT_AVATAR);
    expect(withColor(DEFAULT_AVATAR, 'pelo', '"/><script>')).toEqual(DEFAULT_AVATAR);
  });
});

describe('máscara escura', () => {
  it('o preto não aparece na paleta da máscara, mas aparece na das listras', () => {
    const values = (a: Avatar) => paletteFor(a, 'desenho').map((c) => c.value);
    expect(values(set({ pelagem: 'listras' }))).toContain(BLACK);
    expect(values(set({ pelagem: 'mascara' }))).not.toContain(BLACK);
  });

  it('trocar para máscara tira o preto da paleta, mas respeita uma cor escolhida à mão', () => {
    const a = withColor(DEFAULT_AVATAR, 'desenho', BLACK);
    expect(withOption(a, 'pelagem', 'mascara').cores.desenho).not.toBe(BLACK);
    const custom = withColor(DEFAULT_AVATAR, 'desenho', '#101010');
    expect(withOption(custom, 'pelagem', 'mascara').cores.desenho).toBe('#101010');
  });
});

describe('gato salvo', () => {
  it('vai e volta sem mudar', () => {
    const a = randomAvatar(seeded(42));
    expect(sanitizeAvatar(JSON.parse(JSON.stringify(a)))).toEqual(a);
  });

  it('o que não é um gato vira nulo', () => {
    for (const x of [null, undefined, 3, 'gato', [], true]) expect(sanitizeAvatar(x)).toBeNull();
  });

  it('campo estragado volta ao padrão sem perder os outros', () => {
    const a = sanitizeAvatar({
      pose: 'aceno',
      orelhas: '__proto__',
      olhos: 7,
      cores: { pelo: '#86c4d4', desenho: 'url(x)', intruso: '#000000' },
      intruso: 1,
    })!;
    expect(a.pose).toBe('aceno');
    expect(a.orelhas).toBe(DEFAULT_AVATAR.orelhas);
    expect(a.olhos).toBe(DEFAULT_AVATAR.olhos);
    expect(a.cores.pelo).toBe('#86C4D4');
    expect(a.cores.desenho).toBe(DEFAULT_AVATAR.cores.desenho);
    expect(Object.keys(a).sort()).toEqual(Object.keys(DEFAULT_AVATAR).sort());
    expect(Object.keys(a.cores).sort()).toEqual(Object.keys(BASE_COLORS).sort());
    expect(sanitizeAvatar({ cores: null })).toEqual(DEFAULT_AVATAR);
  });
});

describe('sortear', () => {
  it('sempre dá um gato válido, com o desenho visível', () => {
    for (let i = 1; i <= 300; i++) {
      const a = randomAvatar(seeded(i * 104729));
      expect(sanitizeAvatar(a)).toEqual(a);
      if (a.pelagem !== 'lisa') expect(a.cores.desenho).not.toBe(a.cores.pelo);
      if (a.pelagem === 'malhado') expect(a.cores.mancha).not.toBe(a.cores.pelo);
      if (a.pelagem === 'mascara') expect(a.cores.desenho).not.toBe(BLACK);
      for (const k of Object.keys(BASE_COLORS) as ColorKey[]) expect(a.cores[k]).toMatch(/^#[0-9A-F]{6}$/);
    }
  });
});

it('descreve o gato para quem não vê a imagem', () => {
  const text = avatarText(set({ pose: 'aceno', pelagem: 'bolinhas', pescoco: 'gravata', extra: 'nenhum' }));
  expect(text).toContain('aceno');
  expect(text).toContain('bolinhas');
  expect(text).toContain('gravata');
  expect(text).not.toContain('nenhum');
});
