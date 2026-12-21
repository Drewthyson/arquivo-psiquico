import Link from 'next/link';
import { Catalog } from '@/components/Catalog';
import { BasisTag } from '@/components/FichaCard';
import { ALL_FICHAS, BASIS_INFO, BASIS_ORDER, SYSTEMS, toCard } from '@/lib/data/fichas';
import { SITE } from '@/lib/site';

const EXAMPLE = [
  { code: 'INTJ', p: 0.46 },
  { code: 'INFJ', p: 0.31 },
  { code: 'INTP', p: 0.12 },
];

export default function HomePage() {
  const cards = ALL_FICHAS.map(toCard);

  return (
    <div className="container">
      <section className="hero" aria-labelledby="titulo-capa">
        <div>
          <div className="kicker">
            <span className="tag tag-pink">[ {SITE.edition} ]</span>
            <span className="tag tag-ink">Almanaque de tipologia</span>
            <span className="tag">{cards.length} verbetes</span>
          </div>
          <h1 id="titulo-capa">
            Mapas da mente, <span className="hl-pink">com margem de erro</span>.
          </h1>
          <p className="lead">
            Uma zine independente sobre Big Five, MBTI, Eneagrama, Socionics, Psicosofia e Signos — nessa ordem de
            evidência científica. Cada ficha traz um selo de A a E que diz quanto a pesquisa sustenta aquele sistema, e
            cada resultado mostra <span className="hl">a chance real de estar certo</span>, em vez de um rótulo com falsa
            certeza.
          </p>
          <div className="btn-row">
            <Link href="/teste" className="btn btn-primary">
              Começar o diagnóstico →
            </Link>
            <Link href="/metodologia" className="btn">
              Como medimos
            </Link>
          </div>
        </div>

        <div className="hero-art" aria-hidden="true">
          <div className="halftone" />
          <div className="sheet">
            <div>
              <span className="tape">Dossiê de exemplo</span>
              <div className="big-code" style={{ marginTop: 14 }}>
                IN<span style={{ color: 'var(--pink)' }}>x</span>J
              </div>
              <p className="mono muted" style={{ fontSize: '0.75rem', margin: '6px 0 0' }}>
                EIXO T/F INDEFINIDO
              </p>
            </div>
            <div className="bars">
              {EXAMPLE.map((e) => (
                <div className="prob-row" key={e.code} style={{ gridTemplateColumns: '48px 1fr 40px' }}>
                  <span className="label">{e.code}</span>
                  <span className="bar">
                    <span style={{ width: `${e.p * 100}%` }} />
                  </span>
                  <span className="value">{Math.round(e.p * 100)}%</span>
                </div>
              ))}
            </div>
          </div>
          <span className="stamp">Empate? A gente avisa.</span>
        </div>
      </section>

      <section aria-labelledby="roteiro">
        <div className="section-head">
          <h2 id="roteiro">Por onde começar</h2>
          <Link href="/glossario" className="mono" style={{ fontSize: '0.8rem' }}>
            Dúvida nos termos? Abra o glossário →
          </Link>
        </div>
        <div className="steps">
          <div className="step">
            <span className="num">01</span>
            <h3>Escolha um módulo</h3>
            <p>Quatro testes curtos e independentes, de 4 a 6 minutos. O progresso fica salvo se você fechar a aba.</p>
          </div>
          <div className="step">
            <span className="num">02</span>
            <h3>Leia as probabilidades</h3>
            <p>Você vê a chance de cada tipo e o porquê. Quando há empate técnico, o resultado diz que é empate.</p>
          </div>
          <div className="step">
            <span className="num">03</span>
            <h3>Confira e discorde</h3>
            <p>Compare com as fichas, gere um link para guardar o dossiê e conte se o resultado bateu com você.</p>
          </div>
        </div>
      </section>

      <section aria-labelledby="diferenca">
        <div className="section-head">
          <h2 id="diferenca">O que esta edição faz diferente</h2>
        </div>
        <div className="grid-2">
          <div className="card card-flat">
            <h3>Sem certeza inflada</h3>
            <p>
              A porcentagem de cada resultado é uma probabilidade calculada a partir das suas respostas e do quanto elas
              variam entre si. Uma única métrica, sem números que se contradizem.
            </p>
          </div>
          <div className="card card-flat">
            <h3>Um sistema não força o outro</h3>
            <p>
              Cada teste é calculado sozinho. Comparações entre sistemas (como MBTI × Big Five) aparecem só como
              comentário — divergir não “corrige” nenhum resultado.
            </p>
          </div>
          <div className="card card-flat">
            <h3>Alertas de qualidade</h3>
            <p>
              O site avisa quando as respostas parecem apressadas, repetitivas, com tendência a concordar com tudo ou
              com viés de autoimagem.
            </p>
          </div>
          <div className="card card-flat">
            <h3>Seus dados são seus</h3>
            <p>
              Tudo fica no seu navegador. Salvar online para gerar um link é opcional, e você pode exportar, importar ou
              apagar quando quiser.
            </p>
          </div>
        </div>
      </section>

      <section id="acervo" aria-labelledby="titulo-acervo">
        <div className="section-head">
          <h2 id="titulo-acervo">Acervo</h2>
          <span className="mono muted" style={{ fontSize: '0.8rem' }}>
            Pág. 01 — Pág. {cards.length}
          </span>
        </div>
        <Catalog cards={cards} />
      </section>

      <section aria-labelledby="colofao">
        <div className="section-head">
          <h2 id="colofao">Colofão: como ler os selos</h2>
          <Link href="/fontes" className="mono" style={{ fontSize: '0.8rem' }}>
            Ver as fontes de cada selo →
          </Link>
        </div>
        <div className="grid">
          {BASIS_ORDER.map((b) => (
            <div key={b} className="card card-flat">
              <BasisTag basis={b} />
              <p style={{ marginTop: 12 }}>{BASIS_INFO[b].description}</p>
              <p className="mono muted" style={{ fontSize: '0.8rem', margin: 0 }}>
                {SYSTEMS.filter((s) => s.basis === b)
                  .map((s) => s.name)
                  .join(' · ')}
              </p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
