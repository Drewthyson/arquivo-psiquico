# Contestação + rasura (peça 2) — design

## Intenção

Quem lê o próprio resultado e não se reconhece numa parte dele precisa de um caminho honesto
para dizer isso, sem que o site volte ao erro do site original (empurrar a pessoa para o tipo que
ela quer). A ordem é: **primeiro rever as respostas**, porque o resultado vem delas; **só depois**,
como último recurso, deixar a pessoa marcar outro tipo — e mesmo assim o oficial continua visível,
riscado, ao lado da escolha dela.

Sucesso: a pessoa entende *por que* tirou aquele resultado, consegue corrigir respostas que
marcou mal, e, se ainda discordar, registra a própria leitura sem apagar a do teste. O site, com
permissão, aprende onde as perguntas falham.

## Objetivos

- Contestar **uma parte** de um resultado, não o dossiê inteiro.
- Rever as respostas que mais empurraram para aquela parte, com prévia do novo cálculo antes de salvar.
- Último recurso: escolher outro tipo (vizinhos primeiro, lista completa disponível) → rasura.
- Rasura visível no dossiê e no link de compartilhamento.
- Estatística anônima e opcional das contestações.

## Não-objetivos

- Big Five: não tem "tipo" para contestar (o SLOAN é derivado e já mostra as possibilidades).
- Mudar links já criados: o link é uma cópia; a rasura só aparece em links criados depois.
- Reaproveitar o componente do questionário (`Quiz.tsx`): ele tem cronômetro, ordem sorteada e
  avanço automático; a revisão é uma tela nova.
- Curar leituras novas a partir das estatísticas (isso é trabalho humano, depois).

## Anti-objetivos (seria fracasso mesmo funcionando)

- O resultado oficial muda sem a pessoa apertar "Salvar revisão".
- A escolha manual aparece como se fosse resultado do teste (sem o oficial riscado do lado).
- Alguém que abre o link não percebe que houve revisão ou escolha manual.
- O motivo escrito pela pessoa sai do navegador dela.
- Dado de contestação enviado sem a caixa marcada.

## Decisões do dono do projeto (como decididas)

1. **Revisão com prévia (C):** mudar respostas mostra "Com essas mudanças: X"; a pessoa escolhe
   **Salvar revisão** (o novo cálculo vira o oficial, com marca "N respostas revisadas") ou **Descartar**.
2. **Escolha livre, vizinhos primeiro:** no último recurso aparecem os vizinhos com chance, depois
   as leituras da comunidade da peça 3, depois "outro tipo…" com a lista completa.
3. **Estatística anônima e opcional:** caixa desmarcada "Enviar anonimamente para melhorar o teste";
   vai só módulo, oficial, escolhido e nº de respostas revisadas. Nunca o motivo.
4. **Página própria** para a revisão (não painel no dossiê, não questionário em modo revisão).

## Abordagens consideradas

| | Abordagem | Troca | |
|-|-|-|-|
| 1 | Página própria `/revisar/[modulo]?parte=…` | Rota nova; tela focada, boa no celular, testável sozinha | **escolhida** |
| 2 | Painel dentro do dossiê | Sem sair da página; dossiê pesado, difícil voltar ao ponto certo | |
| 3 | Questionário em "modo revisão" | Reaproveita mais; risco de quebrar o teste normal | |

## O que se contesta (partes)

| Módulo | Parte | `parte` na URL | Respostas consideradas |
|-|-|-|-|
| MBTI | uma letra | `EI`, `SN`, `TF`, `JP` | só as perguntas daquele eixo |
| Eneagrama | tipo | `tipo` | todas as de tipo (as do tipo oficial pesam a favor; as de outros, contra) |
| Eneagrama | instinto | `instinto` | só as de instinto |
| Psicosofia | a ordem | `ordem` | todas |

Parte inválida ou módulo sem resultado → a página mostra aviso e link de volta ao dossiê (sem erro).

