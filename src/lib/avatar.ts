/**
 * Gato personalizado do certificado: opções, cores e regras (sem os desenhos, que ficam em avatar-svg.ts).
 * As peças vêm do kit do Gato Soquete: todas no mesmo quadro de 600 × 600, com cada cor em um canal.
 */

export const OPTIONS = {
  pose: ['soquinho', 'aceno', 'cruzados', 'apoiado'],
  orelhas: ['pontudas', 'redondas', 'lince', 'dobradas'],
  olhos: ['determinados', 'curiosos', 'serenos', 'felinos', 'piscando'],
  boca: ['sorriso', 'discreto', 'dentes', 'linguinha'],
  pelagem: ['lisa', 'listras', 'bolinhas', 'malhado', 'mascara'],
  pescoco: ['nenhum', 'lenco', 'gravata', 'guizo', 'estrela'],
  extra: ['nenhum', 'redondos', 'quadrados', 'curativo', 'presilha'],
} as const;

export type OptionKey = keyof typeof OPTIONS;

export const OPTION_LABELS: Record<OptionKey, Record<string, string>> = {
  pose: { soquinho: 'Soquinho', aceno: 'Aceno', cruzados: 'Braços cruzados', apoiado: 'Patinhas' },
  orelhas: { pontudas: 'Pontudas', redondas: 'Redondas', lince: 'Lince', dobradas: 'Dobradas' },
  olhos: {
    determinados: 'Determinados',
    curiosos: 'Curiosos',
    serenos: 'Serenos',
    felinos: 'Felinos',
    piscando: 'Piscando',
  },
  boca: { sorriso: 'Sorriso', discreto: 'Discreta', dentes: 'Dentes', linguinha: 'Linguinha' },
  pelagem: { lisa: 'Lisa', listras: 'Listras', bolinhas: 'Bolinhas', malhado: 'Malhado', mascara: 'Máscara' },
  pescoco: { nenhum: 'Nenhum', lenco: 'Lenço', gravata: 'Gravata', guizo: 'Guizo', estrela: 'Estrela' },
  extra: {
    nenhum: 'Nenhum',
    redondos: 'Óculos redondos',
    quadrados: 'Óculos quadrados',
    curativo: 'Curativo',
    presilha: 'Presilha',
  },
};

/** Cores com que as peças foram desenhadas. Cada uma marca um canal que pode ser trocado. */
export const BASE_COLORS = {
  pelo: '#FF792D',
  desenho: '#352328',
  mancha: '#E6542A',
  claro: '#FFF1D9',
  irisE: '#F6A925',
  irisD: '#F5AB26',
  tecido: '#302637',
  metal: '#FBC837',
  almofada: '#FA8C85',
} as const;

export type ColorKey = keyof typeof BASE_COLORS;
export type Avatar = { [K in OptionKey]: (typeof OPTIONS)[K][number] } & { cores: Record<ColorKey, string> };

/** O "Soquete" do kit, parecido com a ilustração original. */
export const DEFAULT_AVATAR: Avatar = {
  pose: 'soquinho',
  orelhas: 'pontudas',
  olhos: 'determinados',
  boca: 'sorriso',
  pelagem: 'listras',
  pescoco: 'lenco',
  extra: 'nenhum',
  cores: { ...BASE_COLORS, irisD: BASE_COLORS.irisE },
};

export interface Swatch {
  name: string;
  value: string;
}

const IRIS: Swatch[] = [
  { name: 'Âmbar', value: '#F6A925' },
  { name: 'Verde', value: '#33BD70' },
  { name: 'Turquesa', value: '#44C8CA' },
  { name: 'Azul', value: '#40AEEE' },
  { name: 'Violeta', value: '#6C72E9' },
  { name: 'Castanho', value: '#A8623A' },
];

