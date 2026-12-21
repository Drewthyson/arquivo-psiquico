# Tipo declarado antes do resultado — design curto

Peça 1 de 6 da evolução combinada em 21/12/2026 (ordem: tipo declarado → contestação →
leituras da comunidade → referências melhores → sistemas novos com fichas e teste → página de extras).

## Por quê

Muita gente chega ao site já achando que tem um tipo. Hoje a caixa "O resultado bateu com você?" pergunta
isso **depois** do resultado, e a resposta vem contaminada pelo que a pessoa acabou de ver. Queremos:

- guardar a crença da pessoa **antes** de ela ver o resultado;
- mostrar, sem mexer no resultado, onde as respostas dela se afastaram do tipo em que acreditava
  (a "sonda anti-misstype");
- dar ao dono do site, com poucas pessoas (cerca de 15), casos para ler um a um e melhorar o teste.

## Metas

- Ao concluir os módulos **MBTI**, **Eneagrama** e **Psicosofia**, antes do resultado, uma tela curta
  pergunta: "Antes de ver: qual tipo você achava que era?", com a lista de tipos e a opção "Não sei".
- O resultado mostra um cartão de comparação quando a pessoa declarou um tipo.
- A caixa de retorno já vem com o tipo declarado preenchido e marcado como "declarado antes do resultado".

## Fora do escopo

- Big Five: não tem tipo, não pergunta.
- Contestação, rasura no dossiê e leituras da comunidade (peças 2 e 3).
- Mostrar o tipo declarado no link de compartilhamento. Decisão do dono (21/12/2026): o palpite aparece
  **só no dossiê da própria pessoa**; a página pública `/r/…` não mostra o palpite nem o cartão de
  comparação, nem como opção.

## O que não pode acontecer (antimetas)

- O tipo declarado **nunca** muda a pontuação, as probabilidades ou os alertas de qualidade.
  As mesmas respostas continuam gerando o mesmo resultado, com ou sem declaração.
- Perguntar antes das perguntas do teste (influencia as respostas).
- Linguagem absoluta ("um INFP nunca responderia isso"). Cada resposta pesa um pouco.
- Enviar o tipo declarado para fora do navegador sem a pessoa clicar em "Enviar retorno".

## Abordagens consideradas

1. **Pergunta no fim do teste, antes do resultado — escolhida.** Guarda a crença sem contaminar as
   respostas nem ser contaminada pelo resultado.
2. Formulário único antes de todos os testes — descartada: influencia as respostas.
3. Perguntar no dossiê, depois do resultado — descartada: é o que já existe e vem contaminado.

Para o dono ficar sabendo das comparações, foi escolhido o caminho **pela caixa de retorno existente**
(a pessoa decide se envia), em vez de envio automático com consentimento novo.

## Como funciona

**A pergunta.** Depois da última resposta, "Concluir" abre a tela da pergunta; "Ver resultado" segue para
`/resultado`. Pular equivale a "Não sei".
- MBTI: os 16 tipos.
- Eneagrama: tipo 1–9; instinto opcional (autopreservação, social, sexual, ou "não sei").
- Psicosofia: as 24 ordens (ex.: VLFE), com uma linha explicando a notação.

**Guardado só no navegador**, junto do resultado do módulo, como `declared` (código do tipo, ou `null`
para "Não sei"). Resultados antigos sem o campo continuam válidos. Refazer o módulo substitui a declaração.
Valores fora da lista são descartados na leitura. Exportar/importar leva o campo.

**O cartão no resultado** (só quando há declaração):

> Você chegou achando que era **INFP**. Pelas suas respostas, INFP tem **8%** de chance.
> As respostas que mais pesaram contra INFP:
> · "Prefiro decidir pela lógica, mesmo que alguém se magoe" — você: concordo totalmente

- A chance vem do ranking que o site já calcula (Eneagrama: tipo; instinto em linha separada, se declarado).
- "Respostas que mais pesaram contra": até 3, as de maior peso contra o tipo declarado:
  - MBTI: itens dos eixos em que a letra declarada perde, mais inclinados para a letra oposta.
  - Eneagrama: itens do tipo declarado com nota baixa e itens do tipo vencedor com nota alta.
  - Psicosofia: itens em que a posição escolhida fica mais longe da posição declarada.
- Se o tipo declarado é o mais provável: "Você chegou achando X, e suas respostas concordam (p%)."

**Caixa de retorno.** O campo "qual tipo você acha que é" vem preenchido com o declarado, e o envio inclui
um sinal `declaradoAntes`. No banco, a tabela `feedback` ganha a coluna opcional `self_type_before`
(booleana), via migração; a API valida o novo campo.

## Testes

- Mesmas respostas, com e sem declaração → mesmo resultado (as quatro pontuações).
- Função das "respostas que mais pesaram contra": casos por módulo, incluindo declarado = vencedor.
- Leitura do armazenamento: declaração inválida descartada; resultado antigo sem o campo continua válido.
- API de retorno: aceita e valida `declaradoAntes`.

## Fica a critério de quem implementar

Texto exato da tela e do cartão, layout dentro do estilo do site, nome interno das funções.
