# Resumo em imagem Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** botão no dossiê que gera, no navegador, um PNG 1080×1350 com o resumo de todos os resultados.

**Architecture:** uma função pura monta as linhas do resumo e o SVG (testável em node); um
componente cliente desenha o SVG num canvas, gera o PNG e compartilha ou baixa.

**Tech Stack:** Next.js 16 App Router, React 19, TypeScript, vitest (ambiente node).

**Spec:** docs/superpowers/specs/2026-12-21-resumo-imagem-design.md

## Global Constraints

- Nada sai do navegador; nenhuma dependência nova.
- Chances só via `chanceText` de `src/lib/declared.ts` (sem 0%/100%).
- Sempre presentes: `Teste de autoconhecimento, não diagnóstico.` e o host do site.
- Nunca: respostas, palpite declarado, datas, nome.
- Comandos: `export PATH="/c/Program Files/nodejs:$PATH"; export NEXT_TELEMETRY_DISABLED=1` antes de `npx`.

## Review Focus

- Texto com `&`, `<` ou aspas (rótulos de leituras) precisa sair escapado, senão o SVG não abre.
- Dossiê com um módulo só (ex.: só Big Five) ainda gera imagem válida, sem linha de tensão.
- MBTI inconclusivo mostra o código com "x" (`display`), não o `top`.
- Navegador sem `navigator.canShare({files})` (desktop) cai no download.
- Erro no canvas (imagem não carrega) mostra aviso e não quebra o dossiê.

---

### Task 1: Linhas e SVG do resumo

**Files:**
- Create: `src/lib/summary-image.ts`
- Test: `tests/summary-image.test.ts`

**Interfaces:**
- Consumes: `ResultsMap` (`src/lib/types.ts`), `chanceText` (`src/lib/declared.ts`), `resultCode`
  (`src/lib/result-code.ts`), `sloanCode`/`sloanOptions` (`src/lib/sloan.ts`), `leiturasFor`/`topsOf`
  (`src/lib/leituras.ts`).
- Produces:
  - `interface SummaryRow { label: string; value: string; chance?: string }`
  - `interface SummaryData { rows: SummaryRow[]; tension: string | null }`
  - `summaryData(results: ResultsMap): SummaryData`
  - `summarySvg(data: SummaryData, host: string): string` — SVG 1080×1350 com `width`/`height`/`viewBox`.
  - `escapeXml(s: string): string`

- [ ] **Step 1: Write the failing tests** (fixtures: reaproveitar os builders de `tests/leituras-fixtures.ts`
  para MBTI/Eneagrama/AP e montar `StoredResult` mínimo; Big Five via `buildResult('bigfive', answers, {}, {})`
  com respostas fixas)
  - `ordem e conteúdo`: com mbti INFP 0.62, eneagrama 5, ap → rows labels `['MBTI','Eneagrama','Psicosofia']`,
    `rows[0].value === 'INFP'`, `rows[0].chance === chanceText(0.62)`, `rows[1].value === 'Tipo 5'`.
  - `só módulos feitos`: só bigfive → 2 rows (`Big Five`, `SLOAN`), `tension === null`.
  - `MBTI inconclusivo usa display` (verdict 'inconclusivo', display 'INxP') → value `'INxP'`.
  - `SLOAN com x mostra as 2 primeiras possibilidades com %` → value contém `'·'` e `'%'`.
  - `tensão`: INFP + 5 com a leitura real `infp-5` → `tension` contém o título dela.
  - `svg sempre tem aviso e host`: `summarySvg(data,'arquivo-psiquico.vercel.app')` contém
    `não diagnóstico` e o host; começa com `<svg` e tem `width="1080" height="1350"`.
  - `escapa texto`: `summarySvg({rows:[{label:'A & <B>',value:'"x"'}],tension:null},'h')` contém
    `A &amp; &lt;B&gt;` e `&quot;x&quot;`, e não contém `<B>`.
  - `sem respostas`: o SVG não contém nenhum id de pergunta dos `answers` usados.