const PALETTES: Partial<Record<ColorKey, Swatch[]>> = {
  pelo: [
    { name: 'Laranja', value: '#FF792D' },
    { name: 'Creme', value: '#FFDBA4' },
    { name: 'Branco', value: '#FFF6E8' },
    { name: 'Marrom', value: '#925846' },
    { name: 'Cinza', value: '#D3CCCA' },
    { name: 'Grafite', value: '#666783' },
    { name: 'Azul', value: '#86C4D4' },
    { name: 'Lilás', value: '#DDBCF5' },
  ],
  desenho: [
    { name: 'Preto', value: '#352328' },
    { name: 'Chocolate', value: '#734234' },
    { name: 'Ferrugem', value: '#E6542A' },
    { name: 'Cinza', value: '#877D8A' },
    { name: 'Petróleo', value: '#2D586D' },
    { name: 'Roxo', value: '#966BC6' },
    { name: 'Branco', value: '#FFF6E8' },
  ],
  mancha: [
    { name: 'Laranja', value: '#FF883C' },
    { name: 'Ferrugem', value: '#E6542A' },
    { name: 'Creme', value: '#FFDBA4' },
    { name: 'Cinza', value: '#D3CCCA' },
    { name: 'Lilás', value: '#C2AEFA' },
    { name: 'Menta', value: '#95D9BC' },
  ],
  claro: [
    { name: 'Creme', value: '#FFF1D9' },
    { name: 'Branco', value: '#FFFFFF' },
    { name: 'Rosado', value: '#FFDCD0' },
    { name: 'Lilás claro', value: '#E2DFF8' },
    { name: 'Cinza', value: '#C9C2C6' },
  ],
  irisE: IRIS,
  irisD: IRIS,
  tecido: [
    { name: 'Preto', value: '#302637' },
    { name: 'Vermelho', value: '#F23D36' },
    { name: 'Verde', value: '#008A83' },
    { name: 'Roxo', value: '#7D4CAB' },
    { name: 'Laranja', value: '#FF792D' },
    { name: 'Amarelo', value: '#FFD467' },
  ],
  metal: [
    { name: 'Dourado', value: '#FBC837' },
    { name: 'Prateado', value: '#CFD3DA' },
    { name: 'Rosé', value: '#F2A98F' },
  ],
};

/** Quase preto: na máscara, esconde o traço do olho piscando. */
const BLACK_MARK = '#352328';
const MASK_FALLBACK = '#734234';

export function paletteFor(a: Avatar, key: ColorKey): Swatch[] {
  const list = PALETTES[key] ?? [];
  return key === 'desenho' && a.pelagem === 'mascara' ? list.filter((c) => c.value !== BLACK_MARK) : list;
}

/** Cores que mudam alguma coisa no gato atual, na ordem do editor. */
export function visibleColors(a: Avatar): ColorKey[] {
  const out: ColorKey[] = ['pelo'];
  if (a.pelagem !== 'lisa') out.push('desenho');
  if (a.pelagem === 'malhado') out.push('mancha');
  out.push('claro', 'irisE');
  if (a.olhos !== 'piscando') out.push('irisD'); // na piscadinha só o olho da esquerda fica aberto
  if (a.pescoco !== 'nenhum') out.push('tecido');
  if (a.pescoco === 'guizo' || a.pescoco === 'estrela' || a.extra === 'presilha') out.push('metal');
  return out;
}

const isOption = (key: OptionKey, v: unknown): boolean => (OPTIONS[key] as readonly unknown[]).includes(v);
const isColor = (v: unknown): v is string => typeof v === 'string' && /^#[\da-f]{6}$/i.test(v);

export function withOption(a: Avatar, key: OptionKey, value: string): Avatar {
  if (!isOption(key, value)) return a;
  const next = { ...a, [key]: value } as Avatar;
  if (next.pelagem === 'mascara' && next.cores.desenho === BLACK_MARK) {
    next.cores = { ...next.cores, desenho: MASK_FALLBACK };
  }
  return next;
}

export function withColor(a: Avatar, key: ColorKey, color: string): Avatar {
  return isColor(color) ? { ...a, cores: { ...a.cores, [key]: color.toUpperCase() } } : a;
}

/** Lê um gato salvo. Campo desconhecido ou estragado volta ao padrão sem perder o resto. */
export function sanitizeAvatar(raw: unknown): Avatar | null {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  const r = raw as Record<string, unknown>;
  const out = { ...DEFAULT_AVATAR, cores: { ...DEFAULT_AVATAR.cores } } as Avatar;
  for (const key of Object.keys(OPTIONS) as OptionKey[]) {
    if (isOption(key, r[key])) Object.assign(out, { [key]: r[key] });
  }
  const colors = r.cores && typeof r.cores === 'object' ? (r.cores as Record<string, unknown>) : {};
  for (const key of Object.keys(BASE_COLORS) as ColorKey[]) {
    const v = colors[key];
    if (isColor(v)) out.cores[key] = v.toUpperCase();
  }
  return out;
}

