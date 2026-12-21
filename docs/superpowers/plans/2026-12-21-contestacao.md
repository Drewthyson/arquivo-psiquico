# Contestação + rasura (peça 2) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Let a person contest one part of a result: first review the answers that pushed toward it (with a live preview before saving), and as a last resort mark their own type, shown as a strike-through next to the official result in the dossiê and in new share links.

**Architecture:** All rules live in one pure module, `src/lib/contest.ts` (parts, "toward" answers, preview, revision count, composing choices, validation, share payload). `storage.ts` gets thin wrappers that persist the new fields. The server side adds a `choices` column to `results` and a separate `contests` table with its own route. The UI has a new page, `/revisar/[modulo]`, plus a shared `ChoiceMark` component used by both the dossiê and `/r/[id]`.

**Tech Stack:** Next.js 16.5 App Router, React 19, TypeScript, vitest (node environment, `tests/**/*.test.ts`, alias `@` → `src`), Supabase/Postgres.

**Spec:** `docs/superpowers/specs/2026-12-21-contestacao-design.md`

## Global Constraints

- The official result changes only when the person presses **Salvar revisão**. Nothing else may change answers.
- The choice is never shown without the official result struck through beside it: `~~ISTP~~ INTP · escolha sua` in the dossiê and `· escolha da pessoa` in the link.
- The reason text (`reason`, max 200 chars) never leaves the browser. It is not in the share payload or in `/api/contests`, and it is never logged.
- Contest statistics are sent only when the checkbox "Enviar anonimamente para melhorar o teste" is ticked. It starts unticked. The payload is module, part, official code, chosen code and revised count only.
- Contestable modules: `mbti` (parts `EI`,`SN`,`TF`,`JP`), `eneagrama` (`tipo`,`instinto`), `ap` (`ordem`). The Big Five is never contestable.
- Revision list: at most **6** answers. Use the same "ver todas desse grupo" grouping as the spec table.
- Choice codes are always full codes from `declaredOptions(module)`: MBTI 4 letters; Eneagrama instinct+type (`sx5`); AP order (`VLEF`).
- A choice equal to the official result is impossible. If a saved revision makes the official result equal the choice, the choice is deleted and the dossiê shows "Sua revisão chegou no tipo que você tinha escolhido."
- Retaking a module drops `revised`, `firstAnswers` and `choice`. `completeModule` already builds a fresh object; keep it that way.
- Works without a DB (local has no `.env.local`). Review and choice work; online parts show the existing "ainda não ativado" message.
- Old DB without the migration: the insert omits `choices` when it is empty, and `/r/[id]` retries the select without `choices` if the column is missing.
- 375px wide, no horizontal scroll. Plain Portuguese copy.
- Shell setup for every command: `export PATH="/c/Program Files/nodejs:$PATH"; export NEXT_TELEMETRY_DISABLED=1`.
- Never push. Never touch the localhost localStorage data that already exists. No personal data in files.

## Review Focus

1. **Stale or hand-edited localStorage** (invalid `choice.code`, unknown part, `revised.count` < 0, reason > 200, `firstAnswers` with missing ids). Expected: the bad field is dropped and the result still shows. Covered in Task 1 (`sanitizeContestFields`) and Task 2 (load round-trip).
2. **Revision that lands on the chosen type.** Expected: the choice is removed and the notice is shown. Covered in Task 1 (`withRevision` returns `droppedChoice`) and Task 6 (notice).
3. **DB before migration** (`choices` column missing). Expected: share still saves and `/r/[id]` still opens. Covered in Task 3 (`resultsInsert` omits key; `isMissingColumn` retry).
4. **Eneagrama composing** (type choice, then an instinct choice on top of it; also an instinct choice with no type choice). Expected: `sp8` → type 7 → `sp7` → instinct sx → `sx7`. Covered in Task 1.
5. **Forged share payload** (choice for a module not sent, code equal to the recomputed official, revised 999, extra `reason` key). Expected: dropped or clamped; `reason` never stored. Covered in Task 3.

---

### Task 1: Pure contest logic (`src/lib/contest.ts`)