- [ ] **Step 2:** `npx vitest run tests/summary-image.test.ts` — Expected: FAIL (módulo não existe).
- [ ] **Step 3: Implementar** em `src/lib/summary-image.ts`. Rows: MBTI (`display` se inconclusivo, senão
  `top`, chance `topP`), Eneagrama (`Tipo ${top}`, `topP`), Psicosofia (`top`, `ranking[0].p`), Big Five
  (`resultCode`), SLOAN (`sloanCode`; se tiver `x`, acrescenta ` · ` + 2 primeiras de `sloanOptions` como
  `CODE NN%`, `<1%` abaixo de 0.01). Tensão: primeira `kind==='tensao'` de `leiturasFor(topsOf(...))`.
  SVG: fundo `#f4efe4`, tinta `#1d1a16`, fonte `Georgia, 'Times New Roman', serif` nos títulos e
  `ui-monospace, Menlo, Consolas, monospace` nos códigos; cabeçalho "ARQUIVO PSÍQUICO · resumo",
  linhas, tensão, rodapé com aviso e host.
- [ ] **Step 4:** `npx vitest run tests/summary-image.test.ts` — Expected: PASS.
- [ ] **Step 5: Commit** `git add src/lib/summary-image.ts tests/summary-image.test.ts && git commit -m "Resumo em imagem: linhas e SVG"`

### Task 2: Botão no dossiê

**Files:**
- Create: `src/components/SummaryImageCard.tsx` (`'use client'`)
- Modify: `src/components/Dossie.tsx` (card novo na seção "Ações do dossiê", logo antes do card do PDF)
- Test: `tests/summary-image-card.test.ts`

**Interfaces:**
- Consumes: `summaryData`, `summarySvg` (Task 1).
- Produces: `SummaryImageCard({ results }: { results: ResultsMap })`; `svgToPngBlob(svg: string): Promise<Blob>`
  exportado do mesmo arquivo.

- [ ] **Step 1: Write the failing test**: `renderToStaticMarkup(createElement(SummaryImageCard,{results}))`
  contém `Baixar imagem do resumo` e o eyebrow `Imagem`; com `results` vazio retorna `''`.
- [ ] **Step 2:** `npx vitest run tests/summary-image-card.test.ts` — Expected: FAIL.
- [ ] **Step 3: Implementar.** Clique: `summarySvg(summaryData(results), location.host)` → `Image` com
  `data:image/svg+xml;charset=utf-8,` + `encodeURIComponent` → canvas 1080×1350 → `toBlob('image/png')`.
  Se `navigator.canShare?.({ files: [file] })` → `navigator.share({ files: [file], title: 'Arquivo Psíquico' })`
  (AbortError = silêncio); senão `<a download="arquivo-psiquico-resumo.png">` com `URL.createObjectURL`
  e `revokeObjectURL` depois. Estado `busy` desabilita o botão; erro → `notice notice-bad`
  "Não foi possível gerar a imagem neste navegador." Texto do card: "Um resumo de todos os resultados
  numa imagem só, para mandar ou postar. É gerada aqui no seu navegador."
- [ ] **Step 4:** `npx vitest run` — Expected: PASS (todos).
- [ ] **Step 5: Commit** `git add src/components/SummaryImageCard.tsx src/components/Dossie.tsx tests/summary-image-card.test.ts && git commit -m "Resumo em imagem: botão no dossiê"`

## Verificação final

- `npx tsc --noEmit -p .` → exit 0; `npx vitest run` → tudo passa; `npx next build` → exit 0.
- Navegador (preview local, parar depois): usar os resultados que já estão no localStorage do
  localhost (são do usuário: **só ler, nunca sobrescrever nem apagar**). Clicar no botão; interceptar
  `URL.createObjectURL` via javascript_tool para pegar o blob, mostrar numa `<img>` e tirar screenshot;
  conferir os textos e 375px sem rolagem horizontal.
