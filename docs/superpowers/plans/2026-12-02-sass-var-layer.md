# Sass-variable layer cut: implementation plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Remove redundant and single-use names from the Sass-to-CSS-variable bridge, with every stage proven to leave rendered styling unchanged.

**Architecture:** Three small tools (a variable-usage report, a resolved-CSS differ, a per-substitution equivalence checker) and one generator change come first. Four stages then use them: remove dead maps, rename config passthroughs to `--config-<key>`, inline single-use values, delete leftovers. Each stage is its own worktree, commit and merge into `hbx-conversion`.

**Tech Stack:** Node ESM scripts under `scripts/`, Vitest, postcss, `@tailwindcss/postcss`, Sass (Stencil functions), Vite dev server, Edge via claude-in-chrome.

**Spec:** `docs/superpowers/specs/2026-12-02-sass-var-layer-design.md` (read it first; its numbered "Rules settled after the builder check" bind every task).

## Global Constraints

- `--config-X` means "X is a key in `config.json`"; one name per key; no `setting-` prefix after stage 2. Keys read as font family or weight keep a kind prefix: `--config-family-<key>`, `--config-weight-<key>`. Derived values keep `--sass-*`.
- The type vocabulary stays declared and named as today: `fontSize-largest`, `fontSize-larger`, `fontSize-large`, `fontSize-small`, `fontSize-smaller`, `fontSize-smallest`, `fontFamily-sans`, `fontFamily-headings`.
- Inline rule: a value read at one site, or only inside one unit, is written at the site and loses its variable. Unit = one `.tsx` file, or a folder under `src/templates/components/<name>/` that exists for one component; `_tailwind.scss`, `_difficult-for-now.scss` and `assets/js/theme/common/runtime-classes.js` are one unit each.
- Config passthroughs are never inlined. Wrapped values (`rgba(stencilColor(k), 0.9)`) and svg data URIs stay `--sass-*` and stay declared.
- A Sass declaration is deleted only when no `$name` reader remains; a Sass reader of a config value is rewritten to `stencilX("<key>")` in place.
- Never change a value, colour, `config.json` setting, or any `--color-*` / `--spacing-*` / `--global*` / `--cks*` name (the 48 aliases in `assets/scss/vendor/oww/_oww-custom.scss` stay).
- Pass bar: equal computed values, never a visual difference. Utilities keep the literal `var()` syntax and are complete class tokens (never assembled from fragments).
- Work in a git worktree per stage; never commit to `hbx-conversion` directly; never commit `config.stencil.json`, `secrets.stencil.json`, `.hbx` or `node_modules`; never add to the cart or submit forms on the live store; Conventional Commits, subject at most 50 characters, end with `Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>`.
- Sub-processors use model `sonnet` unless the developer approves otherwise.

## Review Focus

1. Store-read alias names change or vanish. Pinned by Task 4 test (g) (the oww alias block yields only its key reads) and the stage gate (resolved diff of the sheet).
2. A hover, `no-js`, modal or error variant loses its rule when a class token is rewritten. Pinned by Task 3 (variants in the substitution fixtures).
3. A rewrite produces a class Tailwind cannot scan (split string, template literal). Pinned by Task 3 (`compileTokens` must emit a rule for every new token).
4. A `--config-<key>` read for a key that is also a declared `$name` is emitted twice or with a different value. Pinned by Task 4.
5. A key whose setting is a font string, a number or an image is read through the wrong Stencil function. Pinned by Task 4.

## Stage gate (run at the end of every stage task)