**Files:**
- Create: `src/lib/contest.ts`
- Modify: `src/lib/types.ts` (new optional fields on `StoredResult`)
- Test: `tests/contest.test.ts`, `tests/contest-fixtures.ts`

**Interfaces:**
- Consumes: `declaredOptions`, `declaredLabel` (`src/lib/declared.ts`); `buildResult`, `getItems`, `sanitizeNumberMap` (`src/lib/modules.ts`); `MBTI_QUESTIONS`, `ENNEA_QUESTIONS`, `AP_QUESTIONS`; `MBTI_VALUES`, `MBTI_AXES`, `positionsOf`; `LIKERT_LABELS`.
- Produces (exact names; later tasks rely on them):
  ```ts
  // types.ts — added to StoredResult
  revised?: { count: number; at: string };
  firstAnswers?: Answers;
  choice?: { part: ContestPart; code: string; reason?: string; at: string };

  export type ContestModule = 'mbti' | 'eneagrama' | 'ap';
  export type ContestPart = 'EI' | 'SN' | 'TF' | 'JP' | 'tipo' | 'instinto' | 'ordem';
  export const CONTEST_PARTS: Record<ContestModule, readonly ContestPart[]>;
  export const MAX_TOWARD = 6;
  export const MAX_REASON = 200;
  export function isContestModule(id: unknown): id is ContestModule;
  export function isContestPart(module: ContestModule, part: unknown): part is ContestPart;
  export function officialCode(r: ModuleResult): string;          // mbti top, eneagrama subtype.code, ap top
  export function partValue(r: ModuleResult, part: ContestPart): { label: string; p: number }; // "I" 0.71 · "Tipo 5" · "sx" · "VLEF"
  export interface ReviewItem { id: string; kind: QuizItem['kind']; prompt: string; options: { value: number; label: string }[]; answer: number; weight: number }
  export function partItems(r: StoredResult, part: ContestPart): ReviewItem[];   // whole group, questionnaire order
  export function towardItems(r: StoredResult, part: ContestPart, max?: number): ReviewItem[]; // weight>0, desc, ties by order
  export function naturalPick(kind: QuizItem['kind'], value: number): number;   // bipolar → value; likert/choice → value-1
  export function previewResult(r: StoredResult, edits: Answers): StoredResult;  // pure; recalculated via buildResult
  export function revisedCount(first: Answers, now: Answers): number;
  export function withRevision(r: StoredResult, edits: Answers, now: string): { result: StoredResult; droppedChoice: boolean };
  export function composeChoice(module: ContestModule, part: ContestPart, base: string, picked: string): string;
  export function choiceBase(r: StoredResult): string;                // choice?.code ?? officialCode(r)
  export function neighborsForPart(r: StoredResult, part: ContestPart): { code: string; p: number }[]; // max 3, full codes
  export function otherOptions(r: StoredResult, part: ContestPart): string[];   // full codes, official excluded
  export function withChoice(r: StoredResult, part: ContestPart, code: string, reason: string, now: string): StoredResult | null;
  export function withoutChoice(r: StoredResult): StoredResult;
  export function sanitizeContestFields(id: ModuleId, raw: Partial<StoredResult>, answers: Answers): Pick<StoredResult, 'revised' | 'firstAnswers' | 'choice'>;
  export type ShareChoices = Partial<Record<ContestModule, { revised: number; choice: { part: ContestPart; code: string } | null }>>;
  export function shareChoices(results: ResultsMap): ShareChoices;   // only modules with revised>0 or a choice; never reason
  ```

Rules the tests pin:
- **toward weight.** This is the opposite of `declared.ts`'s "against".
  - MBTI part X: only that axis's questions. Weight = how far the answer pushes toward the **official** letter: `MBTI_VALUES[v]` if the official letter is `axis.first`, `-MBTI_VALUES[v]` otherwise.
  - Eneagrama `tipo`: weight = `v-3` for items of the official type, and `3-v` for items of other types.
  - Eneagrama `instinto`: the official instinct's items get `v-3`, other instinct items get `3-v`.
  - AP `ordem`: weight = `4 - |v - pos[aspect]|`, where `pos` comes from `positionsOf(official)`; an answer that matches the official position weighs most.
  - Option labels reuse the quiz labels: `BIPOLAR_LABELS` texts with `a`/`b`, `LIKERT_LABELS`, and the AP option texts. Export `BIPOLAR_LABELS` from `Quiz.tsx` into `src/lib/data/labels-quiz.ts` so `contest.ts` does not import a client component.
