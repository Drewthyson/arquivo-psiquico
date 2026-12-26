import type { Metadata } from 'next';
import { BasisTag } from '@/components/FichaCard';
import { OrigemTag } from '@/components/OrigemTag';
import {
  authorList,
  doiUrl,
  FONTES,
  FONTES_CONFERIDAS_EM,
  fontesListadasEm,
  fontesTambemEm,
  KIND_INFO,
  ORIGEM_INFO,
  ORIGEM_ORDER,
  origemOf,
  shortCite,
  type Fonte,
  type FonteGroup,
} from '@/lib/data/fontes';
import { BASIS_INFO, BASIS_ORDER, SYSTEMS } from '@/lib/data/systems';

export const metadata: Metadata = {
  title: 'Fontes',
  description:
    'Referências do site, com a origem de cada uma: o que a pesquisa encontrou, o que os autores escreveram e o que a comunidade conta.',
};

function Ref({ f }: { f: Fonte }) {
  const origem = origemOf(f);
  return (
    <li id={f.id}>
      <OrigemTag origem={origem} />
      {/* Em site e fórum, a espécie repetiria a etiqueta. */}
      {(origem === 'estudo' || origem === 'autor') && <em>{KIND_INFO[f.kind].label}: </em>}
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
          Quase nada em tipologia foi testado a sério, e boa parte do que se sabe circula em sites e fóruns. Por isso
          aceitamos qualquer fonte, com uma condição: dizer de onde ela veio. Cada referência traz uma etiqueta de
          origem, que também aparece em cada parte das fichas de Sociônica, Funções, Eneagrama, Instintos e
          Psicosofia.
        </p>
        <ul>
          {ORIGEM_ORDER.map((o) => (
            <li key={o}>
              <OrigemTag origem={o} /> {ORIGEM_INFO[o].description}
            </li>
          ))}
        </ul>
        <p>
          O <strong>selo</strong> de A a E responde a outra pergunta: quanto a teoria foi testada por pesquisa
          independente. Ele informa e não barra nenhum texto. Site, fórum e obra do criador não sobem selo, e idade
          também não: a astrologia é o sistema mais antigo do site e foi testada sem sucesso.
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
        <p>
          Todo DOI foi conferido no Crossref. Quando um dado não pôde ser confirmado, a nota da referência diz.
        </p>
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
                <h3>O que a teoria e a comunidade dizem</h3>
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
