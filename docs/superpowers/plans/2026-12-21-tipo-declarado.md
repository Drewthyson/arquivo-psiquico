# Tipo declarado antes do resultado — plano de implementação

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** No fim dos módulos MBTI, Eneagrama e Psicosofia, perguntar qual tipo a pessoa achava que era antes de mostrar o resultado, e mostrar no dossiê uma comparação que nunca altera o resultado.

**Architecture:** Um módulo puro novo (`src/lib/declared.ts`) valida o palpite e calcula a comparação a partir do resultado guardado. O palpite fica no navegador, como campo opcional `declared` do resultado guardado. O questionário ganha um passo final, o dossiê ganha um cartão, e a caixa de retorno envia o palpite com uma marca de "declarado antes".

**Tech Stack:** Next.js 16 (App Router), React 19, TypeScript, vitest 5, Supabase (Postgres).

**Spec:** `docs/superpowers/specs/2026-12-21-tipo-declarado-design.md`

## Global Constraints

- O palpite **nunca** muda pontuação, probabilidades ou alertas de qualidade.
- Só MBTI, Eneagrama e Psicosofia. Big Five não pergunta.
- O palpite aparece **só no dossiê da própria pessoa**: a página pública `/r/…` não mostra palpite nem cartão.
- Nada de linguagem absoluta ("nunca", "impossível") nos textos.
- O palpite só sai do navegador quando a pessoa clica em "Enviar retorno".
- Textos fixos do design:
  - pergunta: "Antes de ver: qual tipo você achava que era?"
  - opção: "Não sei"
  - cartão: "Você chegou achando que era **X**. Pelas suas respostas, X tem **p%** de chance."
  - lista: "As respostas que mais pesaram contra X:"
  - quando concorda: "Você chegou achando X, e suas respostas concordam (p%)."
- Porcentagens: `Math.round(p * 100)`.
- Comandos: `export PATH="/c/Program Files/nodejs:$PATH"` antes de `npx`; testes com `npx vitest run`; tipos com `npx tsc --noEmit -p .`; build com `npx next build`.

## Review Focus

1. **Resultado antigo, salvo antes desta mudança (sem `declared`):** continua aparecendo normalmente, sem cartão. → teste na Task 1.
2. **`declared` adulterado no navegador** (ex.: "XXXX", ou um código de MBTI no resultado da Psicosofia): ignorado sem erro, e o resultado continua válido. → teste na Task 1.
3. **Refazer o módulo:** o palpite antigo não pode sobrar no resultado novo. → teste na Task 1.
4. **Link de compartilhamento:** o palpite nunca vai para o servidor nem aparece em `/r/…`. → testes na Task 4.
5. **Pessoa apaga ou edita o palpite preenchido na caixa de retorno:** a marca "declarado antes" só vai `true` se o texto enviado for igual ao palpite. → teste na Task 5.

---

### Task 1: Palpite guardado e validado

**Files:**
- Create: `src/lib/declared.ts`
- Modify: `src/lib/types.ts` (campo em `StoredResult`)
- Modify: `src/lib/storage.ts` (`loadResults`, `loadVerifiedResults`, `importResults`, nova `saveDeclared`)
- Test: `tests/declared.test.ts` (novo)

**Interfaces:**
- Produces:
  - `StoredResult.declared?: string | null`. Ausente = nunca perguntado; `null` = "Não sei".
  - `DECLARABLE: readonly ModuleId[] = ['mbti', 'eneagrama', 'ap']` e `isDeclarable(id: ModuleId): boolean`.
  - `declaredOptions(id: ModuleId): string[]`:
    - MBTI: os 16 códigos, como em `scoreMbti().ranking`.
    - Eneagrama: `'1'`…`'9'` e, com instinto, `'sp4'`, `'so4'`, `'sx4'`… (mesmo formato de `EnneaSummary.subtype.code`).
    - Psicosofia: as 24 ordens de `apCode`.
    - Big Five: `[]`.
  - `sanitizeDeclared(id: ModuleId, v: unknown): string | null | undefined`. Devolve o código se ele estiver em `declaredOptions(id)`, `null` se `v === null`, e `undefined` em qualquer outro caso.
  - `declaredLabel(id: ModuleId, code: string): string`. MBTI e Psicosofia devolvem o código; Eneagrama devolve `'Tipo 4'` ou `'Tipo 4 · sx'`.
  - `saveDeclared(module: ModuleId, declared: string | null): boolean` em `storage.ts`. Grava no resultado guardado do módulo; devolve `false` se não houver resultado ou se o valor for inválido.

