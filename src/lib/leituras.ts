// Leituras da comunidade: o que comunidades de tipologia dizem sobre combinações de tipos entre
// sistemas. Ficam fora da escala A–E e nunca entram no cálculo de nenhum resultado.
import { LEITURAS } from './data/leituras';
import { declaredOptions } from './declared';
import { positionsOf } from './scoring/ap';
import { functionStack, SOCIONICS_BY_MBTI } from './mbti';
import { mbtiEquivalent } from './socionics';
import type { ApAspect, ApSummary, EnneaSummary, Ranked, SharedModules } from './types';

/** `mbti` = o equivalente do tipo da Sociônica: as leituras foram escritas com as siglas do MBTI. */
export type LeituraSystem = 'mbti' | 'eneagrama' | 'ap';

export type LeituraMatch =
  | { system: 'mbti'; codes: readonly string[] }
  /** Função dominante, ex.: 'Fi'. */
  | { system: 'mbti'; dominant: string }
  | { system: 'eneagrama'; types: readonly number[] }
  | { system: 'ap'; codes: readonly string[] }
  /** Aspecto em certas posições (1–4), ex.: F na 1ª → { aspect: 'F', positions: [1] }. */
  | { system: 'ap'; aspect: ApAspect; positions: readonly number[] };

export interface LeituraFonte {
  label: string;
  url?: string;
}

export interface Leitura {
  id: string;
  kind: 'tensao' | 'afinidade';
  a: LeituraMatch;
  b: LeituraMatch;
  titulo: string;
  porque: string;
  /** Raciocínio nosso a partir da teoria, não algo dito por uma fonte. */
  deducao: boolean;
  /** Preenchido quando dados conferíveis discordam da leitura. */
  contestada?: string;
  fontes: LeituraFonte[];
}

export type Tops = Partial<Record<LeituraSystem, string>>;

export interface LeituraSummaries {
  mbti?: { ranking: Ranked[]; top: string };
  eneagrama?: EnneaSummary;
  ap?: ApSummary;
}

const MIN_NEIGHBOR_P = 0.05;
const MAX_NEIGHBORS = 2;

/** O que as leituras olham em cada resultado. A Sociônica entra pelo equivalente do MBTI. */
export function leituraSummaries(r: SharedModules): LeituraSummaries {
  return {
    ...(r.socionics ? { mbti: mbtiEquivalent(r.socionics.summary) } : {}),
    ...(r.eneagrama ? { eneagrama: r.eneagrama.summary } : {}),
    ...(r.ap ? { ap: r.ap.summary } : {}),
  };
}

export function topsOf(s: LeituraSummaries): Tops {
  const tops: Tops = {};
  if (s.mbti) tops.mbti = s.mbti.top;
  if (s.eneagrama) tops.eneagrama = String(s.eneagrama.top);
  if (s.ap) tops.ap = s.ap.top;
  return tops;
}

export function matchesCode(m: LeituraMatch, code: string): boolean {
  if ('codes' in m) return m.codes.includes(code);
  if ('dominant' in m) return functionStack(code)[0] === m.dominant;
  if ('types' in m) return m.types.includes(Number(code));
  return m.positions.includes(positionsOf(code)[m.aspect]);
}

function sideMatches(m: LeituraMatch, tops: Tops): boolean {
  const code = tops[m.system];
  return code !== undefined && matchesCode(m, code);
}

export function leiturasFor(tops: Tops, list: readonly Leitura[] = LEITURAS): Leitura[] {
  const hits = list.filter((l) => sideMatches(l.a, tops) && sideMatches(l.b, tops));
  return [...hits.filter((l) => l.kind === 'tensao'), ...hits.filter((l) => l.kind === 'afinidade')];
}

function rankingOf(system: LeituraSystem, s: LeituraSummaries): { ranking: Ranked[]; top: string } | null {
  if (system === 'eneagrama') {
    if (!s.eneagrama) return null;
    return {
      ranking: s.eneagrama.types.map((t) => ({ code: String(t.type), p: t.p })),
      top: String(s.eneagrama.top),
    };
  }
  const r = s[system];
  return r ? { ranking: r.ranking, top: r.top } : null;
}

