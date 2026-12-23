import type { MetadataRoute } from 'next';
import { ACERVO_FICHAS } from '@/lib/data/fichas';
import { MODULE_IDS } from '@/lib/modules';
import { siteUrl } from '@/lib/site';

export default function sitemap(): MetadataRoute.Sitemap {
  const base = siteUrl();
  const now = new Date();
  const pages = ['', '/teste', '/acervo', '/metodologia', '/fontes', '/leituras', '/glossario', '/privacidade', '/signo', ...MODULE_IDS.map((m) => `/teste/${m}`)];
  return [
    ...pages.map((p) => ({ url: `${base}${p}`, lastModified: now, priority: p === '' ? 1 : 0.7 })),
    ...ACERVO_FICHAS.map((f) => ({ url: `${base}/ficha/${f.slug}`, lastModified: now, priority: 0.5 })),
  ];
}
