# Identidade Gato Soquete — design

**Situação:** caminho aprovado na conversa ("Seguir esse caminho"); este documento aguarda aprovação final.

## Intenção
Deixar o site mais bonito, visual e gostoso de usar, com animações nos botões e nas telas, aplicando a
identidade Gato Soquete feita pelo dono do projeto. O visual vem do protótipo; perguntas, cálculos, fichas e
privacidade continuam sendo os do site atual.

Fonte visual: kit `gato-soquete-kit.zip` (protótipo em `gato-soquete-acervo.silveryglint16.chatgpt.site`):
`marca.css` (cores, sombras, tempos), `site.css` (telas), `art.js` (ícones, símbolos dos testes, marcas da capa),
`cartao.js` (certificado), `simbolo.svg` e `gato-soquete.png`. O kit é dado de entrada: copiar só o necessário.

## Objetivos
- As telas do site ficam reconhecíveis como as do protótipo, no computador e no celular.
- Início curto: capa e os quatro testes. O acervo ganha página própria.
- Menu inteiro acessível no celular.
- Momentos de recompensa: resultado revelado e certificado carimbado.
- Tudo utilizável por teclado, leitor de tela e com movimento reduzido.

## Não-objetivos
- Mudar perguntas, pontuação, `version` dos módulos, textos das fichas, banco ou rotas de API.
- Usar as 17 perguntas ou o `model.js` do protótipo.
- Página pública do guia visual; troca do endereço do site; Tailwind, shadcn, Zod ou node-canvas.
- Certificado no link compartilhado `/r/[id]` ou verificável.

## O que seria um fracasso
- Perder resultados ou progresso já salvos no navegador de alguém.
- Esconder incerteza: empate ou resultado inconclusivo aparecer como certeza, inclusive no certificado.
- Animação que atrase a resposta ou altere o tempo medido por pergunta (ele alimenta o alerta de pressa).

## Abordagens
| | Abordagem | Troca | |
|-|-|-|-|
| 1 | Trocar só cores e fontes | rápida; telas não ficam como as do protótipo | |
| 2 | Refazer as telas sobre a lógica atual | mais trabalho; mantém tudo o que funciona | **escolhida** |
| 3 | Publicar o protótipo no lugar do site | perde perguntas reais, cálculos, 97 fichas e links | |

## Marca
- **Gato Soquete** é a marca (topo, rodapé, ícone da aba, título das páginas). **Arquivo Psíquico** é o nome do
  produto: linha acima do título da capa, certificado e descrição. Título padrão: `Página · Gato Soquete`.
- `SITE.name` continua "Arquivo Psíquico"; entra `SITE.brand = 'Gato Soquete'`.
- **Não mudam:** prefixo de armazenamento `arquivo-psiquico:v2:`, campo `app` do arquivo exportado e nomes dos
  arquivos exportados.
- O gato inteiro aparece só na capa, no certificado e no exemplo. Nas perguntas, só o símbolo do teste.

## Cores, fontes e formas
| Papel | Claro | Escuro (proposta) |
|-|-|-|
| Fundo | `#FFF9EF` | `#1A1716` |
| Superfície de cartão | `#FFFEFA` | `#26211F` |
| Texto e contorno | `#201C1B` | `#FFF9EF` |
| Texto secundário | `#574F4A` | `#CFC5BA` |
| Sombra dura | `#201C1B` | `#000000` |
| Trilho de progresso | `#E3DBCF` | `#453D39` |

- Laranja `#FF752D`, lilás `#C2AEFA`, amarelo `#FFD467` e menta `#95D9BC` são iguais nos dois modos e sempre
  recebem texto `#201C1B`. Nunca são cor de letra no claro. O destaque rosa em texto vira sublinhado laranja.
- O modo segue o sistema, como hoje. Erros mantêm um vermelho legível; é a única cor fora da paleta.
- Cor por sistema: Big Five lilás, MBTI laranja, Eneagrama amarelo, Psicosofia menta. Socionics e Signos usam
  areia `#E3DBCF`, sem símbolo novo.
- Selos: A menta, B lilás, C amarelo, D areia, E só contorno. A letra e o texto do selo sempre aparecem.
- Fraunces Bold (títulos), DM Sans (texto e botões), DM Mono (contagens e códigos), via `next/font`.
- Contorno de 2 px, raio de 12–16 px, sombra dura de 3×4 px. Uma só ação laranja por etapa.

## Telas
**Topo.** Símbolo e "Gato Soquete"; Início, Testes, Acervo, Metodologia; botão "Meu dossiê". Até 910 px os links
viram um menu que abre por botão, fecha com Esc, clique fora ou troca de página, e informa `aria-expanded`.
Glossário, Fontes, Leituras, Privacidade e Signo solar ficam no rodapé, com os avisos legais atuais.

**Início (`/`).** Capa do protótipo: "Como você funciona?", frase curta, botão principal e "Ver exemplo". O botão
diz "Começar testes", "Continuar testes" ou "Ver meu dossiê" conforme o progresso. Abaixo, os quatro testes com
símbolo, selo, número real de perguntas, minutos, estado e "N de 4 concluídos". Aviso curto de que não é diagnóstico.

