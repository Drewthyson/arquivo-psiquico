# Leituras da comunidade Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Mostrar no dossiê, sem mexer em nenhum resultado, as tensões e afinidades que a comunidade vê entre os tipos de MBTI, Eneagrama e Psicosofia da pessoa, com os tipos vizinhos dela, mais uma página pública com a lista curada.

**Architecture:** As leituras são dados tipados no código (`src/lib/data/leituras.ts`), validados por teste. Funções puras em `src/lib/leituras.ts` casam os tipos principais da pessoa com a lista e calculam os vizinhos a partir dos rankings que os módulos já produzem. Um componente cliente no dossiê mostra as tensões e, atrás de um botão, tudo o que bate; uma página estática `/leituras` lista tudo.

**Tech Stack:** Next.js 16 (App Router), React 19, TypeScript, vitest (ambiente node; `renderToStaticMarkup` para componentes).

**Spec:** `docs/superpowers/specs/2026-12-21-leituras-comunidade-design.md`

## Global Constraints

- Leituras nunca mudam pontuação, probabilidades, alertas nem o tipo mostrado.
- Só no dossiê; a página `/r/[id]` não importa nem renderiza nada desta peça.
- Sistemas: só `mbti`, `eneagrama`, `ap`. Socionics e Big Five ficam de fora.
- Textos sem absolutos: o validador barra `nunca`, `jamais`, `sempre`, `impossível`, `não pode` (sem diferenciar maiúsculas).
- Links: só `https://`; proibidos `discord.gg`, `discord.com` e URLs terminadas em `.pdf`.
- Cada leitura tem `deducao: true` ou pelo menos uma fonte.
- Textos fixos: rótulo `Leitura da comunidade · fora da escala A–E`; fecho `Isso não muda o seu resultado.`; botão `Ver compatibilidade completa`; vizinhos `Se não se reconheceu, seus vizinhos são:`; vazio `Ainda não há leitura curada para essa combinação.`; link `ver todas as leituras →`.
- Vizinhos: até 2 por sistema do par, só com chance ≥ 5%, sem repetir o tipo principal, formatados com `chanceText`.
- Nenhuma leitura entra em `LEITURAS` sem aprovação do dono no chat.
- Node fora do PATH: `export PATH="/c/Program Files/nodejs:$PATH"; export NEXT_TELEMETRY_DISABLED=1`.
- Commits terminam com `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`. Nada de push.

## Review Focus

1. Resultado guardado antigo ou malformado (summary sem `ranking`/`types`) → o dossiê continua de pé; o cartão fica dentro de `SafeBlock`.
2. MBTI com eixo indefinido (topP baixo) → a leitura casa pelo `top`, e os vizinhos aparecem; teste na Task 1.
3. Leitura escrita como `a = eneagrama, b = mbti` casa igual a `a = mbti, b = eneagrama`; teste na Task 1.
4. Empate de chance entre vizinhos → ordem determinística (código em ordem alfabética); teste na Task 1.
5. Tela de 375 px → sem rolagem horizontal com o cartão aberto; conferido no navegador na Task 3.

---

### Task 1: Modelo e casamento das leituras

**Files:**
- Create: `src/lib/leituras.ts`
- Create: `src/lib/data/leituras.ts` (exporta `LEITURAS: Leitura[] = []` por enquanto)
- Test: `tests/leituras.test.ts`