- **previewResult.** Merge `edits` over `answers` and recompute with `buildResult` (same `completedAt`). For edited ids, `picks` become `naturalPick`; `times` are kept. Validate first: an edit for an unknown id or with an out-of-range value is ignored.
- **revisedCount.** Count of ids where `now[id] !== first[id]`.
- **withRevision.**
  - `firstAnswers` = the existing `firstAnswers`, else `r.answers`.
  - `revised` = `{count: revisedCount(firstAnswers, newAnswers), at: now}`. When count is 0, delete both `revised` and `firstAnswers`.
  - `droppedChoice` is true when the new `officialCode` equals `choice.code`; that choice is then removed.
  - Declared stays.
- **composeChoice.**
  - mbti: `picked` is the full type.
  - eneagrama `tipo`: `picked` is `'1'..'9'`; result = instinct of `base` + picked.
  - eneagrama `instinto`: `picked` is `sp|so|sx`; result = picked + type of `base`.
  - ap: `picked`.
- **withChoice** returns `null` when:
  - the code is not in `declaredOptions`;
  - the part is invalid;
  - the code equals `officialCode`.
  
  The reason is cleaned of control characters, trimmed and cut to `MAX_REASON`. An empty reason is omitted.
- **neighborsForPart.**
  - MBTI: types in `ranking` whose letter at that axis differs from the official letter, by p desc, max 3.
  - Eneagrama `tipo`: other types by p, composed with `choiceBase`'s instinct.
  - Eneagrama `instinto`: the two other instincts by p, composed with `choiceBase`'s type.
  - AP: `ranking` minus top, max 3.
  - In every case, exclude any code equal to `officialCode`.

- [ ] **Step 1: Fixtures.** `tests/contest-fixtures.ts` builds real `StoredResult`s with `buildResult` from fixed answer maps:
  - `MBTI_ISTP`: all axis answers lean I, S, T, P. Its EI items mix 0 and 1 so the toward ordering is visible.
  - `ENNEA_SP8`: type-8 items = 5, others = 2, sp items = 5, so/sx items = 2.
  - `AP_VLEF`: each answer equals its aspect's position in VLEF.