export function neighborsOf(system: LeituraSystem, s: LeituraSummaries): Ranked[] {
  const r = rankingOf(system, s);
  if (!r) return [];
  return r.ranking
    .filter((x) => x.code !== r.top && x.p >= MIN_NEIGHBOR_P)
    .sort((x, y) => y.p - x.p || x.code.localeCompare(y.code))
    .slice(0, MAX_NEIGHBORS);
}

export function systemLabel(system: LeituraSystem, code: string): string {
  if (system === 'eneagrama') return `Eneagrama ${code}`;
  if (system === 'ap') return `Psicosofia ${code}`;
  return code;
}

const FUNCTIONS = ['Ne', 'Ni', 'Se', 'Si', 'Te', 'Ti', 'Fe', 'Fi'];
// Palavras absolutas. "nem sempre" é ressalva e passa; "não pode" barra, "não podemos" não.
// O texto é normalizado (NFC) antes, para acentos colados de outros editores.
const ABSOLUTE = /(?<![\p{L}])(nunca|jamais|imposs[ií]ve(l|is)|não pode)(?![\p{L}])|(?<!nem )(?<![\p{L}])sempre(?![\p{L}])/iu;

function matchErrors(m: LeituraMatch): string[] {
  const errs: string[] = [];
  if ('codes' in m) {
    const valid = m.system === 'mbti' ? Object.keys(SOCIONICS_BY_MBTI) : declaredOptions(m.system);
    for (const c of m.codes) if (!valid.includes(c)) errs.push(`código inválido: ${c}`);
    if (!m.codes.length) errs.push('lista de códigos vazia');
  } else if ('dominant' in m) {
    if (!FUNCTIONS.includes(m.dominant)) errs.push(`função inválida: ${m.dominant}`);
  } else if ('types' in m) {
    for (const t of m.types) if (!Number.isInteger(t) || t < 1 || t > 9) errs.push(`tipo inválido: ${t}`);
    if (!m.types.length) errs.push('lista de tipos vazia');
  } else {
    for (const p of m.positions) if (!Number.isInteger(p) || p < 1 || p > 4) errs.push(`posição inválida: ${p}`);
    if (!m.positions.length) errs.push('lista de posições vazia');
  }
  return errs;
}

/** Problemas de conteúdo de uma leitura (lista vazia = válida). */
export function leituraErrors(l: Leitura): string[] {
  const errs = [...matchErrors(l.a), ...matchErrors(l.b)];
  if (l.a.system === l.b.system) errs.push('os dois lados são do mesmo sistema');
  if (!l.titulo.trim()) errs.push('título vazio');
  if (!l.porque.trim()) errs.push('porquê vazio');
  for (const text of [l.titulo, l.porque, l.contestada ?? '']) {
    if (ABSOLUTE.test(text.normalize('NFC'))) errs.push(`linguagem absoluta: ${text}`);
  }
  if (!l.deducao && l.fontes.length === 0) errs.push('sem fonte e sem marca de dedução');
  for (const f of l.fontes) {
    if (!f.label.trim()) errs.push('fonte sem nome');
    if (f.url === undefined) continue;
    if (!f.url.startsWith('https://')) errs.push(`link sem https: ${f.url}`);
    if (/discord\.(gg|com)/i.test(f.url)) errs.push(`link de Discord: ${f.url}`);
    if (/\.pdf([?#]|$)/i.test(f.url)) errs.push(`link de PDF: ${f.url}`);
  }
  return errs;
}

const PAIRS: { pair: string; systems: [LeituraSystem, LeituraSystem] }[] = [
  { pair: 'MBTI × Eneagrama', systems: ['mbti', 'eneagrama'] },
  { pair: 'MBTI × Psicosofia', systems: ['mbti', 'ap'] },
  { pair: 'Eneagrama × Psicosofia', systems: ['eneagrama', 'ap'] },
];

/** Agrupa as leituras por par de sistemas, na ordem fixa acima, sem grupos vazios. */
export function groupByPair(list: readonly Leitura[]): { pair: string; items: Leitura[] }[] {
  return PAIRS.map(({ pair, systems }) => ({
    pair,
    items: list.filter((l) => systems.includes(l.a.system) && systems.includes(l.b.system)),
  })).filter((g) => g.items.length > 0);
}
