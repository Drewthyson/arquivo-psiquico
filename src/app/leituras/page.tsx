import type { Metadata } from 'next';
import Link from 'next/link';
import { LEITURAS } from '@/lib/data/leituras';
import { groupByPair, type Leitura } from '@/lib/leituras';

export const metadata: Metadata = {
  title: 'Leituras da comunidade',
  description:
    'O que comunidades de tipologia dizem sobre combinações entre MBTI, Eneagrama e Psicosofia — fora da escala de evidência e sem mudar nenhum resultado.',
};

function Item({ l }: { l: Leitura }) {
  return (
    <li id={l.id} style={{ marginBottom: 18 }}>
      <span className="tag" style={{ marginRight: 6 }}>
        {l.kind === 'tensao' ? 'Tensão' : 'Afinidade'}
      </span>
      {l.deducao && (
        <span className="tag" style={{ marginRight: 6 }}>
          dedução
        </span>
      )}
      {l.contestada && (
        <span className="tag" style={{ marginRight: 6 }}>
          contestada
        </span>
      )}
      <b>{l.titulo}</b>
      <p style={{ margin: '6px 0' }}>{l.porque}</p>
      {l.contestada && <p style={{ margin: '6px 0' }}>Contestada: {l.contestada}</p>}
      {l.fontes.length > 0 && (
        <p className="mono" style={{ fontSize: '0.8rem', margin: 0 }}>
          Fontes:{' '}
          {l.fontes.map((f, i) => (
            <span key={i}>
              {i > 0 && ' · '}
              {f.url ? (
                <a href={f.url} target="_blank" rel="noopener noreferrer" style={{ wordBreak: 'break-word' }}>
                  {f.label}
                </a>
              ) : (
                f.label
              )}
            </span>
          ))}
        </p>
      )}
    </li>
  );
}

export default function LeiturasPage() {
  const groups = groupByPair(LEITURAS);
  return (
    <div className="container narrow">
      <section className="page-head">
        <p className="mast">Comunidade</p>
        <div className="kicker">
          <span className="tag">Fora da escala A–E</span>
          <span className="tag">{LEITURAS.length} leituras</span>
        </div>
        <h1>Leituras da comunidade</h1>
        <p>
          Comunidades de tipologia acumulam observações que ninguém testou formalmente: combinações de tipos que parecem
          brigar entre si (<b>tensões</b>), combinações que costumam andar juntas (<b>afinidades</b>) e confusões comuns
          de tipo. Juntamos aqui as que passaram pela nossa curadoria.
        </p>
        <p>
          <b>Nada disto é evidência</b> e nada disto muda o seu resultado. Uma tensão não quer dizer que o resultado
          está errado: serve só como convite para reler as fichas dos tipos vizinhos e ver qual descreve melhor o seu
          dia a dia.
        </p>
        <h2>Como escolhemos</h2>
        <ul>
          <li>
            Com origem à vista: vale estudo, site ou fórum. Sem fonte, vem marcada como “dedução”, que é raciocínio nosso a
            partir da teoria.
          </li>
          <li>Uma fonte já basta. Aparecer em mais de um lugar conta a favor, desde que um não copie o outro.</li>
          <li>Explica o porquê, em vez de só afirmar.</li>
          <li>Sem absolutos: fala em tendência, não em regra.</li>
          <li>Descreve comportamento, não estereótipo.</li>
          <li>Se dá para conferir com dados e os dados discordam, a leitura aparece como “contestada”.</li>
        </ul>
        <p>
          No seu <Link href="/resultado">dossiê</Link>, as leituras aparecem quando você tem resultado em pelo menos dois
          de Sociônica, Eneagrama e Psicosofia. A Sociônica entra pelo tipo equivalente do MBTI, a sigla que as
          comunidades usam nessas combinações.
        </p>
      </section>

      {groups.length === 0 ? (
        <section>
          <p>Nenhuma leitura aprovada ainda.</p>
        </section>
      ) : (
        groups.map((g) => (
          <section key={g.pair}>
            <h2>{g.pair}</h2>
            <ul style={{ listStyle: 'none', paddingLeft: 0 }}>
              {g.items.map((l) => (
                <Item key={l.id} l={l} />
              ))}
            </ul>
          </section>
        ))
      )}
    </div>
  );
}