- [ ] **Step 2: Write failing tests** (`tests/contest.test.ts`):
  ```ts
  it('partes por módulo', () => {
    expect(CONTEST_PARTS.mbti).toEqual(['EI', 'SN', 'TF', 'JP']);
    expect(isContestModule('bigfive')).toBe(false);
    expect(isContestPart('eneagrama', 'EI')).toBe(false);
  });
  it('código oficial completo', () => {
    expect(officialCode(MBTI_ISTP)).toBe('ISTP');
    expect(officialCode(ENNEA_SP8)).toBe('sp8');
    expect(officialCode(AP_VLEF)).toBe('VLEF');
  });
  it('towardItems: só o eixo, no máximo 6, maior peso primeiro', () => {
    const t = towardItems(MBTI_ISTP, 'EI');
    expect(t.length).toBeLessThanOrEqual(6);
    expect(t.every((i) => MBTI_QUESTIONS.find((q) => q.id === i.id)!.axis === 'EI')).toBe(true);
    expect(t.map((i) => i.weight)).toEqual([...t.map((i) => i.weight)].sort((a, b) => b - a));
    expect(t.every((i) => i.weight > 0)).toBe(true);
  });
  it('towardItems do Eneagrama tipo puxa itens do 8 e dos outros', () => { /* ids of type 8 with answer 5 come first */ });
  it('previewResult não muda o original e recalcula', () => {
    const edits = Object.fromEntries(partItems(MBTI_ISTP, 'EI').map((i) => [i.id, 0])); // tudo para E
    const p = previewResult(MBTI_ISTP, edits);
    expect(officialCode(p)[0]).toBe('E');
    expect(officialCode(MBTI_ISTP)).toBe('ISTP');
  });
  it('previewResult ignora id desconhecido e valor fora da faixa', () => {
    expect(previewResult(MBTI_ISTP, { nope: 0, [firstEiId]: 9 }).answers).toEqual(MBTI_ISTP.answers);
  });
  it('revisedCount conta por pergunta; mudar e desmudar volta a 0', () => { /* withRevision twice */ });
  it('withRevision derruba escolha que virou o oficial', () => {
    const chosen = withChoice(MBTI_ISTP, 'EI', 'ESTP', '', T0)!;
    const { result, droppedChoice } = withRevision(chosen, allEiToE, T1);
    expect(droppedChoice).toBe(true);
    expect(result.choice).toBeUndefined();
    expect(result.revised?.count).toBeGreaterThan(0);
  });
  it('composeChoice no Eneagrama: sp8 → 7 → sx', () => {
    const a = composeChoice('eneagrama', 'tipo', 'sp8', '7');
    expect(a).toBe('sp7');
    expect(composeChoice('eneagrama', 'instinto', a, 'sx')).toBe('sx7');
  });
  it('withChoice recusa código inválido, parte inválida e igual ao oficial', () => {
    expect(withChoice(MBTI_ISTP, 'EI', 'XXXX', '', T0)).toBeNull();
    expect(withChoice(MBTI_ISTP, 'tipo', 'INTP', '', T0)).toBeNull();
    expect(withChoice(MBTI_ISTP, 'EI', 'ISTP', '', T0)).toBeNull();
  });
  it('motivo limpo e cortado em 200', () => {
    expect(withChoice(MBTI_ISTP, 'EI', 'INTP', 'a\u0007'.repeat(300), T0)!.choice!.reason!.length).toBe(200);
  });
  it('vizinhos MBTI trocam a letra contestada', () => {
    expect(neighborsForPart(MBTI_ISTP, 'EI').every((n) => n.code[0] === 'E')).toBe(true);
  });
  it('otherOptions exclui o oficial', () => { expect(otherOptions(MBTI_ISTP, 'EI')).not.toContain('ISTP'); });
  it('sanitizeContestFields descarta campos ruins sem lançar', () => {
    expect(sanitizeContestFields('mbti', { choice: { part: 'EI', code: 'ZZZZ', at: T0 } } as never, MBTI_ISTP.answers)).toEqual({});
    expect(sanitizeContestFields('mbti', { revised: { count: -1, at: T0 } } as never, MBTI_ISTP.answers)).toEqual({});
    expect(sanitizeContestFields('bigfive', { choice: { part: 'EI', code: 'INTP', at: T0 } } as never, {})).toEqual({});
  });
  it('shareChoices nunca leva o motivo', () => {
    const r = withChoice(MBTI_ISTP, 'EI', 'INTP', 'segredo', T0)!;
    expect(JSON.stringify(shareChoices({ mbti: r }))).not.toContain('segredo');
    expect(shareChoices({ mbti: MBTI_ISTP })).toEqual({});
  });
  ```
  `sanitizeContestFields` rules:
  - `revised` is kept only when `count` is an integer between 1 and the item count and `at` parses.
  - `firstAnswers` is kept only alongside a kept `revised`, and only if it passes `validateAnswers`.
  - `choice` is kept only for a contest module with a valid part and code, a code different from `officialCode` recomputed from `answers`, and a reason no longer than 200.

- [ ] **Step 3: Run it to watch it fail.** Run `npx vitest run tests/contest.test.ts`. Expected: FAIL, cannot resolve `../src/lib/contest`.
- [ ] **Step 4: Implement** `src/lib/contest.ts` and the `types.ts` fields, and move `BIPOLAR_LABELS` to `src/lib/data/labels-quiz.ts` (`Quiz.tsx` imports it from there).
- [ ] **Step 5: Run it to watch it pass.** Run `npx vitest run && npx tsc --noEmit -p .`. Expected: all green, tsc exit 0.
- [ ] **Step 6: Commit.** `git add src/lib/contest.ts src/lib/types.ts src/lib/data/labels-quiz.ts src/components/Quiz.tsx tests/contest.test.ts tests/contest-fixtures.ts && git commit -m "Contestação: lógica pura (partes, revisão, escolha)"`

