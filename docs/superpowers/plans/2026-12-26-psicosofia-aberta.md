# Psicosofia aberta Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** trocar o teste de Psicosofia por 48 pares entre áreas e ampliar as 28 fichas, com a origem de cada parte.

**Architecture:** a conta por pares do Eneagrama vira módulo comum (`scoring/pairs.ts`) e a Psicosofia a usa uma vez por
posição. Os textos das fichas ficam em `fichas/ap-comunidade.ts`; `fichas/ap.ts` só monta.

**Tech Stack:** TypeScript, Next.js, Vitest. Nenhuma dependência nova.

**Spec:** `docs/superpowers/specs/2026-12-26-psicosofia-aberta-design.md`

## Global Constraints

- Nada copiado ou traduzido; português sem jargão; sem flexão de gênero nas perguntas; sem absolutos.
- Frases com até 72 letras, diferença de até 16 no par, sem ponto final; situação termina em `…`.
- Selo D não muda. Endereços `/ficha/ap-…` e o código `ap` não mudam.

## Review Focus

- Quem tem resultado `ap-1` guardado: vê o aviso de versão antiga e o site não quebra (teste em `socionics-result`/navegador).
- "Não sei" em tudo: inconclusivo, com alerta, e nenhum tipo favorecido.
- Sempre o mesmo lado: não fabrica um tipo.
- Link compartilhado com `ap-1`: é descartado com aviso.
- Revisão: só entram na lista perguntas que envolvem a área que o tipo põe naquela posição.

### Task 1: teste em pares e conta

**Files:** Create `src/lib/scoring/pairs.ts`, `tests/psicosofia.test.ts`. Modify `src/lib/types.ts`,
`src/lib/data/questions/ap.ts`, `src/lib/scoring/{ap,eneagrama,quality}.ts`, `src/lib/{modules,contest,declared,example}.ts`,
`src/components/Quiz.tsx`, `src/components/results/ModuleResults.tsx` e os testes que usam `AP_QUESTIONS`.

**Interfaces:** `PairQuestion<T> { id; prompt; a: {target: T; text}; b: {target: T; text} }`;
`ApQuestion = PairQuestion<ApAspect> & { pos: 1|2|3|4 }`; `pullToward(q, value, target)`;
`fitPairs(targets, questions, answers)`; `ApSummary { ranking, top, topP, verdict, counts, unsure }`, em que `counts[área][posição]`
é quantas das 6 comparações a área ganhou.

- [x] Testes: equilíbrio (cada posição × par de áreas 2 vezes, 1 de cada lado), texto, ordem sem repetir posição nem par
- [x] Testes: cada um dos 24 tipos é recuperado; tudo "Não sei"; tudo de um lado; chance mostrada × acerto simulado
- [x] Implementar; tirar o formato `choice`, que ninguém mais usa
- [x] Revisão, palpite e exemplo seguem os pares; suíte e `tsc` limpos; commit

### Task 2: fichas

**Files:** Create `src/lib/data/fichas/ap-comunidade.ts`, `tests/fichas-psicosofia.test.ts`. Modify `src/lib/data/fichas/ap.ts`,
`src/lib/data/fontes.ts`.

- [x] Testes: 24 tipos com todas as partes e fontes; nada repetido; sem absolutos, doença, famosos ou ofensa
- [x] Escrever 24 tipos e 4 áreas; conferir cada afirmação com a página lida; commit

### Task 3: textos do site e conferência

**Files:** Modify `systems.ts`, `glossario.ts`, `metodologia/page.tsx`, `fontes/page.tsx`, `README.md`, `ModuleResults.tsx`.

- [x] Estudo de 2026 e autoria corrigidos em todos os lugares; nenhum texto diz mais que não há estudo
- [x] Navegador: teste inteiro, aviso de versão antiga, revisão, fichas, 360 e 1280, claro e escuro
- [x] Revisão do ramo com olhos novos; commit
