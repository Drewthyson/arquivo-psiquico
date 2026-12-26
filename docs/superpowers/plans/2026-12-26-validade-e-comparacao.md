# Validade e comparação Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** sugerir quando refazer o Big Five e mostrar o que mudou desde o teste anterior.

**Architecture:** datas em `src/lib/validade.ts`, comparação em `src/lib/comparison.ts` (puras); anteriores numa chave
própria do navegador, em `src/lib/storage.ts`; duas peças de tela usadas pelo `Dossie`.

**Spec:** `docs/superpowers/specs/2026-12-26-validade-e-comparacao-design.md`

## Global Constraints

- Sem dependência nova, sem coletar idade, sem mexer no banco, no certificado ou no link.
- Prazos: 12 meses; 6 meses para menos de 25 anos. Até 10 anteriores por teste.

## Review Focus

- Data inválida ou no futuro (arquivo importado, relógio errado): sem prazo absurdo e sem quebrar.
- Fim de mês (31/08 + 6 meses; 29/02 + 12 meses): cai no último dia do mês.
- Anterior corrompido, de versão antiga ou editado à mão: é ignorado, e o resto aparece.
- Refazer muitas vezes: guarda só os 10 mais recentes.
- Navegador sem anteriores: a tela fica como hoje.

### Task 1: datas, comparação e armazenamento

- [x] `tests/validade.test.ts`: datas, fim de mês, data inválida, intervalo por extenso, regra de mudança com simulação
- [x] `tests/anteriores.test.ts`: refazer guarda, limite, versão antiga, corrompido, remover, exportar e importar
- [x] Implementar `validade.ts`, `comparison.ts`, `storage.ts`; suíte e `tsc` limpos; commit

### Task 2: tela e textos

- [x] `ReviewNote`, `ComparisonCard`, `Dossie`, `ModuleHub`; testes do que aparece na tela
- [x] Metodologia (`#validade`), Fontes, ficha do Big Five, Privacidade, Exportar
- [x] Navegador: refazer de verdade, 360 e 1280, claro e escuro; suíte, `tsc`, build; commit