---

### Task 2: Persistence in the browser (`storage.ts`)

**Files:**
- Modify: `src/lib/storage.ts`
- Test: `tests/contest-storage.test.ts`

**Interfaces:**
- Consumes: `withRevision`, `withChoice`, `withoutChoice`, `sanitizeContestFields` (Task 1).
- Produces:
  ```ts
  export function saveRevision(module: ContestModule, edits: Answers): { ok: boolean; droppedChoice: boolean };
  export function saveChoice(module: ContestModule, part: ContestPart, code: string, reason: string): boolean;
  export function clearChoice(module: ContestModule): boolean;
  // resultsSignature now: `${id}@${completedAt}` + (revised ? `~r${revised.at}` : '') + (choice ? `~c${choice.at}` : '')
  ```
- `loadVerifiedResults` and `importResults` spread `sanitizeContestFields(id, r, answers)`, next to `declaredField`. `exportResults` already exports the raw stored map, so the new fields go along.

- [ ] **Step 1: Failing tests.** Stub `window` with an in-memory `localStorage`, via `vi.stubGlobal('window', { localStorage: fake })`, plus `vi.resetModules()` and a dynamic import of storage per test, since `persistent` is cached.
  - Save `MBTI_ISTP`, call `saveRevision('mbti', allEiToE)`, then `loadVerifiedResults().mbti.revised.count > 0` and the official result starts with E.
  - Run `saveChoice`, then `clearChoice`, and check `choice` is gone.
  - Write `{choice:{code:'ZZZZ'}}` raw into storage: it loads without `choice`, and the result is still present.
  - `resultsSignature` changes after `saveChoice`, and `sameSignature(before, after)` is false.
  - Export, then import into an empty storage: `choice` and `revised` survive.
  - `completeModule` on the same module drops `choice`.
- [ ] **Step 2: Run it to watch it fail.** Run `npx vitest run tests/contest-storage.test.ts`. Expected: FAIL, `saveRevision` is not a function.
- [ ] **Step 3: Implement.**
- [ ] **Step 4: Run it to watch it pass.** Run `npx vitest run && npx tsc --noEmit -p .`. Expected: green.
- [ ] **Step 5: Commit.** `git commit -m "Contestação: salvar revisão e escolha no navegador"` (stage only these files).

---

### Task 3: Strike-through in the share link (DB + server)

**Files:**
- Modify: `src/lib/share.ts`, `src/app/api/results/route.ts`, `src/components/ShareBox.tsx`, `src/app/r/[id]/page.tsx`, `supabase/schema.sql` (and root `schema.sql` if it is a copy; check with `diff`), `src/lib/supabase-server.ts`
- Test: `tests/share.test.ts` (extend)

**Interfaces:**
- Consumes: `shareChoices`, `isContestModule`, `isContestPart`, `officialCode` (Task 1).
- Produces:
  ```ts
  // share.ts
  export function parseChoices(raw: unknown, modules: SharedModules): ShareChoices; // validated against recomputed modules
  PreparedShare.choices: ShareChoices;
  export function resultsInsert(row: Omit<ResultsRow,'choices'>, choices: ShareChoices): ResultsRow; // omits `choices` key when {}
  // supabase-server.ts
  export function isMissingColumn(error: { code?: string } | null): boolean; // code '42703'
  ```
- `parseChoices` rules:
  - Only modules present in `modules` and contestable.
  - `revised`: integer, clamped to `0..getItems(id).length`; non-numbers become 0.
  - `choice`: kept only with a valid part, a code in `declaredOptions`, and a code `!== officialCode(modules[id])`. Otherwise it becomes `null`.
  - Every other key is dropped, `reason` included.
  - An entry with `revised === 0 && choice === null` is dropped.
