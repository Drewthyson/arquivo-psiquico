# Criar meu gato: gato personalizado no certificado

Aprovado em 22/12/2026.

## Intenção

A pessoa monta o próprio gato e ele entra no certificado no lugar do Gato Soquete. O pedido foi poder mudar orelhas,
olhos e cor dos olhos, cor do pelo, pelagem (bolinhas, listras) com cor própria, acessório e pose. A arte vem de um kit
vetorial feito pelo dono do site: 90 peças no mesmo quadro de 600 × 600, com cada cor em um canal separado.

## O que a pessoa vê

- No certificado, o botão "Criar meu gato" ("Editar meu gato" se já houver um) abre o editor. O certificado continua à
  vista e muda a cada escolha. No celular ele fica preso no topo enquanto o editor rola.
- Aba **Pelo**: lisa, listras, bolinhas, malhado, máscara. Cores: pelo, desenho, segunda mancha (só no malhado) e partes claras.
- Aba **Rosto**: 4 orelhas, 5 olhos, 4 bocas. Cor dos olhos, com a opção "Olhos de cores diferentes".
- Aba **Pose e acessórios**: 4 poses, 4 acessórios de pescoço e 4 de rosto (ou nenhum), com cor do tecido e do metal.
- Cada opção é uma miniatura do gato atual com aquela peça. Cada cor tem uma paleta pronta e "Outra cor".
- "Sortear", "Voltar ao original" e "Pronto".

## Regras

- Sem personalizar, o certificado continua com a ilustração atual. O editor abre no "Soquete" do kit.
- "Voltar ao original" traz a ilustração de volta. Abrir o editor de novo na mesma visita recupera o último gato.
- O gato fica só no navegador (`arquivo-psiquico:v2:x:avatar`), nunca vai para o servidor, o link ou o arquivo exportado.
  "Apagar tudo deste navegador" apaga o gato. Dado inválido volta ao padrão, campo por campo.
- No `/exemplo` o editor funciona, mas não lê nem grava nada.
- Só aparecem os seletores de cor das peças em uso.
- As peças são carregadas apenas quando há um gato personalizado ou o editor é aberto.
- O PNG baixado é sempre o da última escolha.

## Ajustes no kit

- No aceno, a pata cobre o curativo: nessa pose ele vai para a outra bochecha.
- Máscara quase preta esconde o olho piscando: o preto sai da paleta da máscara, e trocar para máscara com o preto da
  paleta passa o desenho para chocolate. Uma cor escolhida em "Outra cor" não é alterada.

## Fora do escopo

Perguntas, cálculos, liberação do certificado, link compartilhado, imagem-resumo, cor do círculo de fundo e cor das almofadinhas.

## Caminhos considerados

- **Vetores do kit montados no navegador (escolhido):** qualquer cor, leve e nada sai do aparelho.
- PNGs do kit: cor fixa. Imagem gerada no servidor: mandaria a escolha para fora do aparelho.
- Gato desenhado por mim em vetor: chegou a ter rascunho; o kit o substituiu.
