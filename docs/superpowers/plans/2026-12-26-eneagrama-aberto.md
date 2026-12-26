# Eneagrama aberto: plano

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** trocar o teste de Eneagrama por 48 pares de frases e ampliar as 12 fichas de tipo e instinto, com a origem de cada parte.

**Architecture:** o teste ganha um tipo de pergunta novo, `pair`, com cinco respostas; a conta por pares fica numa função só,
usada para tipos e instintos. O conteúdo novo das fichas mora em arquivo próprio, como na Sociônica, e a montagem continua em
`eneagrama.ts`. As etiquetas de origem e o aviso de versão antiga já existem e não mudam.

**Tech Stack:** Next.js 16, React 19, TypeScript, Vitest. Nenhuma dependência nova.

**Spec:** `docs/superpowers/specs/2026-12-26-eneagrama-aberto-design.md`

## Global Constraints

- Nada copiado nem traduzido: texto e perguntas com palavras nossas.
- Selos ficam como estão: Eneagrama C, Instintos D. Site tem `role: 'teoria'`.
- Fichas novas sem "nunca", "sempre", "impossível", "não pode"; sem famosos; sem doença ou transtorno.
- Frases do teste: até 72 caracteres, diferença de até 16 no par, sem jargão do Eneagrama, sem flexão de gênero.
- Versão nova: `enea-2`.
- Contraste mínimo de 4,5; nada rola de lado em 360 px.

## Review Focus

- "Não sei" em tudo: nenhum tipo pode ganhar por ordem de lista; resultado inconclusivo, com aviso. (Tarefa 1)
- Lado das frases trocado na tela: a resposta guardada continua certa e "Não sei" fica no meio. (Tarefa 1)
- Resultado guardado ou link compartilhado da versão `enea-1`: descartado com aviso, sem quebrar a página. (Tarefa 1)
- Contestar e revisar respostas com pares: cada resposta empurra dois tipos, um para cada lado. (Tarefa 1)
- Cinco botões em 360 px: texto inteiro visível, sem rolagem lateral. (Tarefa 4)

---

### Task 1: Pergunta em pares e conta nova

**Files:** Modify `src/lib/types.ts`, `src/lib/data/labels-quiz.ts`, `src/lib/data/questions/eneagrama.ts`,
`src/lib/scoring/eneagrama.ts`, `src/lib/scoring/quality.ts`, `src/lib/modules.ts`, `src/lib/contest.ts`,
`src/lib/declared.ts`, `src/lib/example.ts`, `src/components/Quiz.tsx`, `src/app/globals.css`.
Test `tests/eneagrama.test.ts` (novo) e os que usam as perguntas antigas.

**Interfaces (produces):**
- `EnneaTarget = EnneaType | Instinct`; `EnneaQuestion { id; prompt; a: { target; text }; b: { target; text } }`
- `QuizItem` ganha `{ kind: 'pair'; id; prompt; a; b }`; `PAIR_LABELS: [string, string][]` com cinco rótulos
- `PAIR_VALUES = [2, 1, 0, -1, -2]` (a favor da frase A) em `scoring/eneagrama.ts`
- `fitPairs(targets, questions, answers): { pull: number[]; se: number }`, para tipos e instintos
- `EnneaSummary`: sai `sd` de cada tipo; `spread` vira `unsure` (fração de "Não sei")

- [ ] Teste: 36 pares de tipos sem repetir, cada tipo 4 vezes de cada lado; 12 de instintos, cada par 4 vezes, 2 de cada lado.
- [ ] Teste: tamanho das frases, sem jargão, prompt termina em "…", ids únicos, ordem com as 48 e sem o mesmo tipo em perguntas seguidas.
- [ ] Teste: quem escolhe sempre o tipo T tem T em primeiro com veredito claro, para os 9 tipos e os 3 instintos.
- [ ] Teste: tudo "Não sei" dá chances quase iguais, veredito inconclusivo e alerta; trocar A por B em tudo inverte o sinal.
- [ ] Teste: em simulação, a chance média mostrada fica a até 6 pontos do acerto.
- [ ] Teste: `towardItems` e `declaredComparison` citam a frase escolhida e só pares que envolvem o tipo.
- [ ] Rodar e ver falhar; implementar; rodar e ver passar; commit.

### Task 2: Fichas dos 9 tipos

**Files:** Create `src/lib/data/fichas/eneagrama-comunidade.ts`. Modify `src/lib/data/fichas/eneagrama.ts`,
`src/lib/data/fontes.ts`. Test `tests/fichas-eneagrama.test.ts`.

**Interfaces (produces):**
- `TIPOS_ENEAGRAMA: Record<EnneaType, { move: string[]; sinais: string[]; asas: [string, string]; pressao: string; cresce: string; confunde: { type: EnneaType; text: string }[]; contratipo: { inst: Instinct; text: string }; divergencia: string }>` (`asas` na ordem vizinho de trás, vizinho da frente)
- Fontes: `enneagram-institute-tipos`, `enneagram-institute-confusoes`, `chestnut-paes-subtipos`, `eclectic-eneagrama`, `sociotype-eneagrama`, `sociotype-eneagrama-asas`, `sociotype-eneagrama-linhas`, `sociotype-eneagrama-subtipos`

- [ ] Teste: cada tipo tem 2 parágrafos, 4 a 6 sinais, 2 asas, 3 confusões com tipos diferentes dele, contratipo da lista de Chestnut (sx1 sp2 sp3 sp4 sx5 sx6 so7 so8 so9).
- [ ] Teste: sem absolutos, doença ou famosos; nenhum texto repetido; toda parte nova tem fonte; ficha mostra as partes.
- [ ] Rodar e ver falhar; implementar; rodar e ver passar; conferir cada afirmação contra a página lida; commit.

### Task 3: Fichas dos 3 instintos

**Files:** Modify `src/lib/data/fichas/eneagrama-comunidade.ts`, `src/lib/data/fichas/eneagrama.ts`. Test `tests/fichas-eneagrama.test.ts`.

- [ ] Teste: cada instinto tem sinais, "O que costuma ser confundido" e "Onde os autores discordam", com fonte.
- [ ] Rodar e ver falhar; implementar; rodar e ver passar; commit.

### Task 4: Textos do site e conferência

**Files:** Modify `src/app/metodologia/page.tsx`, `src/app/fontes/page.tsx`, glossário, README, `src/lib/modules.ts` (textos).

- [ ] Metodologia do Eneagrama reescrita; frase das etiquetas atualizada; glossário com contratipo e asa.
- [ ] Suíte, `tsc`, `next build`; teste inteiro no navegador em 360 e 1280 px, claro e escuro; contraste; aviso de versão antiga.
- [ ] Revisão do ramo inteiro com olhos novos; corrigir; commit; push no ramo.
