import type { Metadata } from 'next';
import Link from 'next/link';
import { Icon } from '@/components/art';
import { CertificateCard } from '@/components/CertificateCard';
import { ModuleBody } from '@/components/results/ModuleBody';
import { certificateDate, certificateRows } from '@/lib/certificate';
import { getResultLabels } from '@/lib/data/labels';
import { exampleResults } from '@/lib/example';
import { MODULE_IDS, MODULES } from '@/lib/modules';
import { systemTone } from '@/lib/tone';

export const metadata: Metadata = {
  title: 'Dossiê de exemplo',
  description: 'Como fica o dossiê depois dos quatro testes, com as respostas de uma pessoa fictícia.',
  robots: { index: false, follow: true },
};

export default function ExamplePage() {
  const results = exampleResults();
  const labels = getResultLabels();
  return (
    <div className="container">
      <section className="page-head">
        <p className="mast">Pessoa fictícia</p>
        <h1>Dossiê de exemplo</h1>
        <p className="lead">
          É assim que o seu dossiê fica depois dos quatro testes. As respostas foram inventadas, mas o cálculo é o
          mesmo. Repare no “x”: quando dá empate, o resultado avisa.
        </p>
      </section>
      <CertificateCard rows={certificateRows(results)} date={certificateDate(results)} example initialName="Nina" />
      {MODULE_IDS.map((id) => (
        <article
          key={id}
          className={`result-block tone-${systemTone(id)}`}
          aria-label={`Resultado de exemplo: ${MODULES[id].title}`}
        >
          <ModuleBody result={results[id]!} labels={labels} />
        </article>
      ))}
      <div className="btn-row">
        <Link href="/teste" className="btn btn-primary">
          <Icon name="paw" />
          Fazer os testes
        </Link>
      </div>
    </div>
  );
}