- ShareBox sends `{ consent, modules, choices: shareChoices(results) }`.
- Schema, idempotent and in the existing style: `alter table public.results add column if not exists choices jsonb;`
- `/r/[id]`:
  - select `'created_at, modules, choices'`;
  - if `isMissingColumn(error)`, retry with `'created_at, modules'`;
  - parse `choices` with `parseChoices(data.choices, modules)`, so stored data is never trusted.
  - The page renders `ChoiceMark` from Task 5. Until Task 5, pass the parsed value through; the render is wired in Task 5.

- [ ] **Step 1: Failing tests** in `tests/share.test.ts`:
  - a valid choice is kept;
  - a choice for a module not sent is dropped;
  - a code equal to the recomputed official result becomes `choice: null` and the entry is dropped if `revised` is 0;
  - `revised: 999` is clamped to the item count;
  - `reason: 'x'` is absent from the output;
  - `resultsInsert(row, {})` has no `choices` key;
  - `prepareShare` with no `choices` still works, with `choices` equal to `{}`.
- [ ] **Step 2: Run it to watch it fail.** Run `npx vitest run tests/share.test.ts`. Expected: FAIL.
- [ ] **Step 3: Implement** (share.ts, route, ShareBox, schema, `isMissingColumn`, select retry).
- [ ] **Step 4: Run it to watch it pass.** Run `npx vitest run && npx tsc --noEmit -p .`. Expected: green.
- [ ] **Step 5: Commit.** `git commit -m "Contestação: rasura no link de compartilhamento"`

---

### Task 4: Anonymous contest statistics (`contests` table + route)

**Files:**
- Create: `src/lib/contests.ts`, `src/app/api/contests/route.ts`
- Modify: `supabase/schema.sql`
- Test: `tests/contests.test.ts`

**Interfaces:**
- Produces:
  ```ts
  export interface ContestRow { module: ContestModule; part: ContestPart; official_code: string; chosen_code: string; revised_count: number }
  export function parseContest(body: unknown): { ok: true; row: ContestRow } | { ok: false; error: string };
  ```
- Body sent by the client: `{ module, part, official, chosen, revised }`.
- Rules:
  - both codes are in `declaredOptions` and differ from each other;
  - the part is valid for the module;
  - `revised` is an integer between 0 and the item count;
  - any other key is ignored (the test sends `reason` and checks it is not in `row`).
- Route: copy of `src/app/api/feedback/route.ts`, with rate key `ct:`, limit 30 per 10 min, body max 2_000 bytes, insert `{...row, app_version: SITE.version}`. Error copy: "O envio anônimo ainda não foi ativado neste site." for 503.
- Schema:
  ```sql
  create table if not exists public.contests (
    id bigint generated always as identity primary key,
    created_at timestamptz not null default now(),
    module text not null check (module in ('mbti','eneagrama','ap')),
    part text not null check (part in ('EI','SN','TF','JP','tipo','instinto','ordem')),
    official_code text not null check (char_length(official_code) <= 8),
    chosen_code text not null check (char_length(chosen_code) <= 8),
    revised_count int not null check (revised_count between 0 and 200),
    app_version text
  );
  alter table public.contests enable row level security;
  ```
  Also add `contests` to whatever grant/revoke block already covers `feedback`. Read the rest of `schema.sql` and mirror it.

- [ ] **Step 1: Failing tests:**
  - a valid body is accepted;
  - a Big Five module is rejected;
  - equal codes are rejected;
  - an invalid part is rejected;
  - `revised: -1` is rejected;
  - `reason` never appears in `row`.
- [ ] **Step 2: Run it to watch it fail.** Run `npx vitest run tests/contests.test.ts`. Expected: FAIL.
- [ ] **Step 3: Implement.**
- [ ] **Step 4: Run it to watch it pass.** Run `npx vitest run && npx tsc --noEmit -p .`. Expected: green.
- [ ] **Step 5: Commit.** `git commit -m "Contestação: estatística anônima opcional"`

---

### Task 5: `ChoiceMark` component (rasura display)

**Files:**
- Create: `src/components/results/ChoiceMark.tsx`
- Modify: `src/app/globals.css` (class `.rasura`: `text-decoration: line-through`, official still readable, wraps at 375px), `src/app/r/[id]/page.tsx` (render it per module)
- Test: `tests/choice-mark.test.ts`

