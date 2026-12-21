# Leituras da comunidade — design curto

Peça 3 de 6 da evolução combinada em 21/12/2026 (ordem original: tipo declarado → contestação →
leituras da comunidade → referências melhores → sistemas novos → página de extras). O dono pediu para
fazer a peça 3 antes da 2. A peça 2 (contestação) vai reaproveitar estas leituras como último recurso.

## Por quê

Os testes do site medem cada sistema isolado. Só a dupla Big Five × MBTI tem estudos que a ligam, e é a
única na "Auditoria cruzada". Mas circula nas comunidades de tipologia muito conhecimento sem estudo
formal e que pode ser útil: combinações vistas como contraditórias ("INFP com Tipo 5 é raro, porque…"),
misstypes comuns e combinações vistas como coerentes. O dono quer trazer isso para o site **como
alternativa a considerar** quando o resultado destoa, sem vender como ciência e sem mexer no resultado.

Público: o dono e cerca de 15 pessoas.

## Metas

- No dossiê, quando a pessoa tem resultado em pelo menos dois de **MBTI**, **Eneagrama** e
  **Psicosofia**, o site confere os tipos principais dela contra uma lista curada de leituras.
- **Tensões aparecem sozinhas**: um cartão "Leitura da comunidade · fora da escala A–E", abaixo da
  Auditoria cruzada. Cada tensão traz o par, o porquê, a origem (com a marca "dedução" quando for o
  caso) e os **tipos vizinhos** da própria pessoa com a chance de cada um, tirados do ranking que o site
  já calcula ("se não se reconheceu, seus vizinhos são: Eneagrama 4 (31%) · INTP (12%)").
  Fecha com "Isso não muda o seu resultado."
- Botão **"Ver compatibilidade completa"**: abre todas as leituras que batem com a combinação da pessoa,
  tensões e **afinidades** (combinações vistas como coerentes, com o porquê). O botão aparece mesmo sem
  tensão; se nada bater, diz que ainda não há leitura curada para essa combinação.
- Página pública **/leituras** com a lista completa, agrupada por par de sistemas, com os critérios de
  curadoria e o aviso de que nada ali é evidência. O cartão e a Metodologia linkam para ela.

## Fora do escopo

- **Socionics**: o site não tem teste de Socionics; só entraria pela conversão de letras do MBTI, que é
  convenção. Fica de fora por enquanto.
- **Big Five**: já tem a Auditoria cruzada com evidência; não ganha leituras da comunidade.
- Compatibilidade entre pessoas (relacionamentos). "Compatibilidade" aqui é a coerência entre os tipos
  da própria pessoa.
- Contestação e rasura (peça 2).
- A página pública de compartilhamento `/r/…` não mostra leituras (mesma regra do palpite: só no dossiê).

## O que não pode acontecer (antimetas)

- Uma leitura mudar pontuação, probabilidades, alertas ou o tipo mostrado.
- Linguagem absoluta ("nunca", "não pode", "impossível"). Tensão é "a comunidade vê conflito porque…".
- Estereótipo no lugar de comportamento ("todo 8 é agressivo").
- Parecer evidência: nada de selo A–E, nada de "estudos mostram".
- Copiar texto das fontes: o porquê é escrito com palavras nossas; citação curta só se indispensável.
- Linkar PDF pirata, servidor do Discord ou material traduzido/resumido por IA. O Discord serve só de
  mapa para achar a obra ou o post original.

## Critérios de curadoria (já combinados)

Rastreável (com link ou referência; "dedução" marcada quando é raciocínio nosso a partir da teoria) ·
independente (de preferência em pelo menos duas fontes que não copiam uma da outra) · explica o porquê ·
sem absolutos · fala de comportamento, não estereótipo · se dá para conferir com dados e os dados
discordam, a leitura fica marcada como **contestada**.

## Abordagens consideradas

1. **Leituras como dados no código**, como as fichas. Simples, grátis, histórico no git, cada leitura
   passa pelos testes antes de ir ao ar; leitura nova exige publicar. **Escolhida.**
2. Tabela no Supabase editada pelo painel: muda sem publicar, mas exige esquema e validação novos, some
   se o banco cair e deixa edição sem revisão passar.
3. Página de administração no site: muito trabalho, exige login; exagero para ~15 pessoas.

## Como o conteúdo nasce

Os dois lados (decisão do dono): eu pesquiso fontes públicas (Reddit, fóruns, sites de tipologia, obras
dos autores) e rascunho; o dono acrescenta as que já conhece. **Cada leitura só entra no site depois que o
dono aprova o texto.** Primeira leva: cerca de 10 tensões e algumas afinidades, cobrindo os três pares
(MBTI × Eneagrama, MBTI × Psicosofia, Eneagrama × Psicosofia). A fonte que o dono queria destacar
(tipologias.com.br, funções cognitivas) está fora do ar e o Wayback Machine não abriu; fica para quando
voltar.

## Testes que provam

- Casamento: uma combinação que bate com uma tensão mostra a tensão; sem bater, não mostra nada; com só
  um módulo feito, não mostra nada.
- Vizinhos: vêm do ranking do módulo, sem repetir o tipo principal, com a chance já formatada sem
  absolutos ("menos de 1%").
- Mesmo resultado com e sem leituras (as leituras não tocam no cálculo).
- Validação da lista inteira: todo código de tipo existe; toda leitura tem fonte ou marca de dedução;
  nenhum texto usa "nunca", "impossível", "não pode"; nenhum link para discord.gg nem arquivo PDF.
- `/r/…` não renderiza o cartão.

## Fica a critério de quem implementar

O formato exato dos dados (por exemplo, permitir grupos como "todo tipo com Fi dominante" ou "F na
1ª posição" na Psicosofia), quantos vizinhos mostrar (sugestão: até 2 por sistema do par, só com chance
de pelo menos 5%), o visual do cartão dentro do estilo de avisos já existente e a ordem das leituras.