- [ ] **Step 1: Escrever os testes que falham** em `tests/declared.test.ts`:
  - `declaredOptions`: 16 itens no MBTI, 9 + 27 no Eneagrama, 24 na Psicosofia, 0 no Big Five.
  - `sanitizeDeclared('mbti', 'INFP') === 'INFP'`; `sanitizeDeclared('ap', 'INFP') === undefined`; `sanitizeDeclared('eneagrama', 'sx4') === 'sx4'`; `sanitizeDeclared('mbti', null) === null`; `sanitizeDeclared('mbti', 'XXXX') === undefined`; `sanitizeDeclared('bigfive', 'O') === undefined`.
  - Armazenamento, com um `localStorage` em memória: `vi.stubGlobal('window', { localStorage })`, um objeto com `getItem`, `setItem`, `removeItem`, `key` e `length`, criado antes do `await import('../src/lib/storage')`.
    - (Review Focus 1) Resultado salvo sem `declared` → `loadVerifiedResults().mbti` existe e `declared` é `undefined`.
    - `saveDeclared('mbti', 'INFP')` → `loadVerifiedResults().mbti.declared === 'INFP'`; `saveDeclared('mbti', 'VLFE') === false`.
    - (Review Focus 2) Escrever direto no `localStorage` um resultado com `declared: 'XXXX'` → `loadVerifiedResults().mbti` existe e `declared === undefined`.
    - (Review Focus 3) Depois de `saveDeclared('mbti', 'INFP')`, `completeModule` com novas respostas → `declared === undefined`.
    - O palpite não muda nada no resultado: o `summary` e o `quality` com e sem `saveDeclared` são iguais (`toEqual`).
- [ ] **Step 2: Rodar e ver falhar:** `npx vitest run tests/declared.test.ts`. Esperado: FAIL (módulo `declared` não existe).
- [ ] **Step 3: Implementar.** `declared.ts` com as funções acima. No `storage.ts`:
  - `loadVerifiedResults` e `importResults` copiam `declared` passando por `sanitizeDeclared`. Quando o valor é `undefined`, o campo fica de fora, e o resultado nunca é descartado por causa dele.
  - `completeModule` continua criando o resultado sem `declared`.
- [ ] **Step 4: Rodar e ver passar:** `npx vitest run`. Esperado: tudo PASS, incluindo os 43 testes anteriores.
- [ ] **Step 5: Commit:** `git add src/lib/declared.ts src/lib/types.ts src/lib/storage.ts tests/declared.test.ts && git commit -m "Palpite de tipo guardado e validado no navegador"`

### Task 2: Comparação entre palpite e resultado

**Files:**
- Modify: `src/lib/declared.ts`
- Test: `tests/declared.test.ts`

**Interfaces:**
- Consumes: `sanitizeDeclared`, `declaredLabel` (Task 1); `MBTI_QUESTIONS`, `MBTI_VALUES`, `ENNEA_QUESTIONS`, `AP_QUESTIONS`, `positionsOf`, `LIKERT_LABELS`.
- Produces:
  - `interface AgainstItem { id: string; text: string; answer: string }`
  - `interface DeclaredComparison { module: ModuleId; code: string; label: string; p: number; agrees: boolean; instinct?: { inst: Instinct; p: number }; against: AgainstItem[] }`
  - `declaredComparison(r: StoredResult): DeclaredComparison | null`. Devolve `null` quando `declared` é `null` ou `undefined`, ou quando o módulo não é declarável.

**Regras:**
- **Probabilidade:**
  - MBTI e Psicosofia: `summary.ranking`.
  - Eneagrama: `summary.types` (o tipo do palpite) e `summary.instincts` (o instinto, se houver).
- **`agrees`:** o tipo do palpite é `summary.top`. No Eneagrama, compara só o número do tipo. Quando `agrees` é verdadeiro, `against` fica vazio.
- **`against`:** até 3 itens, por peso decrescente, só com peso > 0; empate desfeito pela ordem do questionário.
  - **MBTI:** só os eixos em que a letra do palpite não é `axis.letter`. Peso = `MBTI_VALUES[resposta]`, com sinal trocado se a letra do palpite for a 1ª do eixo. `text` = a frase escolhida (`a` se a resposta for 0 ou 1, `b` se for 2 ou 3). `answer` = `'com certeza'` (0 ou 3) ou `'mais para esta'` (1 ou 2).
  - **Eneagrama:** itens do tipo do palpite pesam `3 − resposta`; itens de `summary.top` pesam `resposta − 3`. `text` = texto do item; `answer` = `LIKERT_LABELS[resposta − 1]`.
  - **Psicosofia:** peso = `|resposta − posição do aspecto no palpite|`. `text` = `prompt`; `answer` = `options[resposta − 1]`.

