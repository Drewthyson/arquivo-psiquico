import { ORIGEM_INFO } from '@/lib/data/fontes';
import type { Origem } from '@/lib/types';

/** Etiqueta que diz de onde vem um texto: estudo, autor, site, fórum ou dedução nossa. */
export function OrigemTag({ origem }: { origem: Origem }) {
  return <span className={`tag origem origem-${origem}`}>{ORIGEM_INFO[origem].label}</span>;
}