1. `npx vitest run scripts` all pass; `npm run check-bridge`, `npx tsc -b`, `npm run design` exit 0.
2. Baseline: `git worktree add <path>-base --detach <stage start commit>`, with `node_modules` junction, `.hbx`, and the two stencil json files copied in (spec rule 7). Start one dev server per tree (`npx vite --port 5175 --strictPort` baseline, `5176` stage). Restart the stage server after editing `_tailwind.scss`, `_difficult-for-now.scss`, or any partial they import.
3. Save both theme sheets: `curl -s http://localhost:<port>/stencil/00000000-0000-0000-0000-000000000001/css/theme-00000000-0000-0000-0000-000000000001.css -o <name>.css`; run `node scripts/resolved-css-diff.mjs before.css after.css`. Expected: `no differences` (stage 3 math inlines: only entries listed in the stage's `calc` allowlist).
4. `node scripts/equivalence-check.mjs substitutions.json before.css after.css` prints `0 mismatches`.
5. Edge computed-style diff (spec check 3) on home, `/search.php?search_query=shirt`, `/bs6030-oxford-shirt/`: zero differences other than the 24 `card-carousel--4x5__card` elements that already differ between two checkouts; tabs and pagination synthetic tests at 500/700/1000/1400 px for stages touching them.
6. Stop both servers, delete the stencil json copies, commit, `ExitWorktree keep`, merge `--no-ff` into `hbx-conversion`, remove the stage worktree, the baseline worktree and the branch.

## File Structure

- Create `scripts/tailwind/usage.mjs` (+ `usage.test.mjs`): variable-usage report. CLI `scripts/var-usage.mjs`.
- Create `scripts/tailwind/resolved.mjs` (+ `resolved.test.mjs`): `var()` resolution and sheet diff. CLI `scripts/resolved-css-diff.mjs`.
- Create `scripts/tailwind/equivalence.mjs` (+ `equivalence.test.mjs`): per-substitution checker. CLI `scripts/equivalence-check.mjs`.
- Modify `scripts/tailwind/bridge.mjs`, `scripts/generate-bridge.mjs` (+ `bridge.test.mjs`): `--config-<key>` reads.
- Modify per stage: `assets/scss/settings/_settings*.scss`, `src/**`, `assets/js/theme/common/runtime-classes.js`, `assets/scss/**`, `assets/scss/settings/global/_css-vars.scss` (generated), docs.

---

### Task 1: Variable-usage report

**Files:** Create `scripts/tailwind/usage.mjs`, `scripts/tailwind/usage.test.mjs`, `scripts/var-usage.mjs`.

**Interfaces:**
- Produces `unitOf(path: string): string` per the unit rule above (normalises `\` to `/`; `src/templates/components/<name>/**` returns `components/<name>`; any other file returns its own path).
- Produces `varUsage(settings: File[], readers: File[]): UsageRow[]` with `File = {path: string, text: string}` and `UsageRow = {name: string, shape: "literal"|"passthrough"|"wrapped"|"derived"|"svg", def: string, cssReads: Record<string, number>, sassReads: Record<string, number>}`; `cssReads` counts `--config-NAME` / `--sass-NAME` per file, `sassReads` counts `$NAME` per file (excluding the declaration itself and comments); `_css-vars.scss` and the oww alias `:root` block are not readers.
- Produces `classify(row: UsageRow): "unread"|"single"|"one-unit"|"shared"` using `unitOf` over `cssReads` and `sassReads` combined.

- [ ] **Step 1: Write failing tests** in `usage.test.mjs`: `unitOf("src/templates/components/cart/totals.tsx") === "components/cart"`; `unitOf("src/server/formParts.tsx") === "src/server/formParts.tsx"`; a fixture with `$a: stencilColor("a");` read once as `--config-a` in one file classifies `single`; read in two files of `components/cart` classifies `one-unit`; read in two units classifies `shared`; unread classifies `unread`; a `$b` read only by `$c: $b + 1;` has `sassReads` of 1 and is not `unread`; `rgba(stencilColor("x"), 0.9)` has shape `wrapped`; `url("data:...")` has shape `svg`.
- [ ] **Step 2:** `npx vitest run scripts/tailwind/usage.test.mjs`. Expected: FAIL (module not found).
- [ ] **Step 3: Implement** the three functions in `usage.mjs`, reusing `scanVariables`' comment stripping approach from `bridge.mjs`. `scripts/var-usage.mjs` walks `assets/scss/settings/_settings*.scss` as settings and `src/`, `assets/js/`, `assets/scss/` as readers, prints a table of counts by `shape` x `classify`, and `--list <class>` prints the names.
- [ ] **Step 4:** run the test. Expected: PASS. Run `node scripts/var-usage.mjs`; expected counts within a few of the spec's table (12 unread passthroughs, 111 single).
- [ ] **Step 5: Commit** `chore: add sass variable usage report`.

### Task 2: Resolved-CSS differ

**Files:** Create `scripts/tailwind/resolved.mjs`, `resolved.test.mjs`, `scripts/resolved-css-diff.mjs`.

**Interfaces:**
- Produces `rootVars(css: string): Map<string, string>` (custom properties declared in any `:root` rule at any depth; last declaration wins).
- Produces `resolveValue(value: string, vars: Map<string,string>): string` (substitutes `var(--x)` and `var(--x, fallback)` recursively; a cycle or an undefined variable with no fallback is left as the original `var(...)` text).
- Produces `resolvedEntries(css: string): string[]` sorted; one entry per rule: `<at-rule chain> <U+241F> <resolved declarations, custom-property declarations excluded, whitespace normalised, selector excluded>`.
- Produces `diffResolved(before: string, after: string): {onlyBefore: string[], onlyAfter: string[]}` as multiset difference.
- CLI prints `no differences` and exits 0, or the two lists and exits 1.

- [ ] **Step 1: Write failing tests**: `resolveValue("var(--a)", new Map([["--a","1px"]])) === "1px"`; fallback used when undefined; nested `--a: var(--b)`; cycle left unresolved; `diffResolved` of two sheets that differ only by a renamed class and a renamed variable with the same value returns empty lists; a changed value returns it in both lists.
- [ ] **Step 2:** run; expected FAIL.
- [ ] **Step 3: Implement** with `postcss` (already a dependency; see `theme.test.mjs`). The at-rule chain is the ancestors' `name params` joined.
- [ ] **Step 4:** run; expected PASS. Sanity: run the CLI on the same saved sheet twice; expected `no differences`.
- [ ] **Step 5: Commit** `chore: add resolved css differ`.

### Task 3: Per-substitution equivalence checker

**Files:** Create `scripts/tailwind/equivalence.mjs`, `equivalence.test.mjs`, `scripts/equivalence-check.mjs`.

**Interfaces:**
- Consumes `rootVars`, `resolveValue` from Task 2.
- Produces `compileTokens(tokens: string[]): Promise<string>`, the way `theme.test.mjs` `compile` does (real `_tailwind.scss` entry plus `@source inline(...)`).
- Produces `checkSubstitutions(pairs: Array<[string, string]>, beforeVars: Map<string,string>, afterVars: Map<string,string>): Promise<Mismatch[]>`, `Mismatch = {before: string, after: string, beforeDecls: string, afterDecls: string}`. For each pair it compiles both tokens, resolves each against its own variable map, and compares declaration bodies (selector excluded, variants and at-rule chain included). A token with no emitted rule is a mismatch.
- CLI reads `substitutions.json` (`[[before, after], ...]`), the two sheets, prints `<n> mismatches`, exits 1 if any.

- [ ] **Step 1: Write failing tests**: `bg-(--config-buttonStyle-primary-color)` -> `bg-(--config-button--primary-color)` with maps giving both the same value returns no mismatch; the same pair with different values returns one; `hover:p-(--sass-a)` -> `hover:p-[4px]` with `--sass-a: 4px` matches and keeps the `:hover` variant; a pair whose new token is not a valid utility returns a mismatch; `[:where(&)]:p-(--sass-a)` -> `[:where(&)]:p-[4px]` matches (arbitrary variant preserved).
- [ ] **Step 2:** run; expected FAIL.
- [ ] **Step 3: Implement.** Reuse the compile approach from `scripts/tailwind/theme.test.mjs`.
- [ ] **Step 4:** run; expected PASS.
- [ ] **Step 5: Commit** `chore: add substitution equivalence check`.

### Task 4: Generator reads `--config-<key>`

**Files:** Modify `scripts/tailwind/bridge.mjs`, `scripts/generate-bridge.mjs`, `scripts/tailwind/bridge.test.mjs`.

**Interfaces:**
- Produces `scanConfigReads(files: File[], settings: Record<string, unknown>): Array<{fn: StencilFn, key: string}>`: for every `--config-<key>` (and `--config-family-<key>` / `--config-weight-<key>`) occurrence whose `<key>` is in `settings`, one entry; `fn` chosen from the value: hex colour -> `stencilColor`, font string (`Family_Weight` shape, as in `config.json` `body-font`) with `family-` / `weight-` prefix -> `stencilFontFamily` / `stencilFontWeight`, number -> `stencilNumber`, other string -> `stencilString`; image and boolean values are skipped.
- Produces `configName(fn: StencilFn, key: string): string`: `key`, `family-<key>`, `weight-<key>`.
- Changes `renderBridge(names, settings, direct)` so a declared `$name` equal to a config-read key is emitted once, as `--config-<key>`; if the declaration is not a direct setting of that key, `generate-bridge.mjs` fails with the name and both values.

- [ ] **Step 1: Write failing tests**: (a) `scanConfigReads` for `--config-color-primary` with `{"color-primary": "#ee0700"}` returns `[{fn:"stencilColor", key:"color-primary"}]`; (b) `--config-family-body-font` returns `stencilFontFamily`; (c) `--config-weight-body-font` returns `stencilFontWeight`; (d) a key holding an image path is skipped; (e) `renderBridge` with declared `color-primary` direct and a config read of the same key prints one `bridge("config", "color-primary", ...)` line; (f) a declared name equal to a key but assigned `stencilColor("other")` throws; (g) oww aliases untouched: scanning `_oww-custom.scss` content `--color-primary: var(--config-color-primary);` yields only the `color-primary` read.
- [ ] **Step 2:** run `npx vitest run scripts/tailwind/bridge.test.mjs`; expected FAIL on the new cases only.
- [ ] **Step 3: Implement**; wire `scanConfigReads` into `generate-bridge.mjs` beside `scanMarkupSettings` (which stays until stage 2 retires the `setting-` form). Existing tests must still pass.
- [ ] **Step 4:** full `npx vitest run scripts`; `npm run check-bridge` (no change expected since no file reads the new form yet). Expected PASS.
- [ ] **Step 5: Commit** `feat: bridge reads --config-<key>`.

### Task 5: Stage 1, remove what nothing reads

**Files:** Modify `assets/scss/settings/_settings-maps.scss`, `assets/scss/settings/global/_css-vars.scss` (regenerated).

- [ ] **Step 1:** `node scripts/var-usage.mjs --list unread` and grep for callers; confirm `container(`, `overlay(`, `fontSize(`, `lineHeight(`, `fontFamily(` have no caller outside `_settings-maps.scss`.
- [ ] **Step 2:** delete `$containersMap`, `$overlaysMap`, `$fontSizeMap`, `$lineHeightMap`, `$fontFamilyMap` and their five functions from `_settings-maps.scss`; delete any `$` declaration in `_settings-global.scss` / `_settings.scss` that then has no reader (`node scripts/var-usage.mjs --list unread` plus the `$name` recount). Leave `color()` and `spacing()`.
- [ ] **Step 3:** `npm run generate-bridge`, then the stage gate. `substitutions.json` is empty (no class changed); skip gate step 4.
- [ ] **Step 4: Commit** `refactor: drop unused settings maps`; merge.

### Task 6: Stage 2, rename config passthroughs

**Files:** Create `scripts/rename-config-vars.mjs` (throwaway-quality, committed); modify `src/**`, `assets/js/**`, `assets/scss/**`, `assets/scss/settings/_settings.scss`, `_settings-global.scss`, `_settings-maps.scss`, generated `_css-vars.scss`.

**Interfaces:**
- Produces `scripts/rename-config-vars.mjs --write`: builds the mapping `alias -> key` from every `$alias: stencilX("key")` declaration (direct only), excluding the type vocabulary; rewrites `--config-<alias>` and `--config-setting-<key>` to `--config-<configName(fn,key)>` in `src/`, `assets/js/`, `assets/scss/` (including `@apply` lines and the oww alias values); rewrites `$alias` readers inside Sass to `stencilX("key")`; deletes the declarations with no remaining `$` reader; writes `substitutions.json` of every distinct `[beforeToken, afterToken]` class token pair changed.

- [ ] **Step 1: Write a failing test** `scripts/rename-config-vars.test.mjs` on fixtures: `px-(--config-buttonStyle-primary-color)` becomes `px-(--config-button--primary-color)`; `--config-setting-color-primary` becomes `--config-color-primary`; `$tabs-bottom-border: 1px solid $body-bg;` becomes `... stencilColor("body-bg")`; a fixture alias in the type vocabulary is left alone; a declaration still read by `$x` is kept.
- [ ] **Step 2:** run; expected FAIL.
- [ ] **Step 3: Implement** the script (pure `renameAll(files, declarations) -> {files, substitutions}` exported for the test; CLI does the I/O).
- [ ] **Step 4:** run the test; expected PASS. Run `node scripts/rename-config-vars.mjs --write`, `npm run generate-bridge`, then confirm the names the store reads are untouched: `git diff -- assets/scss/vendor/oww/_oww-custom.scss` changes only the right-hand sides.
- [ ] **Step 5:** stage gate (all six steps; also fetch home, a listing and a product HTML and confirm they contain no `--config-` token, per spec rule 4; if any appears, stop and ask).
- [ ] **Step 6: Commit** `refactor: name config vars by config key`; merge.

### Task 7: Stage 3, inline single-use values

One commit per unit, in this order: `src/server/componentParts.tsx`, `src/server/formParts.tsx`, `assets/scss/tailwind/_tailwind.scss`, `assets/scss/tailwind/_difficult-for-now.scss`, `assets/js/theme/common/runtime-classes.js`, then each remaining `src/templates/components/<name>/` folder and page file, ordered by candidate count from `node scripts/var-usage.mjs --list single`.

**Files:** per unit, that unit's file(s); `assets/scss/settings/_settings*.scss` (delete the declaration once its last read is inlined); regenerated `_css-vars.scss`.

For each unit:
- [ ] **Step 1:** `node scripts/var-usage.mjs --list single` and `--list one-unit`; take the names whose only reads are in this unit and that are not config passthroughs, wrapped values or svg.
- [ ] **Step 2:** rewrite each read to the literal: a standard utility where one exists (`inline-block`, `cursor-pointer`, `uppercase`), otherwise an arbitrary value (`px-[30px]`, `border-[1px_solid_#8a8a8a]`); in SCSS, the plain declaration. Math values: the resolved literal, or `calc()` over the retained shared spacing names if that reproduces the same computed value. Record every changed token as a pair in `substitutions.json`; list any `calc` pair in the stage's allowlist file.
- [ ] **Step 3:** delete the now-unread Sass declarations; `npm run generate-bridge`.
- [ ] **Step 4:** stage gate (steps 1-5; merge happens once per unit).
- [ ] **Step 5: Commit** `refactor: inline <unit> settings`; merge.

### Task 8: Stage 4, delete leftovers and update the docs

**Files:** Modify `assets/scss/settings/*.scss`, `scripts/generate-bridge.mjs` (drop `scanMarkupSettings` and the `settingName` `setting-` form once no file reads it), `docs/design/README.md`, the bible section "Variable naming and utility syntax" in `docs/design/bible/sections/` (rebuild with `npm run design`), `assets/scss/tailwind/_tailwind.scss` header comment, `CHANGELOG.md`.

- [ ] **Step 1:** `node scripts/var-usage.mjs --list unread`; delete every remaining unread declaration (not the 12 the oww aliases keep alive, and not the retained scales); delete `color()` if no caller remains.
- [ ] **Step 2:** remove the `setting-` code path from the generator; update `bridge.test.mjs`; confirm `grep -r "config-setting-" src assets scripts docs` finds nothing outside this plan and the spec.
- [ ] **Step 3:** docs: describe `--config-<key>` rule, the type-vocabulary exception, and where design values live now; add a `CHANGELOG.md` entry.
- [ ] **Step 4:** stage gate; record final line counts of `_settings.scss`, `_settings-global.scss`, `_settings-maps.scss` and `_css-vars.scss` in the commit body.
- [ ] **Step 5: Commit** `refactor: remove leftover settings`; merge.
