export const SITE = {
  /** Marca que assina o site. */
  brand: 'Gato Soquete',
  /** Nome do produto. */
  name: 'Arquivo Psíquico',
  edition: 'Ed. #02',
  tagline: 'Tipologia com margem de erro',
  description:
    'Almanaque independente de tipologia: Big Five, MBTI, Eneagrama, Socionics, Psicosofia e Signos — com selo de evidência de A a E em cada ficha, fontes conferidas e a probabilidade real de cada resultado.',
  version: '2.0.0',
  /** Endereço do repositório público no GitHub (preenchido após a publicação). */
  repo: 'https://github.com/Drewthyson/arquivo-psiquico' as string,
};

/** URL pública do site (Vercel define VERCEL_PROJECT_PRODUCTION_URL automaticamente). */
export function siteUrl(): string {
  const explicit = process.env.NEXT_PUBLIC_SITE_URL;
  const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  const url = explicit || (vercel ? `https://${vercel}` : 'http://localhost:3000');
  return url.replace(/\/+$/, '');
}

export function pct(p: number, digits = 0): string {
  const v = Math.round(p * 100 * 10 ** digits) / 10 ** digits;
  // Probabilidade estimada nunca é "zero" de verdade (só muito pequena).
  if (v === 0) return '<1%';
  if (p < 1 && v >= 100) return '>99%';
  return `${v.toLocaleString('pt-BR')}%`;
}
