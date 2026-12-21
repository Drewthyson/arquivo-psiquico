import type { Metadata } from 'next';
import { FichaCard } from '@/components/FichaCard';
import { SignCalculator } from '@/components/SignCalculator';
import { toCard } from '@/lib/data/fichas';
import { SIGNO_FICHAS } from '@/lib/data/fichas/signos';

export const metadata: Metadata = {
  title: 'Signo solar',
  description: 'Descubra seu signo solar pela data de nascimento, com aviso de cúspide — e entenda o que a pesquisa diz sobre astrologia.',
};

export default function SignoPage() {
  return (
    <div className="container">
      <section style={{ marginTop: 36 }}>
        <div className="kicker">
          <span className="tag tag-pink">[ Tradição simbólica ]</span>
          <span className="tag basis-simbolica">Sistema simbólico</span>
        </div>
        <h1>Signo solar</h1>
        <p style={{ maxWidth: 720 }}>
          Os signos não são um teste de personalidade: são uma tradição simbólica com milhares de anos. Aqui eles aparecem
          como arquétipos culturais. Num experimento duplo-cego clássico (Carlson, 1985), astrólogos não conseguiram
          associar mapas natais a perfis de personalidade acima do acaso.
        </p>
      </section>
      <div className="grid-2">
        <SignCalculator />
      </div>
      <section aria-labelledby="doze">
        <div className="section-head">
          <h2 id="doze">Os doze signos</h2>
        </div>
        <div className="grid">
          {SIGNO_FICHAS.map((f) => (
            <FichaCard key={f.slug} card={toCard(f)} />
          ))}
        </div>
      </section>
    </div>
  );
}
