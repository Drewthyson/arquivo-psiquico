// Leituras da comunidade: o que comunidades de tipologia dizem sobre combinações de tipos entre
// sistemas. Ficam fora da escala A–E e nunca entram no cálculo de nenhum resultado.
import { LEITURAS } from './data/leituras';
import { positionsOf } from './scoring/ap';
import { functionStack } from './scoring/mbti';
import type { ApAspect, ApSummary, EnneaSummary, MbtiSummary, Ranked } from './types';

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
  mbti?: MbtiSummary;
  eneagrama?: EnneaSummary;
  ap?: ApSummary;
}

const MIN_NEIGHBOR_P = 0.05;
const MAX_NEIGHBORS = 2;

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