- [ ] **Step 1: Escrever os testes que falham**, gerando respostas extremas a partir das listas de perguntas:
  - MBTI todo "com certeza A" (resposta 0) → `top` é `ESTJ`. Com palpite `INFP`: `agrees === false`, `against.length === 3` e todo `against[i].answer === 'com certeza'`. Com palpite `ESTJ`: `agrees === true` e `against` vazio.
  - Eneagrama com itens do tipo 8 em 5 e o resto em 1. Com palpite `'4'`: `agrees === false`, e os 3 itens têm `answer === LIKERT_LABELS[0]` ou `LIKERT_LABELS[4]`. Com palpite `'sx8'`: `agrees === true` e `instinct.inst === 'sx'`.
  - Psicosofia com todas as respostas na posição 1 e palpite `'FELV'` → `against` tem no máximo 3 itens, nenhum deles do aspecto F (peso 0), e todos com `answer === options[0]` do item.
  - `declared: null` → `declaredComparison(...) === null`. Resultado de Big Five → `null`.
  - Chamar `declaredComparison` não muda o objeto de entrada (`structuredClone` antes, `toEqual` depois).
- [ ] **Step 2: Rodar e ver falhar:** `npx vitest run tests/declared.test.ts`. Esperado: FAIL (`declaredComparison` não existe).
- [ ] **Step 3: Implementar `declaredComparison`** seguindo as regras acima.
- [ ] **Step 4: Rodar e ver passar:** `npx vitest run`. Esperado: PASS.
- [ ] **Step 5: Commit:** `git commit -am "Comparação entre palpite e resultado"`

### Task 3: Pergunta no fim do questionário

**Files:**
- Create: `src/components/DeclareStep.tsx`
- Modify: `src/components/Quiz.tsx` (função `finish`)

**Interfaces:**
- Consumes: `isDeclarable`, `declaredOptions`, `declaredLabel` (Task 1); `saveDeclared` (Task 1).
- Produces: `DeclareStep({ moduleId, onDone }: { moduleId: ModuleId; onDone: (declared: string | null) => void })`.

**Comportamento:**
- Em `finish`, `completeModule(progress)` continua salvando o resultado primeiro.
- Se `isDeclarable(moduleId)`, o Quiz troca para o passo de declaração em vez de navegar. Se não for, navega como hoje.
- `onDone(valor)` chama `saveDeclared` e depois `router.push('/resultado#' + moduleId)`.
- Fechar a aba nesse passo deixa o resultado salvo sem palpite.
- O passo mostra:
  - título "Antes de ver: qual tipo você achava que era?";
  - os botões de `declaredOptions`;
  - no Eneagrama, o tipo de 1 a 9 primeiro e depois o instinto, opcional, como autopreservação, social, sexual ou "não sei";
  - na Psicosofia, uma linha explicando a notação: "As letras são Vontade, Lógica, Emoção e Física, da 1ª à 4ª posição.";
  - o botão "Não sei" (envia `null`) e o botão "Ver resultado", que fica desabilitado até haver escolha ou "Não sei".
- O layout segue as classes existentes (`.question`, `.btn`, `.quiz-nav`).

- [ ] **Step 1: Implementar `DeclareStep` e a mudança no `finish`.**
- [ ] **Step 2: Conferir tipos e testes:** `npx tsc --noEmit -p .` sem erros; `npx vitest run` PASS.
- [ ] **Step 3: Conferir no navegador** (build + `preview_start` "arquivo-psiquico"):
  - No MBTI, responder tudo, concluir, ver o passo, escolher INFP e chegar a `/resultado#mbti`. No navegador, `JSON.parse(localStorage['arquivo-psiquico:v2:results']).mbti.declared === 'INFP'`.
  - Para ir rápido, gravar o progresso direto no `localStorage` com todas as respostas.
  - No Big Five, concluir vai direto para o resultado.
- [ ] **Step 4: Commit:** `git add src/components/DeclareStep.tsx src/components/Quiz.tsx && git commit -m "Pergunta do palpite no fim do teste"`

### Task 4: Cartão no dossiê, nunca no link público

**Files:**
- Create: `src/components/results/DeclaredCard.tsx`
- Modify: `src/components/Dossie.tsx` (dentro do `<SafeBlock>` do módulo, depois de `<QualityNotice>`)
- Test: `tests/declared.test.ts`, `tests/share.test.ts`

**Interfaces:**
- Consumes: `declaredComparison`, `DeclaredComparison` (Task 2).
- Produces: `DeclaredCard({ result }: { result: StoredResult })`. Devolve `null` quando a comparação é `null`.

**Comportamento:**
- O cartão usa os textos fixos das Global Constraints.
- Cada item da lista aparece como `“{text}” — você: {answer}`.
- Se houver instinto no palpite, uma linha a mais: `Instinto {inst}: {p}%`.

- [ ] **Step 1: Escrever os testes que falham.**
  - (Review Focus 4) Em `tests/share.test.ts`, `prepareShare` com `{ modules: { mbti: { answers, declared: 'INFP' } } }` → `JSON.stringify(res.value)` não contém `INFP` nem `declared`.
  - Em `tests/declared.test.ts`, o texto de `src/app/r/[id]/page.tsx` e de `src/components/results/ModuleBody.tsx` não contém `DeclaredCard` nem `declared`.