**Interfaces:**
- Consumes: `functionStack(type: string): string[]` de `src/lib/scoring/mbti.ts`; `positionsOf(code: string): Record<ApAspect, number>` e `AP_ASPECTS` de `src/lib/scoring/ap.ts`; `MbtiSummary`, `EnneaSummary`, `ApSummary`, `Ranked`, `ApAspect` de `src/lib/types.ts`.
- Produces:
  ```ts
  export type LeituraSystem = 'mbti' | 'eneagrama' | 'ap';
  export type LeituraMatch =
    | { system: 'mbti'; codes: string[] }
    | { system: 'mbti'; dominant: string }            // ex.: 'Fi' (1ª função do functionStack)
    | { system: 'eneagrama'; types: number[] }
    | { system: 'ap'; codes: string[] }
    | { system: 'ap'; aspect: ApAspect; positions: number[] }; // ex.: F na 1ª → { aspect: 'F', positions: [1] }
  export interface LeituraFonte { label: string; url?: string }
  export interface Leitura {
    id: string; kind: 'tensao' | 'afinidade'; a: LeituraMatch; b: LeituraMatch;
    titulo: string; porque: string; deducao: boolean; contestada?: string; fontes: LeituraFonte[];
  }
  export type Tops = Partial<Record<LeituraSystem, string>>;  // eneagrama como '1'..'9'
  export interface LeituraSummaries { mbti?: MbtiSummary; eneagrama?: EnneaSummary; ap?: ApSummary }
  export function topsOf(s: LeituraSummaries): Tops;
  export function matchesCode(m: LeituraMatch, code: string): boolean;
  export function leiturasFor(tops: Tops, list?: Leitura[]): Leitura[]; // default LEITURAS; tensões antes, depois ordem da lista
  export function neighborsOf(system: LeituraSystem, s: LeituraSummaries): Ranked[];
  export function systemLabel(system: LeituraSystem, code: string): string; // 'INTP', 'Eneagrama 4', 'Psicosofia VLFE'
  ```

- [ ] **Step 1: Escrever os testes que falham** em `tests/leituras.test.ts`, com uma lista de leituras de teste passada como parâmetro (não depende do conteúdo real) e summaries mínimos montados à mão:
  - `matchesCode`: `{system:'mbti', dominant:'Fi'}` casa `INFP` e `ISFP`, não casa `ENFP`; `{system:'ap', aspect:'F', positions:[1]}` casa `FVLE`, não casa `VLEF`; `{system:'eneagrama', types:[5]}` casa `'5'`, não casa `'4'`.
  - `leiturasFor({mbti:'INFP', eneagrama:'5'}, fixtures)` devolve a tensão INFP×5; com `{mbti:'INFP'}` sozinho devolve `[]`; com `{mbti:'ENTJ', eneagrama:'5'}` devolve `[]`.
  - Ordem invertida: leitura com `a` eneagrama e `b` mbti casa `{mbti:'INFP', eneagrama:'5'}`.
  - Tensões vêm antes das afinidades, mesmo se a afinidade estiver antes na lista.
  - `neighborsOf('eneagrama', …)` com types p = {5: .5, 4: .31, 9: .12, 1: .04, …} devolve `[{code:'4',p:.31},{code:'9',p:.12}]` (sem o 5, sem o 1 abaixo de 5%).
  - `neighborsOf('mbti', …)` com ranking `[INFP .4, INTP .2, INFJ .2, ISFP .1]` devolve `INFJ` antes de `INTP` (empate → ordem alfabética), e só 2.
  - `neighborsOf('ap', …)` sem summary devolve `[]`.
  - `topsOf` com `eneagrama.top = 5` devolve `'5'`; MBTI com topP 0,3 ainda devolve o `top`.
  - `systemLabel('eneagrama','4') === 'Eneagrama 4'`, `systemLabel('ap','VLFE') === 'Psicosofia VLFE'`, `systemLabel('mbti','INTP') === 'INTP'`.

- [ ] **Step 2: Rodar e ver falhar**
  Run: `npx vitest run tests/leituras.test.ts`
  Expected: FAIL (módulo `src/lib/leituras` não existe).

- [ ] **Step 3: Implementar** os tipos e funções acima em `src/lib/leituras.ts` e criar `src/lib/data/leituras.ts` com `export const LEITURAS: Leitura[] = [];` (importa o tipo de `../leituras` com `import type`). Vizinhos do eneagrama vêm de `types` ordenado por `p`.

