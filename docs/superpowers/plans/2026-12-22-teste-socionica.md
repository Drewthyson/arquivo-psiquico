# Teste de Sociônica Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** trocar o teste de MBTI por um teste de Sociônica de 48 escolhas, com as 8 funções no Modelo A e calibração pelas respostas autorizadas.

**Architecture:** `src/lib/socionics.ts` guarda o modelo (elementos, posições, tipos, equivalentes), sem perguntas. `data/questions/socionics.ts` tem os pares e `scoring/socionics.ts` transforma respostas em probabilidades. O módulo `'socionics'` entra no lugar de `'mbti'` em `MODULE_IDS`; leituras e comparação com o Big Five recebem o equivalente do MBTI. O desconto da calibração é um argumento do cálculo e fica guardado no resumo.

**Tech Stack:** Next.js 16, React 19, TypeScript, CSS puro, vitest (node), PostgreSQL/Supabase. Nenhuma dependência nova.

**Spec:** docs/superpowers/specs/2026-12-22-teste-socionica-design.md

## Global Constraints

- Módulo `'socionics'`, versão `'socionica-1'`, 48 itens `bipolar`, 8 minutos, selo `sem-validacao`.
- `MODULE_IDS = ['bigfive', 'eneagrama', 'socionics', 'ap']`. Nome visível "Sociônica"; slugs `socionics-*` não mudam.
- Resposta 0–3 vale 1,5 / 0,5 / −0,5 / −1,5 a favor da frase A.
- Big Five, Eneagrama e Psicosofia não mudam de pergunta, cálculo ou versão. Prefixo `arquivo-psiquico:v2:` mantido.
- Probabilidade nunca aparece como 0% ou 100%. O motivo da contestação nunca sai do navegador.
- Banco: só mudança aditiva e idempotente; linhas com `module = 'mbti'` continuam válidas.
- Calibração só com `n ≥ 100`, consentimento, versão atual e qualidade diferente de `baixa`.
- Contraste ≥ 4,5; toque ≥ 44 px; sem rolagem lateral em 360 px; teclado; claro e escuro.

## Review Focus

- Navegador com resultado, progresso ou palpite do MBTI antigo: some sem erro, e os outros três testes continuam (Tarefa 2).
- Link antigo com MBTI: abre os outros módulos e avisa que aquele é de versão anterior (Tarefa 2).
- Calibração indisponível, malformada ou com valor absurdo: o cálculo segue sem desconto (Tarefa 3).
- Calibração muda depois da contestação: revisão e prévia usam o desconto do resultado aberto (Tarefa 3).
- Respostas no meio ou aleatórias: inconclusivo, sem tipo favorito (Tarefa 1).

---

### Task 1: Modelo A, perguntas e cálculo

**Files:**
- Create: `src/lib/socionics.ts`, `src/lib/data/questions/socionics.ts`, `src/lib/scoring/socionics.ts`
- Modify: `src/lib/types.ts`
- Test: `tests/socionics.test.ts`

**Interfaces:**
- Produces, em `types.ts`: `SocioElement` (`'Ne'|'Ni'|'Se'|'Si'|'Te'|'Ti'|'Fe'|'Fi'`), `SocioHalf` (`'forca'|'valor'`), `SocioQuestion { id; half; prompt; a: {el; text}; b: {el; text} }`, `SocioCalibration { n: number; offsets: Record<string, number> }`, `SocionicsSummary { ranking: Ranked[]; top: string; topP: number; verdict: Verdict; elements: Record<SocioElement, { strength: number; value: number }>; calibration: SocioCalibration | null }`.
- Produces, em `socionics.ts`: `SOCIO_ELEMENTS`, `SOCIO_CODES` (16), `modelA(code): SocioElement[]`, `POSITIONS: { name; block; strength: 1|2|3|4; valued: boolean; text }[]`, `quadraOf(code)`, `mbtiOf(code)`, `contrast(a, b)`.
- Produces, em `scoring/socionics.ts`: `SOCIO_VALUES`, `scoreSocionics(answers, calibration?)`, `elementWeights(code, half): Record<SocioElement, number>`.

- [ ] **Step 1: Testes do modelo.** `modelA('LSI')` = `Ti Se Ne Fi Fe Ni Te Si`; `modelA('SLI')` = `Si Te Fe Ni Ne Fi Se Ti`; cada elemento ocupa cada posição exatamente 2 vezes nos 16 tipos; `mbtiOf` é inverso de `SOCIONICS_BY_MBTI`; quadras com 4 tipos, iguais às das fichas.
- [ ] **Step 2: Testes das perguntas.** 24 por metade; cada elemento 6 vezes por metade, 3 como A e 3 como B, sempre contra elementos diferentes; pares excluídos ausentes; 96 frases únicas; diferença de tamanho dentro do par ≤ 16 caracteres; metades alternadas; nenhum elemento repetido em perguntas seguidas; sem termos técnicos nem flexão de gênero como "tranquilo".
- [ ] **Step 3: Testes do cálculo.** Resposta ideal de cada tipo o põe em 1º com `verdict !== 'inconclusivo'`; 4.000 respostas aleatórias: cada tipo entre 4% e 9% dos primeiros lugares e pelo menos 80% inconclusivas; pessoas simuladas: acerto do 1º lugar ≥ 65% sem viés; com atração de 0,5 por frase, calibrar recupera ≥ 5 pontos; chance média do 1º lugar a até 8 pontos do acerto real; respostas espelhadas invertem `elements`.
- [ ] **Step 4: Rodar.** `npx vitest run tests/socionics.test.ts` → FAIL (módulo não existe).
- [ ] **Step 5: Implementar.** Verossimilhança normal com ruído 0,75, desvio por função 0,12 e intensidade em grade. A inversa tem forma fechada: com `c = S2/TAU2` e `P` a troca entre os elementos do par excluído, `w = (v+Pv)/2/(c+8) + (v−Pv)/2/(c+6)`, dividido por `TAU2`. Empate desfeito por semente das respostas.
- [ ] **Step 6: Rodar e salvar.** Mesmo comando → PASS. Commit.