- [ ] **Step 2: Rodar:** `npx vitest run`. Esperado: o teste do `prepareShare` já passa, porque ele ignora o campo, e fica como trava; os de texto passam enquanto ninguém usar o cartão fora do dossiê.
- [ ] **Step 3: Implementar `DeclaredCard` e colocá-lo no `Dossie`.**
- [ ] **Step 4: Conferir no navegador:** com o resultado da Task 3, `/resultado` mostra o cartão no MBTI; gerar o link de compartilhamento e abrir `/r/…` não mostra cartão nem palpite.
- [ ] **Step 5: Commit:** `git add src/components/results/DeclaredCard.tsx src/components/Dossie.tsx tests && git commit -m "Cartão do palpite no dossiê"`

### Task 5: Caixa de retorno com o palpite

**Files:**
- Create: `src/lib/feedback.ts`
- Modify: `src/app/api/feedback/route.ts` (usar `parseFeedback`)
- Modify: `src/components/FeedbackBox.tsx`
- Modify: `supabase/schema.sql`
- Test: `tests/feedback.test.ts` (novo)

**Interfaces:**
- Consumes: `StoredResult.declared` (Task 1).
- Produces:
  - `interface FeedbackRow { module: ModuleId; result_code: string | null; rating: 'bateu' | 'parcial' | 'nao'; self_type: string | null; self_type_before: boolean | null; comment: string | null }`
  - `parseFeedback(body: unknown): { ok: true; row: FeedbackRow } | { ok: false; error: string }`. Leva para cá a função `clean` e as validações que hoje estão na rota.
  - No corpo JSON, o sinal `declaradoAntes` do design se chama `selfTypeBefore`, no mesmo padrão de `selfType`.

**Regras:**
- `selfTypeBefore` ausente → `self_type_before = null`.
- Booleano → vale só se `self_type` não for `null`; senão fica `null`.
- Qualquer outro tipo → `{ ok: false, error: 'Campo inválido.' }`.
- Na rota, `SITE.version` continua sendo acrescentado no insert.
- `schema.sql`, depois do `create table public.feedback`: `alter table public.feedback add column if not exists self_type_before boolean;`. O arquivo é reaplicado a cada build, por isso a linha precisa ser idempotente.
- `FeedbackBox`:
  - Quando há palpite, o campo de tipo aparece para qualquer avaliação, já preenchido com `declaredLabel(...)`, com o rótulo "Seu palpite antes do resultado (pode apagar ou mudar)".
  - Envia `selfTypeBefore: selfType.trim() === declaredLabel(...)`.
  - O texto de privacidade da caixa muda de "o que você escrever aqui" para "o que você preencher aqui".

- [ ] **Step 1: Escrever os testes que falham** em `tests/feedback.test.ts`:
  - Corpo válido com `selfTypeBefore: true` → `row.self_type_before === true`.
  - (Review Focus 5) `selfTypeBefore: true` com `selfType: ''` → `self_type_before === null`.
  - `selfTypeBefore: 'sim'` → `ok === false`.
  - Módulo inválido e avaliação inválida → `ok === false`, com as mesmas mensagens de hoje.
  - Em `content.test.ts`, `schema.sql` contém `add column if not exists self_type_before boolean`.
- [ ] **Step 2: Rodar e ver falhar:** `npx vitest run tests/feedback.test.ts`. Esperado: FAIL.
- [ ] **Step 3: Implementar** `feedback.ts`, a rota, o `schema.sql` e o `FeedbackBox`.
- [ ] **Step 4: Rodar:** `npx tsc --noEmit -p .` sem erros e `npx vitest run` PASS.
- [ ] **Step 5: Commit:** `git add src/lib/feedback.ts src/app/api/feedback/route.ts src/components/FeedbackBox.tsx supabase/schema.sql tests && git commit -m "Retorno envia o palpite marcado como declarado antes"`

### Task 6: Verificação final e publicação

- [ ] **Step 1:** `npx tsc --noEmit -p .`, `npx vitest run` e `npx next build`, todos sem erro.
- [ ] **Step 2: Navegador.** Fazer o fluxo completo da Psicosofia e do Eneagrama, este com instinto. Conferir:
  - o cartão quando o palpite difere do resultado;
  - a mensagem de concordância quando o palpite bate;
  - nada aparece com "Não sei";
  - um resultado antigo, sem palpite, continua aparecendo;
  - a tela de celular (375 px) não tem rolagem lateral.
- [ ] **Step 3: Publicar só depois do ok do dono:** `git push origin main` (deploy automático na Vercel). Conferir no ar `/api/health` e o fluxo de um módulo.
