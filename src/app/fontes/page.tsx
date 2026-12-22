import type { Metadata } from 'next';
import { BasisTag } from '@/components/FichaCard';
import {
  authorList,
  doiUrl,
  FONTES,
  FONTES_CONFERIDAS_EM,
  fontesListadasEm,
  fontesTambemEm,
  KIND_INFO,
  shortCite,
  type Fonte,
  type FonteGroup,
} from '@/lib/data/fontes';
import { BASIS_INFO, BASIS_ORDER, SYSTEMS } from '@/lib/data/systems';

export const metadata: Metadata = {
  title: 'Fontes',
  description:
    'Referências do site, organizadas por nível de evidência: o que cada teoria diz e o que a pesquisa revisada por pares encontrou.',
};

function Ref({ f }: { f: Fonte }) {
  return (
    <li id={f.id}>
      <span className="tag" style={{ marginRight: 6 }}>
        {KIND_INFO[f.kind].label}
      </span>
      {authorList(f)} ({f.originalYear ? `${f.originalYear}/${f.year}` : f.year}). {f.title}.
      {f.where && <em> {f.where}.</em>}
      {f.doi && (
        <>
          {' '}
          <a href={doiUrl(f.doi)} rel="noopener" style={{ wordBreak: 'break-all' }}>
            doi:{f.doi}
          </a>
        </>
      )}
      {f.url && (
        <>
          {' '}
          <a href={f.url} rel="noopener" style={{ wordBreak: 'break-all' }}>
            {new URL(f.url).hostname.replace(/^www\./, '')}
          </a>
        </>
      )}
      {f.note && <span className="note">{f.note}</span>}
    </li>
  );
}

function RefList({ items }: { items: Fonte[] }) {
  return (
    <ul className="ref-list">
      {items.map((f) => (
        <Ref key={f.id} f={f} />
      ))}
    </ul>
  );
}

function AlsoUsed({ group }: { group: FonteGroup }) {
  const also = fontesTambemEm(group);
  if (!also.length) return null;
  return (
    <p className="muted" style={{ fontSize: '0.9rem' }}>
      Também usadas aqui:{' '}
      {also.map((f, i) => (
        <span key={f.id}>
          {i > 0 && ' · '}
          <a href={`#${f.id}`}>{shortCite(f)}</a>
        </span>
      ))}
    </p>
  );
}

export default function FontesPage() {
  return (
    <div className="container narrow">
      <section className="page-head">
        <p className="mast">Bibliografia</p>
        <div className="kicker">
          <span className="tag">{FONTES.length} referências</span>
          <span className="tag">Conferidas em {FONTES_CONFERIDAS_EM}</span>
        </div>
        <h1>Fontes</h1>
        <p>
          Para dizer se uma teoria funciona, usamos só pesquisa revisada por pares — de preferência meta-análises e
          revisões sistemáticas —, manuais técnicos e normas profissionais. As obras dos criadores de cada sistema
          aparecem apenas para descrever o que a teoria diz, nunca como prova de que ela está certa. Todo DOI
          foi conferido no Crossref; quando outro dado não pôde ser confirmado, a nota da referência diz.
        </p>
        <p>
          Teorias mais antigas recebem selo mais alto quando o tempo trouxe testes independentes que as sustentam. Idade
          sozinha não conta: a astrologia é o sistema mais antigo do site e foi testada sem sucesso.
        </p>
        <ul>
          {BASIS_ORDER.map((b) => (
            <li key={b}>
              <BasisTag basis={b} /> {BASIS_INFO[b].description}{' '}
              {SYSTEMS.filter((s) => s.basis === b).map((s, i) => (
                <span key={s.id}>
                  {i > 0 && ' · '}
                  <a href={`#${s.id}`}>{s.name}</a>
                </span>
              ))}
            </li>
          ))}
        </ul>
      </section>

      <section id="criterios">
        <h2>Critérios dos selos</h2>
        <RefList items={fontesListadasEm('criterios')} />
      </section>

      {SYSTEMS.map((s) => {
        const listed = fontesListadasEm(s.id);
        const evid = listed.filter((f) => f.role === 'evidencia');
        const theory = listed.filter((f) => f.role === 'teoria');
        return (
          <section key={s.id} id={s.id}>
            <h2>
              {s.name} <BasisTag basis={s.basis} />
            </h2>
            <p>
              <strong>Origem:</strong> {s.origin}
            </p>
            <p>
              <strong>Por que este selo:</strong> {s.why}
            </p>
            <h3>O que a pesquisa encontrou</h3>
            {evid.length ? (
              <RefList items={evid} />
            ) : (
              <p className="muted">
                Não encontramos estudos de confiabilidade ou validade publicados em periódicos revisados por pares.
              </p>
            )}
            {theory.length > 0 && (
              <>
                <h3>De onde vem a teoria</h3>
                <RefList items={theory} />
              </>
            )}
            <AlsoUsed group={s.id} />
          </section>
        );
      })}

      <section id="metodo">
        <h2>Método estatístico e alertas de qualidade</h2>
        <RefList items={fontesListadasEm('metodo')} />
      </section>
    </div>
  );
}
