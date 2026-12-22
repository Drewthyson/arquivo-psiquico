# Identidade Gato Soquete Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** aplicar a identidade Gato Soquete ao site atual, com certificado, exemplo e animações, sem tocar em perguntas ou cálculos.

**Architecture:** `globals.css` é reescrito mantendo os nomes de classe já usados. Regras novas (botão da capa, certificado, exemplo, cores por sistema) ficam em funções puras em `src/lib`, testáveis em node; os componentes só desenham.

**Tech Stack:** Next.js 16 App Router, React 19, TypeScript, CSS puro, Motion 15, vitest (node).

**Spec:** docs/superpowers/specs/2026-12-22-gato-soquete-visual-design.md

## Global Constraints

- Não mudar: `src/lib/data/**`, `src/lib/scoring/**`, `version` dos módulos, rotas de API, banco, prefixo `arquivo-psiquico:v2:`, campo `app` e nomes dos arquivos exportados.
- Laranja `#FF752D`, lilás `#C2AEFA`, amarelo `#FFD467`, menta `#95D9BC` sempre com texto `#201C1B`; nunca como cor de letra no claro.
- Contraste ≥ 4,5 em texto, claro e escuro; foco visível; movimento reduzido mostra o estado final.
- Apelido do certificado nunca é salvo nem enviado. Nada novo sai do navegador.
- Única dependência nova: `motion`.
- Avanço automático continua em 260 ms; nenhuma animação atrasa a exibição da pergunta.

## Review Focus

- Resultado empatado ou contestado no certificado: mostra a dúvida ou "escolha sua", nunca certeza (Tarefa 5).
- Apelido só com espaços, muito longo ou com emoji: vira "Gato anônimo" ou é cortado sem partir o caractere (Tarefa 5).
- Quem refaz um teste já concluído: o resultado antigo vale até concluir de novo, e o botão da capa oferece continuar (Tarefa 2).
- Favorito antigo em `/#acervo`: leva ao acervo (Tarefa 2, conferido no navegador).
- `/exemplo` aberto por quem já tem resultados: não lê nem altera os dados da pessoa (Tarefa 5, conferido no navegador).

---

### Task 1: Base visual

**Files:** Modify `src/app/globals.css`, `src/app/layout.tsx`, `src/app/icon.svg`, `src/lib/site.ts`, `src/components/{Header,NavLinks,Footer}.tsx`, `src/app/{error,not-found,global-error}.tsx`, `src/components/FichaCard.tsx`, `src/lib/data/systems.ts` não muda. Create `src/lib/tone.ts`, `src/components/art.tsx`, `public/marca/gato.webp`, `public/marca/simbolo.svg`. Test `tests/tone.test.ts`.

**Interfaces — Produces:**
- `systemTone(id: SystemId): 'lilas' | 'laranja' | 'sol' | 'menta' | 'areia'` (`funcoes` = MBTI, `instintos` = Eneagrama).
- `Icon({ name })`, `ModuleBadge({ id: ModuleId })`, `HeroMarks()`, `Underline()` em `art.tsx`, a partir de `art.js` do kit.
- `SITE.brand = 'Gato Soquete'`; classes `.tone-lilas` etc. definem `--tone`.

- [ ] Teste: `systemTone` dá bigfive→lilas, mbti/funcoes→laranja, eneagrama/instintos→sol, ap→menta, socionics/signos→areia. Rodar: falha.
- [ ] Implementar `tone.ts` e `art.tsx`; teste passa.
- [ ] Gerar `gato.webp` (≤ 200 KB, 900 px, com transparência).
- [ ] Reescrever o CSS com a tabela de cores do design, mantendo as classes em uso; fontes DM Sans e DM Mono.
- [ ] Topo com menu que abre por botão até 910 px (Esc, clique fora e troca de página fecham); rodapé com os links secundários.
- [ ] `npm test`, `npm run typecheck`; telas em 390 e 1280 px, claro e escuro. Commit.

### Task 2: Início, acervo e testes

**Files:** Create `src/lib/home-state.ts`, `src/app/acervo/page.tsx`, `src/components/{HomeHero,OldAcervoLink}.tsx`. Modify `src/app/{page,sitemap}.tsx|ts`, `src/app/metodologia/page.tsx`, `src/app/teste/page.tsx`, `src/app/ficha/[slug]/page.tsx`, `src/components/{ModuleHub,Catalog,NavLinks}.tsx`. Test `tests/home-state.test.ts`.

**Interfaces — Produces:**
- `interface ModuleStatus { answered: number; total: number; completedAt: string | null }`
- `type StatusMap = Record<ModuleId, ModuleStatus>`
- `homeAction(s: StatusMap | null): { label: string; href: string }`
- `completedCount(s: StatusMap | null): number`

