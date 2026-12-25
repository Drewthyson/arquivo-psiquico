import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { BasisTag, FichaCard } from '@/components/FichaCard';
import { OrigemTag } from '@/components/OrigemTag';
import { ACERVO_FICHAS, ALL_FICHAS, basisOf, getFicha, seloText, SYSTEM_BY_ID, toCard } from '@/lib/data/fichas';
import { doiUrl, fontesDaParte, fontesPrincipais, KIND_INFO, sectionOrigens, shortCite } from '@/lib/data/fontes';
import { systemTone } from '@/lib/tone';
import type { Section, SystemId } from '@/lib/types';

export const dynamicParams = false;

export function generateStaticParams() {
  return ALL_FICHAS.map((f) => ({ slug: f.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const f = getFicha(slug);
  if (!f) return { title: 'Ficha não encontrada' };
  return {
    title: `${f.code} — ${f.title}`,
    description: f.summary,
    openGraph: { title: `${f.code} — ${f.title}`, description: f.summary },
    alternates: { canonical: `/ficha/${f.slug}` },
  };
}

const TEST_FOR: Partial<Record<SystemId, { href: string; label: string }>> = {
  mbti: { href: '/teste/socionics', label: 'Fazer o teste de Sociônica' },
  funcoes: { href: '/teste/socionics', label: 'Fazer o teste de Sociônica' },
  socionics: { href: '/teste/socionics', label: 'Fazer o teste de Sociônica' },
  bigfive: { href: '/teste/bigfive', label: 'Fazer o teste Big Five' },
  eneagrama: { href: '/teste/eneagrama', label: 'Fazer o teste de Eneagrama' },
  instintos: { href: '/teste/eneagrama', label: 'Fazer o teste de Eneagrama' },
  ap: { href: '/teste/ap', label: 'Fazer o teste de Psicosofia' },
  signos: { href: '/signo', label: 'Descobrir meu signo solar' },
};

/** De onde vem uma parte da ficha: a etiqueta e os links para a fonte. */
function OrigemLine({ section }: { section: Section }) {
  const origens = sectionOrigens(section);
  if (!origens.length) return null;
  return (
    <p className="origem-line">
      {origens.map((o) => (
        <OrigemTag key={o} origem={o} />
      ))}
      {fontesDaParte(section).map((f) => (
        <Link key={f.id} href={`/fontes#${f.id}`}>
          {shortCite(f)}
        </Link>
      ))}
    </p>
  );
}

export default async function FichaPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const f = getFicha(slug);
  if (!f) notFound();

  const basis = basisOf(f);
  const system = SYSTEM_BY_ID[f.system];
  // Fora da lista do acervo (MBTI), a ficha não tem número de página.
  const index = ACERVO_FICHAS.findIndex((x) => x.slug === f.slug);
  const related = (f.related ?? []).map((s) => getFicha(s)).filter((x): x is NonNullable<typeof x> => Boolean(x));
  const cta = TEST_FOR[f.system];
  const principais = fontesPrincipais(f.system);

  return (
    <div className="container">
      <header className={`ficha-hero tone-${systemTone(f.system)}`}>
        <nav className="breadcrumb" aria-label="Você está em">
          <Link href="/acervo">Acervo</Link> / {system.name} /{' '}
          {index >= 0 ? `Pág. ${String(index + 1).padStart(2, '0')}` : 'só como equivalente'}
        </nav>
        <div className="kicker" style={{ marginBottom: 0 }}>
          <span className="tag">{system.name}</span>
          <BasisTag basis={basis} />
        </div>
        <p className="code">{f.code}</p>
        <h1 style={{ fontSize: 'clamp(1.6rem, 4.5vw, 2.6rem)' }}>{f.title}</h1>
        <p className="muted" style={{ fontSize: '1.1rem', margin: 0 }}>
          {f.tagline}
        </p>
      </header>

      <div className="layout-side">
        <article className="prose">
          <p style={{ fontSize: '1.15rem' }}>{f.summary}</p>
          {f.sections.map((s) => (
            <section key={s.heading} style={{ margin: '28px 0' }}>
              <h2>{s.heading}</h2>
              <OrigemLine section={s} />
              {s.paragraphs?.map((p, i) => <p key={i}>{p}</p>)}
              {s.bullets && (
                <ul>
                  {s.bullets.map((b, i) => (
                    <li key={i}>{b}</li>
                  ))}
                </ul>
              )}
            </section>
          ))}
        </article>

        <aside>
          {f.facts && f.facts.length > 0 && (
            <div className="card" style={{ marginBottom: 24 }}>
              <p className="eyebrow">Ficha técnica</p>
              <table className="facts">
                <tbody>
                  {f.facts.map((fact) => (
                    <tr key={fact.label}>
                      <th scope="row">{fact.label}</th>
                      <td>{fact.value}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          <div className={`notice basis-${basis}`}>
            <strong>Selo {seloText(basis)}</strong>
            <p>{system.why}</p>
            <p>
              <Link href={`/fontes#${system.id}`}>Ver as fontes deste selo →</Link>
            </p>
          </div>
          {principais.length > 0 && (
            <div className="card" style={{ marginBottom: 16 }}>
              <p className="eyebrow">Fontes principais</p>
              <ul className="ref-list" style={{ margin: 0, paddingLeft: '1.1em' }}>
                {principais.map((fonte) => (
                  <li key={fonte.id}>
                    {fonte.doi ? (
                      <a href={doiUrl(fonte.doi)} rel="noopener">
                        {shortCite(fonte)}
                      </a>
                    ) : (
                      <Link href={`/fontes#${fonte.id}`}>{shortCite(fonte)}</Link>
                    )}{' '}
                    — {fonte.title}
                    <span className="note">{KIND_INFO[fonte.kind].label}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
          {cta && (
            <Link href={cta.href} className="btn btn-primary" style={{ width: '100%', marginTop: 8 }}>
              {cta.label} →
            </Link>
          )}
        </aside>
      </div>

      {related.length > 0 && (
        <section aria-labelledby="relacionadas">
          <div className="section-head">
            <h2 id="relacionadas">Conexões cruzadas</h2>
          </div>
          <div className="grid">
            {related.map((r) => (
              <FichaCard key={r.slug} card={toCard(r)} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