- [ ] **Step 4: Rodar e ver passar**
  Run: `npx vitest run tests/leituras.test.ts` → PASS; `npx tsc --noEmit -p .` → exit 0.

- [ ] **Step 5: Commit**
  `git add src/lib/leituras.ts src/lib/data/leituras.ts tests/leituras.test.ts` · mensagem `Leituras: modelo, casamento e vizinhos`.

### Task 2: Validador do conteúdo

**Files:**
- Modify: `src/lib/leituras.ts`
- Test: `tests/leituras.test.ts`

**Interfaces:**
- Consumes: `declaredOptions('mbti' | 'ap')` de `src/lib/declared.ts` para os códigos válidos.
- Produces: `export function leituraErrors(l: Leitura): string[]` (lista vazia = válida).

- [ ] **Step 1: Testes que falham**: uma leitura de teste válida dá `[]`; cada uma destas dá pelo menos um erro: código MBTI `XXXX`; eneagrama `10`; código AP `VVLE`; `dominant: 'Zz'`; `a` e `b` do mesmo sistema; `porque` vazio; `porque` com "nunca" e outro com "Não pode"; `deducao:false` sem fontes; url `http://…`; url com `discord.gg`; url terminando em `.pdf`. E o teste da lista real: `LEITURAS.flatMap(leituraErrors)` é `[]` e os `id` são únicos.
- [ ] **Step 2:** `npx vitest run tests/leituras.test.ts` → FAIL (`leituraErrors` não existe).
- [ ] **Step 3:** Implementar `leituraErrors` checando `titulo` e `porque` (e `contestada`, se houver) contra `/\b(nunca|jamais|sempre|imposs[ií]vel)\b|não pode/i`.
- [ ] **Step 4:** mesmo comando → PASS; `npx tsc --noEmit -p .` → 0.
- [ ] **Step 5: Commit** `Leituras: validador de conteúdo`.

### Task 3: Cartão no dossiê

**Files:**
- Create: `src/components/results/LeiturasCard.tsx` (`'use client'`)
- Modify: `src/components/Dossie.tsx` (nova seção logo após a Auditoria cruzada)
- Modify: `src/app/globals.css` (só se o estilo de aviso existente não bastar)
- Test: `tests/leituras-card.test.ts`

**Interfaces:**
- Consumes: `topsOf`, `leiturasFor`, `neighborsOf`, `systemLabel`, `Leitura`, `LeituraSummaries` (Task 1); `chanceText` de `src/lib/declared.ts`.
- Produces: `export function LeiturasCard({ summaries, list }: { summaries: LeituraSummaries; list?: Leitura[] })`.

- [ ] **Step 1: Testes que falham** (`renderToStaticMarkup`, lista de teste via `list`):
  - INFP + Eneagrama 5 com a tensão de teste: o HTML contém `Leitura da comunidade · fora da escala A–E`, o `titulo`, o `porque`, `Se não se reconheceu, seus vizinhos são:`, `Eneagrama 4 (31%)`, `Isso não muda o seu resultado.`, `Ver compatibilidade completa` e `href="/leituras"`.
  - Leitura com `deducao:true` mostra `dedução`; com `contestada` mostra `contestada`.
  - Combinação sem tensão: não contém o rótulo da tensão, mas contém o botão `Ver compatibilidade completa`.
  - Afinidade que bate não aparece no HTML inicial (fica atrás do botão, estado fechado).
  - Com só um sistema: renderiza vazio (`''`).
  - Mesmos `summaries` antes e depois do render (o componente não muta nada): `JSON.stringify` igual.