## Fluxo

1. **Dossiê:** em cada resultado contestável, botão discreto **"Não me reconheço nisso"**. No MBTI
   abre uma escolha da letra ("Qual letra não bate? I · N · T · P"); nos outros vai direto.
2. **`/revisar/[modulo]?parte=…`:**
   - Cabeçalho: "Você tirou **I** (71%)". Texto curto: "Seu resultado vem das suas respostas.
     Estas foram as que mais empurraram para ele. Mude só o que você marcou mal."
   - Lista das **até 6 respostas que mais empurraram** para a parte contestada (o inverso da conta
     de "pesaram contra" que o cartão do palpite já faz em `src/lib/declared.ts`), cada uma
     editável com as mesmas opções do teste. Link "ver todas desse grupo" mostra o restante
     da parte (MBTI: o eixo; Eneagrama tipo: todas as de tipo; instinto: as de instinto; AP: todas).
   - **Prévia ao vivo** quando algo muda: "Com essas mudanças: **ESTP 58%** (antes ISTP 71%)" —
     sempre o resultado inteiro do módulo, recalculado com as respostas editadas (mesmo motor,
     mesma semente derivada das respostas).
   - Botões: **Salvar revisão** (só ativo se algo mudou) · **Descartar** · **Ainda não me reconheço**.
3. **Salvar revisão:** grava as respostas novas, recalcula, marca `revised`, volta ao dossiê no módulo.
   Se havia uma escolha manual nesse módulo, ela continua (a pessoa pode desfazer), exceto se
   o novo oficial ficar igual a ela (ver "Escolha igual ao oficial").
4. **Ainda não me reconheço** (último recurso, na mesma página, abaixo):
   - "Seus vizinhos pelas respostas" com chance (MBTI: tipos que trocam a letra contestada,
     ordenados pela chance; Eneagrama: tipos/instintos; AP: ordens).
   - Leituras da comunidade (peça 3) que tocam o resultado oficial ou os vizinhos.
   - "Outro tipo…" abre a lista completa de códigos válidos do módulo.
   - Campo opcional "Por que (só você vê)" até 200 caracteres.
   - Caixa desmarcada "Enviar anonimamente para melhorar o teste".
   - Botão **Marcar como minha leitura** → grava a escolha, volta ao dossiê.
   - Se a prévia não salva tinha mudanças, elas são descartadas (avisar no botão).

## Como aparece

**Dossiê (módulo com escolha):**

```
~~ISTP~~  INTP · escolha sua
Oficial pelas respostas: ISTP 71% · 3 respostas revisadas
"Porque eu ..." (só você vê)          [voltar ao oficial]
```

- O oficial continua legível sob o risco. "voltar ao oficial" remove a escolha (sem confirmação
  dupla; é reversível marcando de novo).
- Marca "N respostas revisadas" aparece também sem escolha manual.
- Cartão de tensões (peça 3) continua usando o **oficial**. Se há escolha, uma linha à parte:
  "Com a sua escolha (INTP), a comunidade diz…" com as leituras que batem para a combinação
  com a escolha (reuso de `leiturasFor` trocando aquele sistema).
- Cartão do palpite (peça 1) não muda.

**Link de compartilhamento (`/r/[id]`):** mesmo visual da rasura, sem o motivo, com
"escolha da pessoa" e "N respostas revisadas". Links criados antes não mudam.

## Dados

**No navegador (`StoredResult`), campos novos opcionais:**

- `revised?: { count: number; at: string }` — `count` = nº de perguntas cuja resposta difere da
  primeira resposta registrada; acumula por pergunta, não por salvamento (mudar e desmudar volta
  a contar 0). Para isso guarda-se `firstAnswers?: Answers` na primeira revisão.
