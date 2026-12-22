import type { Metadata } from 'next';
import Link from 'next/link';
import { BasisTag } from '@/components/FichaCard';
import { BASIS_INFO, BASIS_ORDER, SYSTEMS } from '@/lib/data/systems';
import { getItems, MODULE_IDS, MODULES } from '@/lib/modules';

export const metadata: Metadata = {
  title: 'Metodologia',
  description: 'Como cada teste é pontuado, o que as porcentagens significam, como detectamos respostas pouco confiáveis e quais são os limites.',
};

export default function MetodologiaPage() {
  return (
    <div className="container narrow prose">
      <section className="page-head">
        <p className="mast">Metodologia</p>
        <div className="kicker">
          <span className="tag">Versão dos testes: {MODULE_IDS.map((id) => MODULES[id].version).join(' · ')}</span>
        </div>
        <h1>Como medimos</h1>
        <p className="lead">
          Um teste de personalidade é uma estimativa feita a partir de poucas respostas. Este site mostra essa estimativa
          junto com a sua margem de erro — e prefere dizer “não deu para decidir” a inventar uma certeza.
        </p>
      </section>

      <section aria-labelledby="roteiro">
        <div className="section-head">
          <h2 id="roteiro">Por onde começar</h2>
          <Link href="/glossario">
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

      <section>
        <h2>Princípios</h2>
        <ul>
          <li>
            <strong>Uma única medida de confiança.</strong> Cada resultado traz a probabilidade de cada hipótese,
            calculada por análise bayesiana (Gelman et al., 2013). Não há “consenso de 95%” convivendo com “empate
            técnico” na mesma tela.
          </li>
          <li>
            <strong>Sistemas independentes.</strong> Nenhum teste corrige o outro. A comparação MBTI × Big Five é só um
            comentário de coerência.
          </li>
          <li>
            <strong>Mesmas perguntas para todo mundo.</strong> O conjunto de perguntas é fixo em cada versão. Só a
            posição das frases (MBTI) e das reações (Psicosofia) é embaralhada na tela, de forma estável, para reduzir
            vícios de posição; as escalas de concordância ficam sempre na mesma ordem.
          </li>
          <li>
            <strong>Reprodutível.</strong> As mesmas respostas geram sempre o mesmo resultado — inclusive as simulações,
            que usam uma semente derivada das próprias respostas.
          </li>
          <li>
            <strong>O servidor recalcula.</strong> Quando você gera um link, o servidor refaz as contas a partir das
            respostas brutas; nunca aceita um resultado pronto vindo do navegador.
          </li>
        </ul>
      </section>

      <section>
        <h2>Quanto confiar em cada sistema</h2>
        <p>
          Os sistemas deste site não têm o mesmo respaldo científico, e o site não finge que têm. Cada um recebe um selo
          de A a E conforme o volume e a qualidade da pesquisa independente que o testou, com os critérios de
          confiabilidade e validade dos padrões internacionais de testes (AERA, APA &amp; NCME, 2014). Teorias antigas só
          ganham selo alto quando o tempo trouxe testes que as sustentam — idade sozinha não conta.
        </p>
        <ul>
          {BASIS_ORDER.map((b) => (
            <li key={b}>
              <BasisTag basis={b} />{' '}
              <strong>
                {SYSTEMS.filter((s) => s.basis === b)
                  .map((s) => s.name)
                  .join(', ')}
              </strong>
              : {BASIS_INFO[b].description}
            </li>
          ))}
        </ul>
        <p>
          Na prática: quando dois resultados parecerem se contradizer, dê mais peso ao sistema de selo mais alto. As
          justificativas e as referências de cada selo estão em <Link href="/fontes">Fontes</Link>.
        </p>
      </section>

      <section aria-labelledby="colofao">
        <div className="section-head">
          <h2 id="colofao">Colofão: como ler os selos</h2>
          <Link href="/fontes">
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

      <section>
        <h2>Big Five ({getItems('bigfive').length} perguntas)</h2>
        <p>
          Usamos os 50 marcadores do IPIP (Goldberg, 1992; Goldberg et al., 2006), que são de domínio público, em
          tradução livre. Itens invertidos são recodificados (1↔5). Cada fator é a média de 10 itens, com intervalo de
          95% calculado pela distribuição t (Student, 1908). O resultado é uma posição de 0 a 100 na escala, <strong>não um percentil</strong>: só
          mostramos percentis quando houver pelo menos 100 pessoas que autorizaram o uso anônimo das respostas — e,
          mesmo assim, comparando com quem fez o teste aqui.
        </p>
        <p>
          Já existem marcadores dos cinco fatores desenvolvidos em português do Brasil (Hutz et al., 1998) e
          instrumentos brasileiros com estudos em amostras nacionais (Nunes et al., 2010). A nossa tradução livre do
          IPIP-50, porém, ainda não foi validada formalmente: ela segue o conteúdo dos itens originais, e as médias da
          comunidade vão permitir checar a consistência ao longo do tempo.
        </p>
      </section>

      <section>
        <h2>MBTI ({getItems('mbti').length} perguntas)</h2>
        <p>
          São 8 perguntas por eixo (E/I, S/N, T/F, J/P). Cada resposta vale de +1,5 a −1,5 conforme o lado e a
          intensidade. Para cada eixo calculamos a média e o erro-padrão (desvio-padrão ÷ √8, com um piso para não
          superestimar a certeza quando as respostas são todas iguais). A probabilidade de a sua preferência estar do
          lado da primeira letra é Φ(média ÷ erro-padrão), onde Φ é a distribuição normal.
        </p>
        <p>
          A chance de cada um dos 16 tipos é o produto das chances das quatro letras. Um eixo abaixo de 70% aparece como
          “x” (ex.: IN<strong>x</strong>J). O veredito é <em>claro</em> quando o tipo principal passa de 70%,{' '}
          <em>provável</em> quando todos os eixos passam de 70%, e <em>inconclusivo</em> nos outros casos.
        </p>
        <p>
          As funções cognitivas (Ni, Te…) e a correspondência com Socionics são deduzidas do tipo pela teoria — o teste
          não as mede diretamente, e o site diz isso.
        </p>
      </section>

      <section>
        <h2>Eneagrama ({getItems('eneagrama').length} perguntas)</h2>
        <p>
          São 4 frases por tipo e 4 por instinto, em escala de 1 a 5. Para estimar a chance de cada tipo, sorteamos 6.000
          cenários plausíveis em torno das suas médias (considerando a incerteza de cada uma) e contamos quantas vezes
          cada tipo fica em primeiro — o método de Monte Carlo (Metropolis &amp; Ulam, 1949). A asa compara os dois vizinhos do tipo principal; o subtipo combina a chance do
          tipo com a do instinto dominante.
        </p>
      </section>

      <section>
        <h2>Psicosofia ({getItems('ap').length} situações)</h2>
        <p>
          Cada situação tem quatro reações, cada uma típica de uma posição (1ª a 4ª) de um aspecto. Contamos as escolhas
          por aspecto e estimamos, com um modelo Dirichlet (prior de Jeffreys, 1946), a probabilidade de cada posição. Como cada
          tipo exige uma posição diferente para cada aspecto, sorteamos 5.000 cenários e, em cada um, escolhemos a
          combinação de posições mais verossímil entre as 24 possíveis.
        </p>
      </section>

      <section>
        <h2>Alertas de qualidade</h2>
        <p>
          Depois de cada módulo verificamos sinais de respostas pouco confiáveis, com critérios da pesquisa sobre
          respostas descuidadas (Meade &amp; Craig, 2012; Curran, 2016):
        </p>
        <ul>
          <li>
            <strong>Pressa:</strong> mediana de tempo por pergunta muito baixa para ler o texto (Huang et al., 2012).
          </li>
          <li>
            <strong>Padrão repetitivo:</strong> mesma posição de botão quase sempre, ou longas sequências iguais. Como a
            ordem das opções na tela é embaralhada, clicar sempre no mesmo lugar não produz um resultado coerente — e o
            site avisa.
          </li>
          <li>
            <strong>Aquiescência (Big Five):</strong> concordar com frases opostas do mesmo traço (Paulhus, 1991).
          </li>
          <li>
            <strong>Pouca diferenciação (Eneagrama):</strong> notas quase iguais para tudo.
          </li>
          <li>
            <strong>Autoimagem (Psicosofia):</strong> escolher quase sempre as reações mais “confiantes”.
          </li>
        </ul>
        <p>
          Alertas graves marcam o resultado como de <em>confiabilidade baixa</em> e sugerem refazer o módulo.
        </p>
      </section>

      <section>
        <h2>Limites que você deve conhecer</h2>
        <ul>
          <li>Todo questionário de autorrelato depende de autoconhecimento e de como você interpretou cada frase.</li>
          <li>
            O MBTI divide traços contínuos em categorias. Quem fica perto do meio de um eixo pode “mudar de tipo” ao
            refazer o teste — por isso mostramos o “x”.
          </li>
          <li>
            Só o Big Five tem evidência consolidada (selo A). O MBTI tem evidência parcial (B); Eneagrama (C), Socionics e
            Psicosofia (D) têm pouca ou nenhuma validação — use-os como mapas de reflexão, não como medidas.
          </li>
          <li>
            Nada aqui é diagnóstico psicológico, nem serve para seleção de emprego ou decisões clínicas. No Brasil, a
            avaliação psicológica profissional usa testes com parecer favorável do Conselho Federal de Psicologia no
            SATEPSI (CFP, 2022) — e este site não é um deles.
          </li>
        </ul>
        <p>
          Quer ver as referências? Elas estão em <Link href="/fontes">Fontes</Link>. Os termos técnicos estão no{' '}
          <Link href="/glossario">Glossário</Link>.
        </p>
        <p>
          O que as comunidades de tipologia dizem sobre combinações entre sistemas, sem estudo formal por trás, fica
          separado em <Link href="/leituras">Leituras da comunidade</Link> — fora da escala de selos e sem mudar
          nenhum resultado.
        </p>
      </section>
    </div>
  );
}