- [ ] **Step 2:** `npx vitest run tests/leituras-card.test.ts` → FAIL.
- [ ] **Step 3:** Implementar o cartão com `useState` para o botão; ao abrir, lista todas as leituras de `leiturasFor` (tensões e afinidades) ou `Ainda não há leitura curada para essa combinação.` No `Dossie.tsx`, renderizar a seção quando houver pelo menos dois de `results.mbti`, `results.eneagrama`, `results.ap`, dentro de `SafeBlock`, com eyebrow `Leitura da comunidade` e título `Como seus tipos conversam`. Ênfase com `<b>`, não `<strong>` (o `.notice strong` é mono e pequeno).
- [ ] **Step 4:** teste → PASS; `npx vitest run` todo verde; `npx tsc --noEmit -p .` → 0; `grep -n "LeiturasCard" src/app/r` → nada.
- [ ] **Step 5: Conferir no navegador** (`npx next build`, reiniciar o preview): com uma lista de teste temporária ou a lista real, o cartão aparece no dossiê com dois módulos; o botão abre e fecha; em 375 px não há rolagem horizontal. Não apagar o localStorage do dono; se precisar de dados, injetar só os módulos que faltam e removê-los depois.
- [ ] **Step 6: Commit** `Leituras: cartão no dossiê`.

### Task 4: Página /leituras

**Files:**
- Create: `src/app/leituras/page.tsx`
- Modify: `src/app/sitemap.ts` (acrescentar `'/leituras'` em `pages`)
- Modify: `src/app/metodologia/page.tsx` (um parágrafo curto com link para `/leituras`, perto do texto sobre selos)
- Test: `tests/leituras.test.ts`

**Interfaces:**
- Consumes: `LEITURAS`, `systemLabel`, tipos da Task 1.
- Produces: `export function groupByPair(list: Leitura[]): { pair: string; items: Leitura[] }[]` em `src/lib/leituras.ts`, com os pares na ordem `MBTI × Eneagrama`, `MBTI × Psicosofia`, `Eneagrama × Psicosofia`, sem grupos vazios.

- [ ] **Step 1: Teste que falha** de `groupByPair`: leitura `a` eneagrama/`b` mbti cai em `MBTI × Eneagrama`; ordem dos grupos como acima; lista vazia → `[]`.
- [ ] **Step 2:** `npx vitest run tests/leituras.test.ts` → FAIL.
- [ ] **Step 3:** Implementar `groupByPair` e a página (server component, `metadata` com título `Leituras da comunidade`): aviso de que nada ali é evidência e não muda resultados; os critérios de curadoria do spec em lista; cada leitura com tensão/afinidade, título, porquê, marcas `dedução`/`contestada` e fontes como links. Lista vazia → `Nenhuma leitura aprovada ainda.`
- [ ] **Step 4:** testes verdes, `tsc` 0, `npx next build` 0; `/leituras` abre no preview.
- [ ] **Step 5: Commit** `Leituras: página pública e links`.

### Task 5: Primeira leva de conteúdo (para com o dono)

**Files:**
- Modify: `src/lib/data/leituras.ts`

- [ ] **Step 1:** Pesquisar fontes públicas (posts e páginas de comunidades de tipologia, obras dos autores; Discord só como mapa) e rascunhar cerca de 10 tensões e algumas afinidades cobrindo os três pares, com palavras próprias, `deducao` marcada quando for raciocínio nosso e pelo menos duas fontes independentes quando houver.
- [ ] **Step 2: PARAR.** Mostrar os rascunhos ao dono no chat (par, porquê, fontes) e esperar a aprovação de cada um. Ele também pode mandar as dele.
- [ ] **Step 3:** Colocar só as aprovadas em `LEITURAS`.
- [ ] **Step 4:** `npx vitest run` → verde (o validador cobre a lista real); `npx tsc --noEmit -p .` → 0; `npx next build` → 0; conferir `/leituras` e o dossiê no preview.
- [ ] **Step 5: Commit** `Leituras: primeira leva aprovada`.

## Fechamento

- `npx tsc --noEmit -p .` → 0; `npx vitest run` → tudo verde; `npx next build` → 0.
- A página `/r/[id]` continua sem nada desta peça (`grep -rn "Leituras" src/app/r` → nada).
