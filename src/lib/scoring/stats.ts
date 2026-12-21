// Funções estatísticas puras e determinísticas (sem dependências).

/** Função erro (Abramowitz & Stegun 7.1.26, erro máximo ~1,5e-7). */
export function erf(x: number): number {
  const sign = x < 0 ? -1 : 1;
  const ax = Math.abs(x);
  const t = 1 / (1 + 0.3275911 * ax);
  const y =
    1 -
    ((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - 0.284496736) * t + 0.254829592) *
      t *
      Math.exp(-ax * ax);
  return sign * y;
}

/** Função de distribuição acumulada da normal padrão. */
export function normCdf(z: number): number {
  if (!Number.isFinite(z)) return z > 0 ? 1 : 0;
  return 0.5 * (1 + erf(z / Math.SQRT2));
}

export function mean(xs: number[]): number {
  if (xs.length === 0) return 0;
  let s = 0;
  for (const x of xs) s += x;
  return s / xs.length;
}

/** Desvio-padrão amostral (n − 1). */
export function sd(xs: number[]): number {
  if (xs.length < 2) return 0;
  const m = mean(xs);
  let s = 0;
  for (const x of xs) s += (x - m) ** 2;
  return Math.sqrt(s / (xs.length - 1));
}

export function median(xs: number[]): number {
  if (xs.length === 0) return 0;
  const s = [...xs].sort((a, b) => a - b);
  const mid = Math.floor(s.length / 2);
  return s.length % 2 ? s[mid] : (s[mid - 1] + s[mid]) / 2;
}

export function clamp(x: number, lo: number, hi: number): number {
  return Math.min(hi, Math.max(lo, x));
}

export function round(x: number, digits = 3): number {
  const f = 10 ** digits;
  return Math.round(x * f) / f;
}

/** Hash FNV-1a de 32 bits — usado como semente para resultados reproduzíveis. */
export function hashString(s: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

/** Semente estável a partir das respostas (mesmas respostas ⇒ mesmo resultado). */
export function seedFromAnswers(tag: string, answers: Record<string, number>): number {
  const keys = Object.keys(answers).sort();
  return hashString(tag + '|' + keys.map((k) => `${k}=${answers[k]}`).join(','));
}

/** Gerador pseudoaleatório mulberry32 (rápido e reproduzível). */
export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Amostrador normal padrão (Box–Muller) a partir de um gerador uniforme. */
export function normalSampler(rng: () => number): () => number {
  let spare: number | null = null;
  return () => {
    if (spare !== null) {
      const s = spare;
      spare = null;
      return s;
    }
    let u = 0;
    while (u === 0) u = rng();
    const v = rng();
    const r = Math.sqrt(-2 * Math.log(u));
    spare = r * Math.sin(2 * Math.PI * v);
    return r * Math.cos(2 * Math.PI * v);
  };
}

/** Amostra Gamma(k, 1) — Marsaglia & Tsang (2000), com reforço para k < 1. */
export function gammaSample(k: number, rng: () => number, normal: () => number): number {
  if (k < 1) {
    let u = 0;
    while (u === 0) u = rng();
    return gammaSample(k + 1, rng, normal) * Math.pow(u, 1 / k);
  }
  const d = k - 1 / 3;
  const c = 1 / Math.sqrt(9 * d);
  for (;;) {
    let x: number;
    let v: number;
    do {
      x = normal();
      v = 1 + c * x;
    } while (v <= 0);
    v = v * v * v;
    const u = rng();
    if (u < 1 - 0.0331 * x ** 4) return d * v;
    if (Math.log(u) < 0.5 * x * x + d * (1 - v + Math.log(v))) return d * v;
  }
}

/** Amostra de uma Dirichlet com parâmetros `alphas`. */
export function dirichletSample(alphas: number[], rng: () => number, normal: () => number): number[] {
  const g = alphas.map((a) => gammaSample(a, rng, normal));
  const total = g.reduce((s, x) => s + x, 0) || 1;
  return g.map((x) => x / total);
}

/** Todas as permutações de um vetor (usado com 3 ou 4 elementos). */
export function permutations<T>(items: T[]): T[][] {
  if (items.length <= 1) return [items.slice()];
  const out: T[][] = [];
  items.forEach((item, i) => {
    const rest = items.slice(0, i).concat(items.slice(i + 1));
    for (const p of permutations(rest)) out.push([item, ...p]);
  });
  return out;
}

/** Converte contagens em probabilidades ordenadas (maior primeiro). */
export function tallyToRanking(tally: Map<string, number>, total: number): { code: string; p: number }[] {
  return [...tally.entries()]
    .map(([code, count]) => ({ code, p: count / total }))
    .sort((a, b) => b.p - a.p || a.code.localeCompare(b.code));
}

/** Embaralhamento determinístico (Fisher–Yates) a partir de uma semente. */
export function seededShuffle<T>(items: T[], seed: number): T[] {
  const rng = mulberry32(seed);
  const out = items.slice();
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}