export function randomAvatar(random: () => number = Math.random): Avatar {
  const pick = <T>(list: readonly T[]): T => list[Math.min(list.length - 1, Math.floor(random() * list.length))];
  const a = { ...DEFAULT_AVATAR, cores: { ...DEFAULT_AVATAR.cores } } as Avatar;
  for (const key of Object.keys(OPTIONS) as OptionKey[]) Object.assign(a, { [key]: pick<string>(OPTIONS[key]) });
  const c = a.cores;
  const color = (key: ColorKey, avoid: string[] = []) => {
    c[key] = pick(paletteFor(a, key).filter((x) => !avoid.includes(x.value))).value;
  };
  color('pelo');
  color('desenho', [c.pelo]);
  color('mancha', [c.pelo, c.desenho]);
  color('claro');
  color('irisE');
  c.irisD = c.irisE;
  if (random() < 0.2) color('irisD', [c.irisE]);
  color('tecido', [c.pelo]);
  color('metal');
  return a;
}

/** Peças do gato, do fundo para a frente. */
export function layerIds(a: Avatar): string[] {
  const marked = a.pelagem !== 'lisa';
  const crossed = a.pose === 'cruzados';
  const out = [`corpo/${a.pose}`];
  if (marked) out.push(`pelagem/corpo/${a.pose}/${a.pelagem}`);
  out.push(`peito/${a.pose}`);
  if (a.pescoco !== 'nenhum') {
    // Os braços cruzados cobrem o pingente; o kit tem versões mais altas para essa pose.
    const raised = crossed && (a.pescoco === 'guizo' || a.pescoco === 'estrela');
    out.push(`pescoco/${a.pescoco}${raised ? '-cruzados' : ''}`);
  }
  out.push(`orelhas/${a.orelhas}`);
  if (a.pelagem === 'bolinhas' || a.pelagem === 'malhado') out.push(`pelagem/orelhas/${a.orelhas}/${a.pelagem}`);
  out.push('rosto/base');
  if (marked) out.push(`pelagem/rosto/${a.pelagem}`);
  out.push('rosto/detalhes', `olhos/${a.olhos}`, `boca/${a.boca}`);
  if (a.extra !== 'nenhum') out.push(`extra/${a.extra}`);
  out.push(`patas/${a.pose}`);
  if (marked) out.push(`pelagem/patas/${a.pose}/${a.pelagem}`);
  if (crossed) {
    out.push('braco/cruzados');
    if (marked) out.push(`pelagem/braco/cruzados/${a.pelagem}`);
  }
  out.push(`final/${a.pose}`);
  return out;
}

/** Descrição curta do gato para leitores de tela. */
export function avatarText(a: Avatar): string {
  const name = (key: OptionKey) => OPTION_LABELS[key][a[key]].toLowerCase();
  const text = [
    `pose ${name('pose')}`,
    `pelagem ${name('pelagem')}`,
    `orelhas ${name('orelhas')}`,
    `olhos ${name('olhos')}`,
  ];
  if (a.pescoco !== 'nenhum') text.push(name('pescoco'));
  if (a.extra !== 'nenhum') text.push(name('extra'));
  return `Gato personalizado: ${text.join(', ')}`;
}

/** Nome do seletor de cor, de acordo com o que ela pinta no gato atual. */
export function colorLabel(a: Avatar, key: ColorKey): string {
  switch (key) {
    case 'pelo':
      return 'Cor do pelo';
    case 'desenho':
      return {
        lisa: '',
        listras: 'Cor das listras',
        bolinhas: 'Cor das bolinhas',
        malhado: 'Cor da primeira mancha',
        mascara: 'Cor da máscara',
      }[a.pelagem];
    case 'mancha':
      return 'Cor da segunda mancha';
    case 'claro':
      return 'Partes claras';
    case 'irisE':
      if (a.olhos === 'piscando') return 'Cor do olho';
      return a.cores.irisE === a.cores.irisD ? 'Cor dos olhos' : 'Olho da esquerda';
    case 'irisD':
      return 'Olho da direita';
    case 'tecido':
      return {
        nenhum: '',
        lenco: 'Cor do lenço',
        gravata: 'Cor da gravata',
        guizo: 'Cor da coleira',
        estrela: 'Cor da coleira',
      }[a.pescoco];
    case 'metal': {
      const parts: string[] = [];
      if (a.pescoco === 'guizo') parts.push('do guizo');
      if (a.pescoco === 'estrela') parts.push('da estrela');
      if (a.extra === 'presilha') parts.push('da presilha');
      return `Cor ${parts.join(' e ')}`;
    }
    case 'almofada':
      return 'Cor das almofadinhas';
  }
}
