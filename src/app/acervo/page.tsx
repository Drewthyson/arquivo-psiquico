import type { Metadata } from 'next';
import Link from 'next/link';
import { Catalog } from '@/components/Catalog';
import { ACERVO_FICHAS, toCard } from '@/lib/data/fichas';
import { SITE } from '@/lib/site';

export const metadata: Metadata = {
  title: 'Acervo',
  description: `${ACERVO_FICHAS.length} fichas sobre Big Five, Eneagrama, Sociônica, Psicosofia e Signos, cada uma com o seu selo de evidência.`,
};

export default function AcervoPage() {
  const cards = ACERVO_FICHAS.map(toCard);
  return (
    <div className="container">
      <section className="page-head">
        <p className="mast">{SITE.name}</p>
        <h1>Acervo</h1>
        <p className="lead">
          {cards.length} fichas para ler e comparar. O selo de A a E diz quanto a pesquisa sustenta cada sistema:{' '}
          <Link href="/metodologia#colofao">entenda os selos</Link>.
        </p>
      </section>
      <Catalog cards={cards} />
    </div>
  );
}
