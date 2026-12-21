import type { Metadata } from 'next';
import { Dossie } from '@/components/Dossie';
import { getResultLabels } from '@/lib/data/labels';

export const metadata: Metadata = {
  title: 'Meu dossiê',
  description: 'Seus resultados, com a probabilidade de cada hipótese e alertas de qualidade.',
  robots: { index: false, follow: true },
};

export default function ResultPage() {
  return (
    <div className="container">
      <section style={{ marginTop: 36, marginBottom: 12 }}>
        <div className="kicker">
          <span className="tag tag-pink">[ Dossiê pessoal ]</span>
          <span className="tag">Guardado só neste navegador</span>
        </div>
        <h1>Meu dossiê</h1>
        <p style={{ maxWidth: 720 }}>
          Cada porcentagem é a probabilidade daquela hipótese, dadas as suas respostas. Quando duas hipóteses ficam perto,
          o resultado diz isso com todas as letras — releia as fichas e veja qual descreve melhor o seu dia a dia.
        </p>
      </section>
      <Dossie labels={getResultLabels()} />
    </div>
  );
}
