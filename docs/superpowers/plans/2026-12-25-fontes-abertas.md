# Fontes abertas e perguntas novas da Sociônica: plano

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** aceitar qualquer fonte com etiqueta de origem, ampliar as 24 fichas da Sociônica e trocar as 48 perguntas do teste.

**Architecture:** a origem é derivada do `kind` da fonte, num ponto só (`fontes.ts`). As fichas ganham partes com `origem`, e a
página mostra a etiqueta. O conteúdo da comunidade mora em arquivos próprios, separados da montagem da ficha. A conta do
teste não muda; mudam as frases e a versão.

**Tech Stack:** Next.js 16, React 19, TypeScript, Vitest. Nenhuma dependência nova.

**Spec:** `docs/superpowers/specs/2026-12-25-fontes-abertas-design.md`

## Global Constraints

- Nada copiado nem traduzido: texto e perguntas com palavras nossas.
- Selos A–E informam e não barram texto; site e fórum têm `role: 'teoria'`, nunca `'evidencia'`.
- Texto visível diz "Sociônica", nunca "Socionics" (menos em título de obra); sem "nunca", "impossível", "não pode" nas fichas novas.
- Frases do teste: até 72 caracteres, diferença de até 16 no par, sem jargão, sem flexão de gênero.
- Si = conforto e corpo. Memória, rotina e tradição ficam de fora.
- Versão nova: `socionica-4`, em `src/lib/modules.ts` e em `supabase/schema.sql`.
- Contraste mínimo de 4,5; nada rola de lado em 360 px.

## Review Focus

- Resultado guardado da versão `socionica-3`: é descartado com aviso, sem quebrar o dossiê. (Tarefa 4)
- Banco e site com versões diferentes do teste: a calibração usaria médias das perguntas velhas. (Tarefa 4)
- Etiqueta de origem que aponta para fonte inexistente: link quebrado na ficha. (Tarefa 1)
- Ficha longa em tela de 360 px: nada rola de lado. (Tarefa 5)
- Pergunta com a definição de Si do MBTI: distorce SEI e SLI. (Tarefa 4)

---

### Task 1: Origem das fontes e etiqueta nas partes da ficha

**Files:** Modify `src/lib/data/fontes.ts`, `src/lib/types.ts`, `src/app/fontes/page.tsx`, `src/app/ficha/[slug]/page.tsx`,
`src/app/globals.css`. Create `src/components/OrigemTag.tsx`. Test `tests/origem.test.ts`, `tests/content.test.ts`.

**Interfaces (produces):**
- `type Origem = 'estudo' | 'autor' | 'site' | 'forum' | 'deducao'` em `types.ts`
- `Section.origem?: { tipo: Origem; fontes: string[] }` (ids de `FONTES`; vazio só em `deducao`)
- `FonteKind` ganha `'forum'`; `ORIGEM_INFO: Record<Origem, { label: string; description: string }>`; `origemOf(f: Fonte): Origem`
- `<OrigemTag origem={Origem} />`

- [ ] Teste: `origemOf` devolve `estudo` para meta-análise, artigo, manual, livro e norma; `autor` para obra-original e divulgação; `site`; `forum`.
- [ ] Teste: toda `Section.origem` cita fontes existentes; `deducao` pode não citar; site e fórum têm `role: 'teoria'`, endereço e nota.
- [ ] Teste: a página de uma ficha com `origem` mostra a etiqueta e o link `/fontes#id`.
- [ ] Rodar e ver falhar; implementar; rodar e ver passar; commit.

### Task 2: Fichas dos 16 tipos

**Files:** Create `src/lib/data/fichas/socionics-comunidade.ts`. Modify `src/lib/data/fichas/socionics.ts`,
`src/lib/socionics.ts`, `src/lib/data/fontes.ts`. Test `tests/fichas-socionica.test.ts`.

**Interfaces (produces):**
- `TIPOS_COMUNIDADE: Record<string, { retrato: string[]; sinais: string[]; divergencia: string; subtipos: [string, string] }>`
- `relationOf(a: string, b: string): 'dual' | 'ativacao' | 'espelho' | 'conflito' | null` em `socionics.ts`, pela ordem do Modelo A

- [ ] Teste: os 16 tipos têm retrato (2+ parágrafos), 4 a 6 sinais, divergência que cita ao menos um autor, 2 subtipos.
- [ ] Teste: sem absolutos nem "Socionics"; nenhum sinal repetido entre tipos.
- [ ] Teste: relações conferidas: ILE–SEI dual, LSI–EIE dual, ILE–ESE ativação, ILE–LII espelho, ILE–ESI conflito; simétricas; cada tipo tem exatamente uma de cada.
- [ ] Rodar e ver falhar; implementar; rodar e ver passar; commit.

### Task 3: Fichas das 8 funções

**Files:** Modify `src/lib/data/fichas/funcoes.ts`. Test `tests/fichas-socionica.test.ts`.

- [ ] Teste: cada função tem a parte "Como aparece na fala", com 4 ou mais exemplos nossos e origem `site`.
- [ ] Rodar e ver falhar; implementar; rodar e ver passar; commit.

### Task 4: As 48 perguntas

**Files:** Modify `src/lib/data/questions/socionics.ts`, `src/lib/modules.ts`, `supabase/schema.sql`. Test `tests/socionics.test.ts`.

**Interfaces (produces):** `SOCIO_FONTES: Record<SocioElement, string[]>` (ids das fontes que basearam as frases de cada função).

- [ ] Teste: versão de `modules.ts` igual à do `schema.sql`; `SOCIO_FONTES` cobre as 8 funções com fontes existentes.
- [ ] Teste: frases de Si sem memória, tradição, costume ou rotina; os testes de equilíbrio atuais seguem valendo.
- [ ] Teste: nenhuma das 96 frases repete uma do teste anterior.
- [ ] Rodar e ver falhar; implementar; rodar e ver passar; commit.

### Task 5: Textos do site e conferência na tela

**Files:** Modify `src/app/fontes/page.tsx`, `src/app/metodologia/page.tsx`, `src/app/leituras/page.tsx`, `README.md`,
`src/lib/data/systems.ts`, `src/lib/data/glossario.ts`. Test `tests/content.test.ts`.

- [ ] Teste: Fontes e Metodologia explicam as cinco origens e dizem que selo informa e não barra; a regra antiga some.
- [ ] Implementar; rodar todos os testes, a checagem de tipos e o build.
- [ ] Abrir /fontes, uma ficha de tipo, uma de função, /metodologia e o teste em 360 px e 1280 px; conferir rolagem lateral e contraste das etiquetas.
- [ ] Commit e push.