**Interfaces:**
- Consumes: `officialCode`, `partValue`, `declaredLabel`, `chanceText`.
- Produces:
  ```tsx
  export function ChoiceMark(props: {
    result: ModuleResult;
    revised: number;                       // 0 = none
    choice: { part: ContestPart; code: string; reason?: string } | null;
    audience: 'self' | 'public';           // self: "escolha sua" + reason + slot for actions; public: "escolha da pessoa", never reason
    actions?: ReactNode;                   // dossiê passes the "voltar ao oficial" button
  }): JSX.Element | null;                  // null when revised===0 && !choice
  ```
- Copy:
  - with a choice: `<s className="rasura">{official label}</s> {chosen label} · escolha sua|da pessoa`;
  - next line: `Oficial pelas respostas: {label} {chanceText(p)}`, plus ` · N respostas revisadas` when revised > 0 (`1 resposta revisada` when there is one);
  - revised only, no choice: just `N respostas revisadas`;
  - the reason shows as `"…" (só você vê)` only when `audience === 'self'`.
  
  Labels use `declaredLabel` (`Tipo 8 · sp`).

- [ ] **Step 1: Failing tests** (renderToStaticMarkup, the style of `tests/leituras-card.test.ts`):
  - `self` with a choice and a reason: the text has the official label inside `<s`, the chosen label, "escolha sua", the reason and "(só você vê)".
  - `public` with the same input: no reason, "escolha da pessoa".
  - revised 1 with no choice: "1 resposta revisada".
  - revised 0 with no choice: empty string.
  - a reason containing `<script>` is escaped.
- [ ] **Step 2: Run it to watch it fail.** Run `npx vitest run tests/choice-mark.test.ts`. Expected: FAIL.
- [ ] **Step 3: Implement**, and render it in `/r/[id]` per module with `audience="public"`.
- [ ] **Step 4: Run it to watch it pass.** Run `npx vitest run && npx tsc --noEmit -p .`. Expected: green.
- [ ] **Step 5: Commit.** `git commit -m "Contestação: rasura no dossiê compartilhado"`

---

### Task 6: Review page `/revisar/[modulo]` and dossiê wiring

**Files:**
- Create: `src/app/revisar/[modulo]/page.tsx` (server wrapper: metadata with `robots: { index: false }`, reads `params`/`searchParams`, renders the client component), `src/components/Revisao.tsx` (`'use client'`)
- Modify: `src/components/Dossie.tsx`, `src/components/results/LeiturasCard.tsx`
- Test: `tests/leituras-card.test.ts` (extend), `tests/revisao.test.ts`

**Interfaces:**
- Consumes: everything from Task 1; `saveRevision`, `saveChoice`, `clearChoice`, `loadVerifiedResults` (Task 2); `ChoiceMark` (Task 5); `leiturasFor`, `neighborsOf`, `topsOf` (`src/lib/leituras.ts`); `fetchJson` (`src/lib/http.ts`) for `/api/contests`.
- Produces:
  - `LeiturasCard` gets an optional prop `choiceTops?: { system: LeituraSystem; code: string } | null`. When it is set, an extra line follows: "Com a sua escolha ({label}), a comunidade diz…", listing the titles of `leiturasFor` with that system swapped. It shows "Nada curado para essa combinação ainda." when there are none.
  - `contestLeituras(results, module, neighbors)` in `src/lib/contest.ts` returns `leiturasFor` for the official tops, unioned with each neighbor swapped in, deduped by `id`, for the last-resort section. Add its test to `tests/contest.test.ts`.

Page behavior (spec "Fluxo", step 2 and step 4):
- **Bad input.** An invalid `modulo`/`parte`, or no stored result, gives a notice "Não há o que revisar aqui." with a link back to `/resultado`.
- **Header and list.**
  - Header: "Você tirou **{partValue.label}** ({chanceText})", followed by the spec's intro copy.
  - Then `towardItems` as radio groups showing natural option order and the person's answer preselected.
  - A "ver todas desse grupo" toggle shows the rest of `partItems`.
