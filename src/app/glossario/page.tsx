import type { Metadata } from 'next';
import Link from 'next/link';
import { GLOSSARIO } from '@/lib/data/glossario';

export const metadata: Metadata = {
  title: 'Glossário',
  description: 'Os termos de tipologia e de estatística usados no site, explicados em poucas linhas.',
};

const slug = (s: string) =>
  s
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');

export default function GlossarioPage() {
  const terms = [...GLOSSARIO].sort((a, b) => a.term.localeCompare(b.term, 'pt-BR'));
  return (
    <div className="container narrow">
      <section style={{ marginTop: 36 }}>
        <div className="kicker">
          <span className="tag tag-pink">[ Glossário ]</span>
          <span className="tag">{terms.length} termos</span>
        </div>
        <h1>Glossário</h1>
        <p>Do “aquiescência” ao “Modelo A”: o vocabulário do site, sem jargão desnecessário.</p>
      </section>
      <dl className="glossary">
        {terms.map((t) => (
          <div key={t.term} id={slug(t.term)}>
            <dt>{t.term}</dt>
            <dd>
              {t.text}
              {t.href && (
                <>
                  {' '}
                  <Link href={t.href}>Saiba mais →</Link>
                </>
              )}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