- `choice?: { part: string; code: string; reason?: string; at: string }` — **uma escolha por
  módulo, sempre com o código completo** do módulo *(decisão do construtor do design)*:
  - MBTI: `code` = tipo de 4 letras (ex.: INTP); `part` = a letra contestada por último.
  - Eneagrama: `code` = instinto + tipo, no formato de `ENNEA_CODES` de `declared.ts` (ex.: `sx5`).
    Contestar o **tipo** troca só o número; contestar o **instinto** troca só o instinto. A base é
    a escolha que já existe, ou o oficial se não houver (ex.: oficial `sp8`, escolha de tipo 7 →
    `sp7`; depois instinto sx → `sx7`). A rasura risca o código inteiro.
  - Psicosofia: `code` = a ordem (ex.: VLEF).
- **Escolha igual ao oficial:** se uma revisão salva faz o oficial ficar igual à escolha, a escolha
  é apagada e o dossiê avisa "Sua revisão chegou no tipo que você tinha escolhido." Marcar uma
  escolha igual ao oficial não é possível (o oficial não aparece como opção).
- Validação ao carregar (como `declared`): código inválido, parte inválida ou motivo > 200 →
  campo descartado, nunca quebra a página. Exportar/importar dossiê leva esses campos.
- Refazer o módulo apaga `revised`, `firstAnswers` e `choice` (é um resultado novo).
- **Qualidade:** recalculada normalmente com as respostas revisadas (como `loadVerifiedResults`
  já faz a cada carga). Nas perguntas revisadas, `times` ficam como estavam e `picks` passa a ser
  a posição da opção na tela de revisão (que mostra as opções na ordem natural).
- **Link desatualizado:** a assinatura usada pelo `ShareBox` para saber se o link está em dia passa
  a incluir `revised.at` e `choice.at`, para que ele ofereça criar um link novo depois de uma
  revisão ou escolha. `completedAt` não muda (a data "Concluído em" continua a do teste).

**No link (tabela `results`):** coluna nova `choices jsonb` (idempotente, `add column if not exists`):
`{ [modulo]: { revised: number, choice: { part, code } | null } }`, presente só para módulos com
revisão ou escolha. O servidor valida módulo, parte e código contra as listas válidas, limita
`revised` a 0…nº de perguntas do módulo, e **nunca** aceita/grava `reason`. As respostas originais
(`firstAnswers`) **não são enviadas** *(decisão do construtor do design)*: o servidor não teria como
provar a contagem de qualquer forma (a pessoa poderia refazer o teste), e mandar respostas antigas
iria contra a regra de só guardar respostas com consentimento. A contagem é declarada pelo
navegador e o link diz "N respostas revisadas", não mais que isso. Respostas enviadas já são as
revisadas (o servidor recalcula tudo como hoje).

**Estatística (tabela nova `contests`):** `id`, `created_at`, `module`, `part`, `official_code`,
`chosen_code`, `revised_count`, `app_version`. Mesmo padrão da `feedback`: RLS ligado sem
políticas, só o servidor escreve; rota `POST /api/contests` com mesma origem, limite de taxa e
validação. O servidor não recebe respostas nessa rota, então não recalcula nada:
valida que ambos são códigos válidos e diferentes. Sem identificador de pessoa, sem motivo.

## Restrições

- Next.js 16 App Router, React 19, TypeScript; testes vitest (ambiente node).
- Nada de texto ou estatística mudando o resultado sem ação explícita.
- Português claro, sem jargão; avisos curtos.
- Funciona sem banco (local sem `.env.local`): revisão e escolha funcionam; envio anônimo e
  rasura no link mostram o aviso de "salvamento online ainda não ativado" que já existe.
- Largura de 375px sem rolagem horizontal.

## Deixado para quem constrói

- Visual exato da rasura (classe CSS) dentro do estilo atual.
- Texto final dos botões e avisos, dentro do sentido acima.
- Como a lista "outro tipo…" é exibida (select ou grade), desde que funcione no celular.
- Organização dos arquivos (`src/lib/contest.ts` para a lógica pura é a sugestão).
