import type { Metadata } from 'next';
import Link from 'next/link';
import { BasisTag } from '@/components/FichaCard';
import { OrigemTag } from '@/components/OrigemTag';
import { FONTES, ORIGEM_INFO, ORIGEM_ORDER } from '@/lib/data/fontes';
import { AP_FONTES } from '@/lib/data/questions/ap';
import { ENNEA_FONTES } from '@/lib/data/questions/eneagrama';
import { SOCIO_FONTES } from '@/lib/data/questions/socionics';
import { BASIS_INFO, BASIS_ORDER, SYSTEMS } from '@/lib/data/systems';
import { getItems, MODULE_IDS, MODULES } from '@/lib/modules';

export const metadata: Metadata = {
  title: 'Metodologia',
  description: 'Como cada teste é pontuado, o que as porcentagens significam, como detectamos respostas pouco confiáveis e quais são os limites.',
};

const times = MODULE_IDS.map((id) => MODULES[id].minutes);
const MINUTES = `${Math.min(...times)} a ${Math.max(...times)}`;

/** Links para as fontes das perguntas, na ordem da bibliografia. */
function FonteLinks({ ids }: { ids: string[] }) {
  return FONTES.filter((f) => ids.includes(f.id)).map((f, i) => (
    <span key={f.id}>
      {i > 0 && ' · '}
      <Link href={`/fontes#${f.id}`}>
        {f.authors[0]}: {f.title}
      </Link>
    </span>
  ));
}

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
            <p>Quatro testes curtos e independentes, de {MINUTES} minutos. O progresso fica salvo se você fechar a aba.</p>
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
              Cada teste é calculado sozinho. Comparações entre sistemas (como Sociônica × Big Five) aparecem só como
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
            <strong>Sistemas independentes.</strong> Nenhum teste corrige o outro. A comparação Sociônica × Big Five é só um
            comentário de coerência.
          </li>
          <li>
            <strong>Mesmas perguntas para todo mundo.</strong> O conjunto de perguntas é fixo em cada versão. Só a
            posição das duas frases (Sociônica, Eneagrama e Psicosofia) é embaralhada na tela, de forma estável, para
            reduzir vícios de posição; as escalas de concordância ficam sempre na mesma ordem.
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
        <h3 id="origem">De onde vem cada texto</h3>
        <p>
          O selo mede o quanto uma teoria foi testada. Ele não decide o que entra no site: quase nada em tipologia foi
          testado a sério, então aceitamos também o que a comunidade escreve. Em troca, dizemos de onde cada coisa veio:
        </p>
        <ul>
          {ORIGEM_ORDER.map((o) => (
            <li key={o}>
              <OrigemTag origem={o} /> {ORIGEM_INFO[o].description}
            </li>
          ))}
        </ul>
        <p>
          Quando autores discordam, a ficha mostra as duas versões em vez de escolher uma. Hoje as etiquetas estão nas
          fichas de Sociônica, Funções, Eneagrama, Instintos e Psicosofia; os outros sistemas ainda mostram só a lista de fontes no fim
          da ficha.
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
        <h2>Eneagrama ({getItems('eneagrama').length} perguntas)</h2>
        <p>
          Tipos diferentes podem fazer a mesma coisa por motivos diferentes. Por isso cada pergunta traz uma situação e{' '}
          <strong>dois motivos</strong>, e você marca o que pesa mais ou responde “Não sei”. Em 36 perguntas os tipos se
          enfrentam: cada um encontra os outros oito uma vez, quatro vezes de cada lado. As outras 12 comparam os três
          instintos.
        </p>
        <p>
          As frases são nossas. O contraste de cada par segue as diferenças descritas em{' '}
          <FonteLinks ids={ENNEA_FONTES} />. Nenhuma frase foi copiada ou traduzida de outro teste.
        </p>
        <p>
          Cada resposta soma pontos para um tipo e tira do outro: 2 em “Com certeza”, 1 em “Mais para” e zero em “Não
          sei”. A sua posição em cada tipo vem dessa soma, e a incerteza vem de quanto as suas respostas se contradizem.
          Aí sorteamos 6.000 cenários plausíveis e contamos quantas vezes cada tipo fica em primeiro — o método de Monte
          Carlo (Metropolis &amp; Ulam, 1949). Como são só oito perguntas por tipo, a conta segura um pouco as diferenças
          para não prometer mais do que sabe.
        </p>
        <p>
          Conferimos isso com milhares de pessoas inventadas pelo computador, das quais sabíamos o tipo: a chance mostrada
          ficou perto da taxa de acerto, ou um pouco abaixo dela, e um resultado “claro” acertou de 7 a 9 vezes em cada
          10. Isso testa a nossa conta, e não o Eneagrama.
        </p>
        <p>
          A asa compara os dois vizinhos do tipo principal; o subtipo combina a chance do tipo com a do instinto
          dominante.
        </p>
      </section>

      <section>
        <h2>Sociônica ({getItems('socionics').length} perguntas)</h2>
        <p>
          A Sociônica foi criada por Aušra Augustinavičiūtė a partir de Jung e do metabolismo da informação de Antoni
          Kępiński. Ela descreve cada pessoa por 8 funções (Ne, Ni, Se, Si, Te, Ti, Fe e Fi). No <strong>Modelo A</strong>
          , cada tipo põe essas funções em 8 posições, que dizem se a função é forte e se a pessoa a valoriza.
        </p>
        <p>
          Metade das perguntas mede o que <strong>sai fácil</strong> para você, e a outra metade, o que{' '}
          <strong>pesa mais</strong>. Em cada metade, cada função aparece 6 vezes, sempre contra uma função diferente e
          na mesma quantidade de cada lado. As duas frases foram escritas para serem igualmente boas.
        </p>
        <p>
          As frases são nossas. Elas partem do que a comunidade diz de cada função, em{' '}
          <FonteLinks ids={SOCIO_FONTES} />. O estilo, com situações concretas em linguagem simples, foi inspirado no{' '}
          <Link href="/fontes#sakinorva-funcoes">teste do Sakinorva</Link>, muito usado pela comunidade do MBTI. Nenhuma
          frase foi copiada ou traduzida de lá. Aqui, Si é corpo e conforto, e não a memória e o costume que o MBTI
          descreve com a mesma sigla.
        </p>
        <p>
          Cada resposta vale de +1,5 a −1,5 conforme o lado e a intensidade. Para cada um dos 16 tipos, o Modelo A prevê
          um conjunto de respostas: a força segue a dimensionalidade das funções (de 4 a 1, ideia atribuída a Bukalov e Yermak),
          e o valor segue a quadra. A chance de um tipo é o quanto as suas respostas se parecem com a previsão dele. O
          cálculo aceita três dúvidas: o ruído de cada resposta, o quanto você foge do seu tipo em cada função e a
          intensidade das suas preferências. Os 16 tipos começam com a mesma chance.
        </p>
        <p>
          Algumas pessoas marcam “com certeza” em quase tudo. Isso costuma ser um jeito de responder, e não uma
          preferência mais forte, então o cálculo desconta o que passa da intensidade de quem usa a escala toda. Sem esse
          desconto, a chance mostrada passaria do acerto.
        </p>
        <p>
          O veredito é <em>claro</em> quando o primeiro tipo passa de 70%, <em>provável</em> quando passa de 45% e tem
          pelo menos o dobro do segundo, e <em>inconclusivo</em> nos outros casos. Em simulações nossas, em que a teoria
          está certa por definição, o tipo certo ficou em primeiro em cerca de dois terços das pessoas, e em mais de 90%
          quando o veredito era claro. Isso testa a conta, e não se a teoria descreve pessoas reais.
        </p>
        <h3>Calibração</h3>
        <p>
          Algumas frases podem atrair quase todo mundo. Quando 100 pessoas autorizarem o uso anônimo das respostas, o
          cálculo passa a descontar a média de cada pergunta, e até lá o resultado avisa que o teste não está calibrado.
          Esse desconto tem um limite: ele não sabe separar uma frase atraente de um tipo que é mesmo mais comum, então
          corrige os dois juntos.
        </p>
        <h3>E o MBTI?</h3>
        <p>
          O teste de MBTI saiu do site, e as fichas dele saíram da lista do acervo. O MBTI aparece só como equivalente
          do tipo da Sociônica, pelas duas primeiras funções: LSI e ISTP têm Ti e Se, por exemplo. Parte da comunidade
          usa outra regra, pelas letras, que dá outro resultado para tipos introvertidos. A equivalência é aproximada.
        </p>
      </section>

      <section>
        <h2>Psicosofia ({getItems('ap').length} pares)</h2>
        <p>
          A Psicosofia põe quatro áreas da vida em ordem: <strong>Vontade</strong>, <strong>Lógica</strong>,{' '}
          <strong>Emoção</strong> e <strong>Física</strong>. Cada lugar da ordem tem uma atitude. Na 1ª posição a pessoa é
          firme e dispensa conselho; na 2ª, gosta de trocar e de cuidar dos outros; na 3ª, é sensível e se cobra; na 4ª, dá
          pouca importância e deixa com os outros.
        </p>
        <p>
          Cada pergunta traz <strong>a mesma atitude em duas áreas diferentes</strong>, e você marca em qual ela combina
          mais com você ou responde “Não sei”. Assim, quem gosta de parecer firme ou evita o que soa frágil faz isso dos
          dois lados, e a escolha continua dizendo algo. Cada atitude compara cada par de áreas duas vezes, uma de cada
          lado.
        </p>
        <p>
          As frases são nossas. O sentido de cada atitude e de cada área segue <FonteLinks ids={AP_FONTES} />. Nenhuma frase
          foi copiada ou traduzida de outro teste.
        </p>
        <p>
          A conta é a mesma do Eneagrama, feita uma vez para cada atitude. Como cada área fica num lugar só, sorteamos 6.000
          cenários plausíveis e, em cada um, escolhemos a melhor entre as 24 ordens possíveis.
        </p>
        <p>
          Também aqui conferimos com milhares de pessoas inventadas pelo computador. A chance mostrada ficou perto da taxa
          de acerto, com até 5 pontos a mais no pior caso, que é o de quem responde “Com certeza” em quase tudo. Um
          resultado “claro” acertou de 5 a 9 vezes em cada 10, conforme o jeito de responder. Isso testa a nossa conta, e não
          a Psicosofia.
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
            posição das frases na tela é embaralhada, clicar sempre no mesmo lugar não produz um resultado coerente — e o
            site avisa.
          </li>
          <li>
            <strong>Aquiescência (Big Five):</strong> concordar com frases opostas do mesmo traço (Paulhus, 1991).
          </li>
          <li>
            <strong>Pouca diferenciação (Eneagrama e Psicosofia):</strong> “Não sei” em 4 de cada 10 perguntas ou mais.
          </li>
        </ul>
        <p>
          Alertas graves marcam o resultado como de <em>confiabilidade baixa</em> e sugerem refazer o módulo.
        </p>
      </section>

      <section>
        <h2 id="validade">Quando refazer um teste</h2>
        <p>
          Nenhum resultado daqui vence. O Big Five, porém, mede traços que mudam aos poucos, e por isso o dossiê sugere
          uma data para refazer: um ano depois do teste, ou seis meses para quem tem menos de 25 anos.{' '}
          <strong>Esses prazos são escolha nossa</strong>, porque não achamos estudo que diga um. O site não pergunta a sua
          idade: ele mostra as duas datas.
        </p>
        <p>
          Os 25 anos vêm de uma revisão de estudos que acompanharam as mesmas pessoas ao longo do tempo: a posição de cada
          uma nos traços fica mais firme na juventude, e há pouco sinal de que continue a se firmar depois dos 25
          (Bleidorn et al., 2022). Uma revisão mais antiga viu isso continuar até perto dos 50 (Roberts &amp; DelVecchio,
          2000), então 25 é uma referência, e não uma linha exata. A idade também não vem do cérebro. A ideia de que ele fica pronto aos 25 é uma simplificação:
          um estudo com exames de pessoas de 0 a 90 anos viu as conexões mudarem de fase perto dos 9, 32, 66 e 83 (Mousley
          et al., 2025).
        </p>
        <p>
          Quem fez terapia pode querer refazer antes, porque tratamentos também mexem nos traços, sobretudo na
          estabilidade emocional (Roberts et al., 2017). Refazer depois de uma grande mudança na vida é sugestão nossa.
        </p>
        <h3>Mudança ou oscilação?</h3>
        <p>
          Quase ninguém responde igual duas vezes. Em testes do Big Five repetidos em até dois meses, a correlação entre as
          notas ficou perto de 0,82, e 1 seria uma repetição perfeita (Gnambs, 2014). Por isso o dossiê só diz que um traço
          subiu ou desceu quando a diferença passa da margem de erro dos dois testes somada.
        </p>
        <p>
          Em simulações nossas, quando nada tinha mudado, essa regra se enganou em cerca de 4 de cada 100 traços. O preço é
          deixar passar muita mudança real: ela percebeu 1 em cada 10 mudanças de 10 pontos, e pouco mais da metade das de
          30 pontos.
        </p>
        <h3>E os testes de tipo?</h3>
        <p>
          Eneagrama e Sociônica tratam o tipo como algo que não muda, e nos textos de Psicosofia que lemos não achamos
          prazo nenhum. Nesses três, refazer serve para tirar uma dúvida. O dossiê mostra os dois resultados e quantas
          respostas mudaram, sem dizer que você mudou de tipo.
        </p>
      </section>

      <section>
        <h2>Limites que você deve conhecer</h2>
        <ul>
          <li>Todo questionário de autorrelato depende de autoconhecimento e de como você interpretou cada frase.</li>
          <li>
            Tipos dividem traços contínuos em categorias. Quem fica na divisa entre dois tipos pode “mudar de tipo” ao
            refazer o teste — por isso, num empate, mostramos os dois.
          </li>
          <li>
            Só o Big Five tem evidência consolidada (selo A). O MBTI, que aparece só como equivalente, tem
            evidência parcial (B). Eneagrama (C), Sociônica e Psicosofia (D) têm pouca ou nenhuma validação — use-os como mapas de reflexão, não como medidas.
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
