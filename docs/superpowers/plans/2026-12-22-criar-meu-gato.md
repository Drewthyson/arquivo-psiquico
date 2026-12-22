# Criar meu gato Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** montar um gato personalizado, com as peças do kit, dentro do certificado.

**Architecture:** `src/lib/avatar.ts` tem opções, cores e regras puras, sem os desenhos. `src/lib/avatar-svg.ts` junta as peças de `src/lib/data/avatar-parts.json` e só é importado sob demanda. O certificado recebe `avatar` e troca a imagem; `AvatarEditor` só mostra controles.

**Tech Stack:** Next.js 16, React 19, TypeScript, CSS puro, vitest (node). Nenhuma dependência nova.

**Spec:** docs/superpowers/specs/2026-12-22-criar-meu-gato-design.md

## Global Constraints

- Não mudar perguntas, `src/lib/scoring/**`, `version`, API, banco, prefixo `arquivo-psiquico:v2:`, `exportResults` e nomes dos arquivos exportados.
- O gato fica em `x:avatar`, só no navegador. `/exemplo` não lê nem grava.
- Contraste ≥ 4,5, foco visível, alvo de toque ≥ 44 px, funciona só com teclado, claro e escuro, sem rolagem lateral em 360 px.
- Os desenhos não entram no carregamento inicial de nenhuma página.

## Review Focus

- Dado salvo corrompido ou de versão futura: volta ao padrão campo por campo, sem quebrar o dossiê (Tarefa 1).
- Vários cliques rápidos e "Baixar PNG" logo em seguida: o PNG é o da última escolha (Tarefa 2, navegador).
- Trocar para máscara com preto e olho piscando: o olho continua visível (Tarefa 1).
- Falha ao carregar as peças (sem internet): aviso no cartão, e o dossiê continua (Tarefa 2, navegador).
- Celular deitado: o certificado preso não pode cobrir o editor (Tarefa 2, navegador).

---

### Task 1: Regras e montagem do gato

**Files:** Create `src/lib/avatar.ts`, `src/lib/avatar-svg.ts`, `src/lib/data/avatar-parts.json` (os `desenhos` do kit). Test `tests/avatar.test.ts`.

**Interfaces — Produces:**
- `OPTIONS`, `OPTION_LABELS`, `BASE_COLORS`, `DEFAULT_AVATAR`, tipos `Avatar`, `OptionKey`, `ColorKey`
- `sanitizeAvatar(raw: unknown): Avatar | null`
- `withOption(a: Avatar, key: OptionKey, value: string): Avatar`, `withColor(a: Avatar, key: ColorKey, color: string): Avatar`
- `paletteFor(a: Avatar, key: ColorKey): { name: string; value: string }[]`, `visibleColors(a: Avatar): ColorKey[]`
- `randomAvatar(random?: () => number): Avatar`, `avatarText(a: Avatar): string`, `layerIds(a: Avatar): string[]`
- `avatarSvg(a: Avatar, size: number, view?: string): string`

- [ ] Testes: as 40.000 combinações só usam peças existentes e todas as 90 são usadas; trocar `pelo` não muda contornos nem outras cores; cores trocadas entre si não se contaminam; ids do SVG não se repetem e toda referência existe; curativo espelhado só no aceno; `sanitizeAvatar` com lixo, `null`, opção desconhecida e cor inválida; máscara sem preto na paleta, na troca e no sorteio; `visibleColors` por peça; sorteio sempre válido e com desenho visível.
- [ ] Rodar (falha), implementar, rodar (passa). Commit.

### Task 2: Editor no certificado

**Files:** Create `src/components/AvatarEditor.tsx`. Modify `src/lib/certificate-draw.ts` (`avatar: Avatar | null`), `src/components/CertificateCard.tsx`, `src/components/art.tsx` (ícones), `src/app/globals.css`, `src/app/privacidade/page.tsx`, `README.md`. Test `tests/avatar-editor.test.ts`.

**Interfaces — Consumes:** tudo da Tarefa 1; `readLocal`/`writeLocal`.

- [ ] Teste de renderização: abas, rádios com nome acessível, só as cores em uso, segundo olho só com a opção marcada.
- [ ] Rodar (falha), implementar, rodar (passa).
- [ ] No navegador, em 1280, 390 e 844×390, claro e escuro: percurso do Review Focus, teclado, gato mantido ao recarregar, apagado em "Apagar tudo", `/exemplo` sem gravar, peças fora do carregamento inicial, PNG conferido.
- [ ] README e privacidade; testes, tipos, `next build`. Commit.