- **Preview.** When any edit differs, show "Com essas mudanças: **{label} {chance}** (antes {label} {chance})", using the whole-module official code via `previewResult`.
- **Buttons.**
  - **Salvar revisão** is disabled until an edit differs. It calls `saveRevision`, then goes to `/resultado?revisado={modulo}{droppedChoice ? '&chegou=1' : ''}#${modulo}`.
  - **Descartar** returns to `/resultado#modulo` without saving.
  - **Ainda não me reconheço** reveals the last-resort section, and its button text warns "(as mudanças não salvas serão descartadas)" when there are edits.
- **Last resort.**
  - Neighbors with chances, as radio choices.
  - `contestLeituras` titles, each linking to `/leituras`.
  - "Outro tipo…" opens a `<select>` of `otherOptions`.
  - A reason `<textarea maxLength=200>` labeled "Por que (só você vê)".
  - The unticked checkbox "Enviar anonimamente para melhorar o teste".
  - **Marcar como minha leitura** runs `saveChoice`. If the box is ticked, it then POSTs to `/api/contests`, and a failure there never blocks: the choice is already saved and a small notice is shown. Then it goes to `/resultado#modulo`.

Dossiê:
- **Contest buttons.** Each contestable module gets a "Não me reconheço nisso" button.
  - MBTI: it opens an inline letter picker, "Qual letra não bate?", with one link per letter of the official type to `/revisar/mbti?parte={axis}`.
  - Eneagrama: it opens a picker with two links, "o tipo" and "o instinto".
  - AP: a direct link with `parte=ordem`.
- **Rasura.** `ChoiceMark` with `audience="self"`, with a "voltar ao oficial" button that calls `clearChoice` and reloads the state.
- **Notices.**
  - With `?chegou=1`: "Sua revisão chegou no tipo que você tinha escolhido." (`notice-info`).
  - With `?revisado=`: "Revisão salva. O resultado foi recalculado." (`notice-info`).
- **Tensions.** Pass `choiceTops` to `LeiturasCard` from the first module with a choice, in mbti → eneagrama → ap order. The eneagrama code given to leituras is the type digit only.

- [ ] **Step 1: Failing tests.**
  - `LeiturasCard` with `choiceTops` renders the extra line and the matching titles.
  - `contestLeituras` dedupes.
  - `tests/revisao.test.ts`: render `Revisao` with `initialResults` (a prop used only to inject state for tests; in production it reads `loadVerifiedResults` in an effect) and check the header text, at most 6 radio groups, and a disabled Salvar.
- [ ] **Step 2: Run it to watch it fail.** Run `npx vitest run tests/leituras-card.test.ts tests/revisao.test.ts tests/contest.test.ts`. Expected: FAIL.
- [ ] **Step 3: Implement** the page, `Revisao`, the Dossie wiring and the `LeiturasCard` prop.
- [ ] **Step 4: Run it to watch it pass.** Run `npx vitest run && npx tsc --noEmit -p .`. Expected: green.
- [ ] **Step 5: Commit.** `git commit -m "Contestação: página de revisão e dossiê"`

---

## Final checks

- [ ] `npx tsc --noEmit -p . && npx vitest run && npx next build`. Expected: all exit 0, and the build lists `/revisar/[modulo]` and `/api/contests`.
- [ ] Browser check on the local preview ("arquivo-psiquico" config, restart after the build).
  - **Use a clean browser profile or a test-only origin state.** Do NOT overwrite the user's existing localhost results. Import a test export file you generate from fixtures instead, then remove it.
  - **Flow.** In the dossiê, run "Não me reconheço nisso" → MBTI letter → change answers → preview → Salvar, and check the "N respostas revisadas" mark appears. Then contest again → last resort → choose → check the rasura shows, then "voltar ao oficial".
  - **Edge cases.** Check `/revisar/bigfive` and `?parte=xx` both show the notice. At 375px, `scrollWidth` equals the viewport on `/revisar/mbti?parte=EI` and on `/resultado`.
- [ ] No share link or contest row is created against the production DB from local (there is no DB locally, so the online buttons must show the "ainda não ativado" message).
