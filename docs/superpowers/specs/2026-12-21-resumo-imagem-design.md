# Resumo em imagem — design curto

**Intenção:** um resumo de todos os resultados numa imagem só, para mandar no WhatsApp ou postar,
em vez do PDF longo da impressão. Aprovado como proposto ("pode seguir").

**Objetivos**
- Botão "Baixar imagem do resumo" no dossiê, ao lado do PDF (o PDF continua).
- Imagem PNG vertical 1080×1350 gerada **no navegador** (nada vai ao servidor, funciona sem banco).
- O botão sempre baixa o arquivo, em qualquer aparelho (mudança pedida em 22/12/2026; antes podia abrir o compartilhar).

**Conteúdo (só módulos feitos, nesta ordem):**
- MBTI: tipo (ou o código com "x" se inconclusivo) + chance do 1º.
- Eneagrama: "Tipo N" + chance.
- Psicosofia: a ordem + chance.
- Big Five: `O98 C63 E18 A78 N25` (como `resultCode`) e a linha SLOAN; com "x", as 2 primeiras
  possibilidades com %.
- A primeira tensão da comunidade (peça 3), se houver, com "(leitura da comunidade)".
- Sempre: "Teste de autoconhecimento, não diagnóstico." e o endereço do site.
- Nunca: respostas, nome, data, palpite declarado, motivo.

**Não-objetivos:** imagem no link compartilhado `/r/[id]`; rasura da peça 2 (entra quando a peça 2
existir); escolher formato/tema.

**Abordagens**
| | Abordagem | Troca | |
|-|-|-|-|
| 1 | SVG montado em texto → desenhado num canvas → PNG, tudo no navegador | sem dependência nova, privado; fontes do sistema | **escolhida** |
| 2 | `next/og` (ImageResponse) numa rota do servidor | fontes melhores; exige mandar os resultados ao servidor | |
| 3 | Biblioteca de "print da tela" (html2canvas) | dependência nova, resultado depende da tela | |

**Regras:** chances com `chanceText` (sem 0%/100%); texto escapado para SVG; cores do site
(fundo papel, tinta escura); cabe em 375px de tela o botão; erro ao gerar → aviso curto, sem quebrar.

**Deixado para quem constrói:** tipografia exata, espaçamentos, nome do arquivo
(`arquivo-psiquico-resumo.png`).