```
[gato] Gato Soquete   Início Testes Acervo Metodologia   [Meu dossiê]
//// ARQUIVO PSÍQUICO                         ✦   ( gato no
Como você funciona?                                disco lilás )
[Começar testes]  Ver exemplo
-----------------------------------------------------------------
Testes de personalidade                    1 de 4 concluídos ▰▱▱▱
[Big Five ✓] [MBTI 12/32] [Eneagrama] [Psicosofia]
```

"Por onde começar", "O que esta edição faz diferente" e "Como ler os selos" vão inteiros para `/metodologia`.

**Acervo (`/acervo`, nova).** Busca, sistemas em pílulas, selos (A–E) em seletor, contagem, "Limpar filtros" e as
97 fichas de 24 em 24. O endereço antigo `/#acervo` leva para `/acervo`. Links internos e sitemap são atualizados.

**Testes (`/teste`).** Os mesmos cartões do início, com o "Antes de começar" atual.

**Perguntas (`/teste/[modulo]`).** Símbolo, nome e "Pausar"; barra laranja; uma ficha com pergunta, opções, "Voltar" e
"Próxima". Mantém os três formatos atuais (duas frases com escala de 4, concordância de 5, escolha de 4), avanço
automático após 260 ms, atalhos, retomada, avisos e o palpite final. A lista numerada de perguntas fica recolhida
em "Ver todas as perguntas". Em 390×844, as opções da primeira pergunta de Big Five, MBTI e Eneagrama cabem na
tela sem rolar; para isso, as instruções ficam recolhíveis.

**Dossiê (`/resultado`).** Certificado no alto (ou quanto falta para liberá-lo), depois um cartão por teste, com todo
o conteúdo atual: probabilidades, eixos, empates, alertas, contestação, leituras, comparação, link, retorno,
exportar, imagem-resumo e impressão. O resumo em imagem recebe as cores novas e o mesmo conteúdo.

**Certificado.** Liberado com os quatro resultados salvos. PNG 1600×1040 feito no navegador, seguindo `cartao.js`.
- Apelido opcional, até 28 caracteres, nunca salvo nem enviado; vazio vira "Gato anônimo".
- "Ocultar resultados" remove os quatro resultados da imagem e da descrição acessível.
- Data: a do teste concluído por último. Rodapé: "ARQUIVO PSÍQUICO · ED. #02" e "USO EDUCATIVO".
- MBTI inconclusivo mostra o código com "x"; Eneagrama inconclusivo, "Tipo 5 ou 6?"; Psicosofia inconclusiva,
  "LVEF?"; Big Five, o código dos cinco fatores. Se a pessoa marcou outra leitura, vale a escolha, com "escolha sua".
- Baixar PNG, com aviso curto se falhar; o dossiê continua funcionando.
- Ao concluir o quarto teste pela primeira vez, a pessoa vai para `/resultado#certificado`; nas demais, vai para o
  resultado do teste, como hoje.

**Exemplo (`/exemplo`, nova).** Dossiê fictício calculado pelo motor real a partir de respostas fixas, com certificado
marcado "EXEMPLO FICTÍCIO". Não lê nem grava nada do visitante e fica fora dos buscadores.

**Demais páginas** (fichas, metodologia, glossário, fontes, leituras, privacidade, signo, revisão, link
compartilhado, erros): mesmo conteúdo, visual novo.

## Movimento
| Onde | O quê | Como |
|-|-|-|
| Botões e cartões | sobem ao passar o mouse, afundam ao clicar, 120 ms | CSS |
| Resposta escolhida | fundo laranja suave | CSS |
| Nova pergunta | entra em 180 ms, sem animação de saída | CSS |
| Resultado | barras crescem uma vez | CSS |
| Capa | gato e marcas entram em sequência | Motion |
| Certificado | carimbo de 340 ms | Motion |
| Acervo | fichas se reorganizam ao filtrar | Motion |

Motion é a única dependência nova, carregada de forma enxuta e só nessas telas. Com movimento reduzido, tudo
aparece direto no estado final. O conteúdo da capa é legível antes de o JavaScript carregar.

## Restrições
- Next.js 16 e React 19; nada novo sai do navegador; o site continua funcionando sem banco.
- Contraste mínimo de 4,5 em texto, nos dois modos. Foco sempre visível.
- O gato (1,7 MB no kit) é servido em versão leve; a capa não carrega o PNG original.
- Os 224 testes atuais continuam passando; os que conferem cores ou textos trocados são atualizados, não removidos.

## Ordem de entrega
Cada etapa deixa o site funcionando:
1. Base: cores, fontes, botões, topo, rodapé e páginas de texto.
2. Início, acervo e testes.
3. Perguntas.
4. Dossiê e imagem-resumo.
5. Certificado, exemplo e animações com Motion.

## Como conferir
Testes automáticos para: textos do certificado (empates, escolha, ocultar, apelido), regra de liberação, estado do
botão principal e exemplo. Conferência no navegador em 390 e 1280 px, claro e escuro, com movimento reduzido, e com
resultados salvos pela versão atual.

## Deixado para quem constrói
Divisão dos componentes e do CSS, espaçamentos, textos curtos de apoio, formato do gato otimizado e ajustes finos
do escuro, desde que o contraste seja mantido.