- [ ] Testes de `homeAction`: `null` ou vazio → `Começar testes`, `/teste/bigfive`; mbti com 12 respostas → `Continuar testes`, `/teste/mbti`; bigfive concluído e nada em andamento → `Continuar testes`, `/teste/mbti`; quatro concluídos → `Ver meu dossiê`, `/resultado`; quatro concluídos e mbti sendo refeito → `Continuar testes`, `/teste/mbti`. `completedCount` conta só `completedAt`.
- [ ] Rodar (falha), implementar, rodar (passa).
- [ ] Início: capa e `ModuleHub`; blocos explicativos vão inteiros para `/metodologia`.
- [ ] `/acervo` com `Catalog`: selo em `<select>`, "Limpar filtros", 24 por vez. `/#acervo` redireciona. Links e sitemap atualizados.
- [ ] Testes, tipos, telas. Commit.

### Task 3: Perguntas

**Files:** Modify `src/components/{Quiz,DeclareStep}.tsx`, `src/app/globals.css`.

- [ ] Ficha única com símbolo, "Pausar", barra, opções e navegação; lista numerada e instruções em `<details>`; entrada de 180 ms em CSS com `key` por pergunta.
- [ ] Último dos quatro testes pela primeira vez vai para `/resultado#certificado`; nos demais, `/resultado#<modulo>`.
- [ ] No navegador: em 390×844 as opções da 1ª pergunta de Big Five, MBTI e Eneagrama terminam acima de 844 px; teclas 1–5, setas e Enter funcionam; retomada funciona.
- [ ] Testes, tipos. Commit.

### Task 4: Dossiê e imagem-resumo

**Files:** Modify `src/components/Dossie.tsx`, `src/components/results/{ModuleResults,common}.tsx`, `src/app/resultado/page.tsx`, `src/app/r/[id]/page.tsx`, `src/lib/summary-image.ts`, `src/app/globals.css`. Test `tests/summary-image.test.ts`.

- [ ] Teste: `summarySvg` contém `#FFF9EF`, `GATO SOQUETE` e `ARQUIVO PSÍQUICO`. Rodar: falha; trocar cores e cabeçalho; passa.
- [ ] Cartões com símbolo e cor do sistema; barras crescem uma vez; impressão continua limpa.
- [ ] Testes, tipos, telas com resultado claro e inconclusivo. Commit.

### Task 5: Certificado, exemplo e Motion

**Files:** Create `src/lib/certificate.ts`, `src/lib/example.ts`, `src/lib/certificate-draw.ts`, `src/components/{CertificateCard,MotionProvider}.tsx`, `src/app/exemplo/page.tsx`. Modify `src/components/{Dossie,HomeHero,Catalog}.tsx`, `package.json`, `README.md`. Test `tests/certificate.test.ts`, `tests/example.test.ts`.

**Interfaces — Produces:**
- `certificateUnlocked(r: ResultsMap): boolean`
- `certificateDate(r: ResultsMap): string` — o maior `completedAt`, em `dd/mm/aaaa`
- `certificateRows(r: ResultsMap): { label: string; value: string }[]` — ordem de `MODULE_IDS`
- `cleanNickname(s: string): string`
- `certificateAlt(o: { name: string; date: string; rows; hide: boolean }): string`
- `drawCertificate(canvas, o: { name; date; rows; hide; example }): Promise<void>`
- `exampleResults(): ResultsMap`

- [ ] Testes: três resultados → bloqueado, quatro → liberado; MBTI inconclusivo usa `display`; Eneagrama inconclusivo → `Tipo 5 ou 4?`; Psicosofia inconclusiva → `VLEF?`; escolha → `INTP · escolha sua`; `cleanNickname('   ')` → `Gato anônimo`, 40 letras → 28, emoji não é partido; `hide` remove todos os valores do texto; `exampleResults()` tem os quatro módulos e dá o mesmo resultado em duas chamadas.
- [ ] Rodar (falha), implementar, rodar (passa).
- [ ] Desenho do certificado conforme `cartao.js`, com rodapé `ARQUIVO PSÍQUICO · ED. #02` e `USO EDUCATIVO` (`EXEMPLO FICTÍCIO` no exemplo).
- [ ] Instalar `motion`; `LazyMotion` + `MotionConfig reducedMotion="user"`; capa, carimbo e filtros do acervo. A capa é visível sem JavaScript.
- [ ] `/exemplo` com `noindex`, sem tocar no armazenamento.
- [ ] README atualizado; testes, tipos, `next build`; percurso completo no navegador. Commit.
