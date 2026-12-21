import type { Metadata } from 'next';
import Link from 'next/link';
import { ModuleHub } from '@/components/ModuleHub';

export const metadata: Metadata = {
  title: 'Diagnóstico',
  description: 'Quatro testes curtos e independentes — Big Five (IPIP-50), MBTI, Eneagrama e Psicosofia —, em ordem de evidência científica e com probabilidades honestas.',
};

export default function TestHubPage() {
  return (
    <div className="container">
      <section style={{ marginTop: 36 }}>
        <div className="kicker">
          <span className="tag tag-pink">[ Sonda · anti-misstype ]</span>
          <span className="tag">4 módulos independentes</span>
        </div>
        <h1>Diagnóstico</h1>
        <p className="lead" style={{ maxWidth: 720, fontSize: '1.1rem' }}>
          Faça os módulos na ordem que quiser. Cada um é calculado sozinho, mostra a probabilidade de cada resultado e
          avisa quando o empate é grande demais para dar um veredito. Nada é enviado para lugar nenhum enquanto você não
          pedir.
        </p>
        <div className="notice notice-info">
          <strong>Antes de começar</strong>
          <ul>
            <li>Responda pensando no seu jeito habitual dos últimos anos — não no ideal, nem num dia atípico.</li>
            <li>Não existem respostas certas: os dois lados de cada pergunta foram escritos para soar igualmente bem.</li>
            <li>
              Os módulos estão em ordem de evidência científica. O Big Five (selo A) é o mais confiável; MBTI (B),
              Eneagrama (C) e Psicosofia (D) têm cada vez menos base. Quanto mais baixo o selo, mais o resultado vale
              como reflexão e menos como medida.
            </li>
            <li>
              Isto é autoconhecimento, não diagnóstico psicológico. Leia a <Link href="/metodologia">metodologia</Link>{' '}
              para entender os limites.
            </li>
          </ul>
        </div>
      </section>
      <ModuleHub />
    </div>
  );
}