### Task 2: O teste novo no site inteiro

**Files:**
- Modify: `types.ts`, `modules.ts`, `contest.ts`, `declared.ts`, `leituras.ts`, `example.ts`, `result-code.ts`, `certificate.ts`, `summary-image.ts`, `tone.ts`, `storage.ts`, `scoring/quality.ts`, `data/labels.ts`, componentes de resultado, `Dossie`, `ModuleHub`, `DeclareStep`, `FeedbackBox`, `art`, `Revisao`, `next.config.ts`, `r/[id]/page.tsx`, `supabase/schema.sql`
- Rename: `src/lib/scoring/mbti.ts` → `src/lib/mbti.ts` (só `functionStack` e `SOCIONICS_BY_MBTI`); Delete: `src/lib/data/questions/mbti.ts`
- Test: os existentes que usam `mbti`, `tests/socionics-result.test.ts`

**Interfaces:**
- Consumes: Tarefa 1.
- Produces: `mbtiEquivalent(s: SocionicsSummary): { ranking: Ranked[]; top: string; topP: number }` e `letterChances(s): { axis; first; second; pFirst }[]` em `socionics.ts`; `LeituraSummaries.mbti` do tipo `{ top; ranking }`; `CONTEST_PARTS.socionics = ['tipo']`; `SocionicsResult({ s, labels })`.

- [ ] **Step 1: Testes.** Trocar os casos de MBTI por Sociônica nos testes existentes e acrescentar: resultado salvo, progresso e importação de `mbti` são ignorados sem apagar os outros; `certificateUnlocked` é falso com o MBTI antigo; contestar `tipo` recalcula, recusa o oficial e lista os vizinhos; escolha `SLI` troca as leituras para `ISTJ`; imagem e certificado mostram `LSI ou SLI?` quando inconclusivo; `SocionicsResult` mostra tipo, quadra, 8 funções em 4 blocos, equivalente e o aviso de não calibrado; link antigo com `mbti` lista "MBTI" como versão anterior.
- [ ] **Step 2: Rodar.** `npm test` → FAIL.
- [ ] **Step 3: Implementar.** `/teste/mbti` e `/revisar/mbti` redirecionam (307) para o novo. O banco ganha `'socionics'` nas listas de `feedback.module` e `contests.module`, trocando a restrição sem perder as antigas.
- [ ] **Step 4: Rodar e salvar.** `npm test` e `npx tsc --noEmit` → limpos. Commit.

### Task 3: Calibração

**Files:**
- Create: `src/lib/calibration.ts`; Test: `tests/calibration.test.ts`
- Modify: `modules.ts`, `contest.ts`, `storage.ts`, `share.ts`, `server/norms.ts`, `api/results/route.ts`, `Dossie.tsx`, `Quiz.tsx`, `types.ts`, `supabase/schema.sql`

**Interfaces:**
- Produces: `CALIBRATION_MIN = 100`; `parseCalibration(raw: unknown): SocioCalibration | null`; `calibrationFromMeans(n, means): SocioCalibration | null` (desconto `média · n/(n+50)`, limitado a ±1); `buildResult(id, answers, picks, times, completedAt?, calibration?)`; `prepareShare(body, now?, calibration?)`; `Norms.socionics?: SocioCalibration | null`; visão `public.socionics_norms(item, n, mean)`.

- [ ] **Step 1: Testes.** `parseCalibration` recusa `n < 100`, item ausente ou desconhecido, não número e módulo > 1; desconto encolhe; `loadVerifiedResults` usa a calibração guardada; prévia e revisão mantêm a do resultado; `prepareShare` ignora a enviada pelo navegador e usa a do servidor; médias do teste antigo não entram.
- [ ] **Step 2: Rodar.** `npx vitest run tests/calibration.test.ts` → FAIL.
- [ ] **Step 3: Implementar** e conferir o SQL duas vezes seguidas num PostgreSQL local, se houver.
- [ ] **Step 4: Rodar e salvar.** `npm test` → PASS. Commit.

### Task 4: Textos, fontes e conferência

**Files:**
- Modify: `metodologia`, `teste`, `leituras`, `acervo`, `ficha`, `privacidade`, `Footer`, `systems.ts`, `fontes.ts`, `glossario.ts`, `fichas/*`, `site.ts`, `README.md`, `package.json`
- Test: `tests/content.test.ts`

- [ ] **Step 1: Testes.** Nenhum texto visível com "Socionics" fora de título de obra; nenhum texto oferece "teste de MBTI"; fontes novas citadas têm endereço e nota do que foi conferido; o número de perguntas nos textos vem do código.
- [ ] **Step 2: Rodar.** `npx vitest run tests/content.test.ts` → FAIL.
- [ ] **Step 3: Escrever os textos.** A metodologia explica as duas metades, o Modelo A, a origem de cada ideia, a conta, a calibração e o limite dela.
- [ ] **Step 4: Conferir.** `npm test`, `npx tsc --noEmit`, `npx next build`; no navegador: teste inteiro, resultado, revisão, certificado, imagem, link antigo, `/teste/mbti`, em computador, 360 px, claro e escuro, e só com teclado.
- [ ] **Step 5: Salvar.** Commit e envio do ramo.
