import Link from 'next/link';
import { HomeHero } from '@/components/HomeHero';
import { ModuleHub } from '@/components/ModuleHub';
import { OldAcervoLink } from '@/components/OldAcervoLink';
import { ACERVO_FICHAS } from '@/lib/data/fichas';

export default function HomePage() {
  return (
    <div className="container">
      <OldAcervoLink />
      <HomeHero />
      <ModuleHub />
      <p style={{ margin: '28px 0 0' }}>
        Quer ler antes de responder? <Link href="/acervo">Veja as {ACERVO_FICHAS.length} fichas do acervo</Link> ou entenda{' '}
        <Link href="/metodologia">como medimos</Link>.
      </p>
    </div>
  );
}
