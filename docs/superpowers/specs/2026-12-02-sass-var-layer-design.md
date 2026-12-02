# Cutting the Sass-variable layer

Status: draft for approval. Date: 2026-12-02. Repo: marketplace-hbx (`hbx-conversion`).

## Intent

The theme's design values reach the markup through four hops: a Sass variable in `assets/scss/settings/*.scss`, a generated bridge line in `_css-vars.scss`, a CSS custom property, and a Tailwind arbitrary-value class such as `px-(--sass-input-padding)`. The developer wants to audit the design by reading the markup and a small number of files. Most of the 337 emitted names (323 declared Sass variables plus 51 generated `--config-setting-*` twins, minus overlap) are noise on that path: they rename a config key, repeat a literal that is used once, or exist only because another dead name reads them.

Goal: reduce the layer so that a value is either visible at its call site or traceable by name to `config.json`, and everything left in `settings/*.scss` is a value that is genuinely computed or genuinely shared.

## Findings (measured 2026-12-02, after the design-tokens and bridge-twin cuts)

Reads are counted in `src/**`, `assets/js/**` and `assets/scss/**` excluding the generated bridge, the settings files, and the oww alias block (which only re-exports names).

| Kind of value | Unread | 1 read site | 2-3 sites | 4+ sites | Total |
|---|---|---|---|---|---|
| Plain literal (`inline-block`, `4px`, `pointer`) | 0 | 68 | 51 | 50 | 169 |
| Config passthrough (`stencilColor("button--primary-color")`) | 12 | 16 | 27 | 46 | 101 |
| Sass math (`spacing(single) + spacing(half)`) | 0 | 23 | 18 | 17 | 58 |
| rgba of a config value, svg data URI | 0 | 4 | 3 | 2 | 9 |

- Of the 107 config passthrough declarations, 54 already have a Sass name equal to the `config.json` key (625 read sites), 4 differ only in dashes (28 sites), and 49 are real renames (423 sites). No alias collides with a different key.
- The 12 unread names (`color-whitesBase`, `color-grey`, `color-primaryDark`, ...) are kept alive only because the `:root` alias block in `assets/scss/vendor/oww/_oww-custom.scss` reads them, and the generator treats that file as a reader. 38 of the block's 48 aliases are not read by the theme itself.
- The 111 single-read variables cluster in: `assets/scss/tailwind/_tailwind.scss` (23), `src/server/componentParts.tsx` (18), `src/server/formParts.tsx` (14), `_difficult-for-now.scss` (7), `assets/js/theme/common/runtime-classes.js` (7).
- A palette colour can carry five names for one value: `$color-primary`, `color("primary")`, `--config-color-primary`, `--config-setting-color-primary` (generated twin), `--color-primary` (oww alias).
- `$containersMap`, `$overlaysMap`, `$fontSizeMap`, `$lineHeightMap`, `$fontFamilyMap` and the functions `container()`, `overlay()`, `fontSize()`, `lineHeight()`, `fontFamily()` have no callers outside `_settings-maps.scss`. `color()` has 3 callers, all inside `_settings.scss`. `spacing()` (27) and `remCalc()` (18) are live.
- The compiled theme CSS (about 580 KB, served by the dev server at `/stencil/<id>/css/theme-<id>.css`) contains every `:root` definition and every `var()` use, so it can be resolved offline.

## Goals

1. After the work, `--config-X` always means "X is a key in `config.json`", and each config key has exactly one CSS variable name.
2. A value read from one place, or only inside one component, is written at that place (a Tailwind utility with a literal, or plain CSS) and has no variable.
3. `settings/*.scss` declares only values that are computed in Sass (the spacing scale and anything built from it, `remCalc` results, data-URI icons that need a colour interpolated) or shared across components.
4. Every stage is proven to leave rendered styling unchanged.

## Non-goals

- Changing any value or colour, any `config.json` setting, or the theme-editor behaviour (config-driven values must still follow the editor and variations at compile time).
- The merchant alias block in `_oww-custom.scss`: all 48 aliases stay for now, with the 12 vars they keep alive.
- Runtime emission of config values from `theme_settings` in the templates (considered, see Approaches).
- The `$screen-*` breakpoints, `$zIndex-*` and the scales listed under "What stays".

## Anti-goals

- A change that makes a design tweak require editing many call sites for one value. This is why the inline rule is "one site, or all sites inside one component", not "up to N sites".
- Any visual difference, including in states the live store cannot show (modals, errors, hover, `no-js`).

## Constraints

- Config-driven values are evaluated by Stencil's `stencilColor()`, `stencilString()`, `stencilNumber()`, `stencilFontFamily()` and `stencilFontWeight()` at compile time. They must stay in the Sass pipeline, so the bridge generator stays; it changes what it reads.
- The existing naming rule (bible, "Variable naming and utility syntax"): `--config-*` is a value assigned directly from the config, `--sass-*` is derived or calculated. Utilities call variables with the literal syntax so the variable is visible at the call site; there are no named theme entries for colour, spacing, font size or radius.
- `scripts/generate-bridge.mjs` emits a `--config-setting-<key>` property for every key a file reads in that form, and `$name` for every declared variable a file reads as `--config-<name>` or `--sass-<name>`. Both paths are the starting point of the change.
- The store injects CSS and merchant HTML that read some `--color-*`, `--spacing-*`, `--global*` names (confirmed on the home page and one product page). These names do not change.
- Some states are not reachable on the live store (see `docs/design/difficult-for-now.md` section 3); never add to the cart or submit forms on the live store.

## Approaches considered

**A. Prune only.** Delete the 12 unread vars and the dead aliases. About 25 names, lowest risk, but leaves the 101 passthroughs, the single-use literals and the double naming.

**B. Flatten, staged (chosen).** Four stages, each its own worktree and commit. Details below. Removes the double naming, inlines the long tail, keeps the shared computed values.

**C. Emit config vars at runtime from `theme_settings`.** The templates would write a `:root { --config-...: {{theme_settings.x}} }` block, so Sass would not be needed for config values at all. Largest reduction, but it moves where design values live (HTML head rather than the stylesheet), adds a head-injection step, and brings caching and first-paint questions. Not chosen now; it could follow B because B leaves the call sites already named `--config-<key>`.

Chosen by the developer on 2026-12-02: B, with the inline rule "one site, or all sites in one component", and all 48 oww aliases kept.

## The design (approach B)

### Naming rule

- A config passthrough is read as `--config-<exact config.json key>`: `--config-color-primary`, `--config-button--primary-color`, `--config-navPages-color-hover`. The `setting-` prefix is dropped and the `--config-setting-*` twins are folded into this one name.
- Keys whose Stencil function is not `stencilColor` get a kind prefix in front of the key, as today minus `setting-`: `--config-family-<key>` (font family), `--config-weight-<key>` (font weight). Numbers and strings use the plain key.
- Derived values keep `--sass-*`.

My call: the type vocabulary stays. `fontSize-largest ... fontSize-smallest` (from `fontSize-h1 ... h6`, 5 to 80 read sites each, 191 in total) and `fontFamily-sans` / `fontFamily-headings` (from `body-font` / `headings-font`) are a deliberate scale; renaming them to `h1..h6` loses meaning for no audit gain. They remain declared in `_settings-global.scss` and stay `--config-*` as they are. This is the only exception to the first goal, recorded in the bible.

### Generator change

`scripts/generate-bridge.mjs` and `scripts/tailwind/bridge.mjs`:

1. A file reading `--config-<key>` where `<key>` is a `config.json` setting causes `--config-<key>: stencilX("<key>")` to be emitted, choosing the Stencil function from the setting's value (hex colour, font string, number, string), the way `scanMarkupSettings` does today for the `setting-` form.
2. A read that matches a declared Sass variable keeps working as today (`--sass-*`, and `--config-*` for the type vocabulary that stays declared).
3. When both exist for one name, the config key wins and the Sass declaration is reported as redundant; the generator fails if the two would produce different values.
4. `scripts/tailwind/bridge.test.mjs` is extended to cover the three behaviours.

### Stages

Each stage is one worktree, one commit, one merge, verified before the merge.

1. **Remove what nothing reads.** Delete the 5 dead maps and 5 dead functions in `_settings-maps.scss`. Remove the unread passthrough declarations that the oww alias block alone keeps alive, but only after the aliases they back are repointed to `var(--config-<key>)` (the alias names stay; their values now come from the key directly). Regenerate the bridge.
2. **Rename config passthroughs.** A script rewrites every read of an aliased name to the key name in `src/`, `assets/js/`, `assets/scss/` (including `@apply` lines and the oww alias block values), for the 58 same-or-dash names and the 49 renames excluding the retained type vocabulary. The Sass declarations are then deleted. The `--config-setting-*` twins and their duplicates disappear because both names resolve to one.
3. **Inline the long tail.** For each variable with one read site, or all sites inside one component, write the value at the site and delete the variable. Plain literal: the literal as an arbitrary value or a normal utility (`inline-block`, `cursor-pointer`, `px-[30px]`). Sass math: the resolved value (for example `calc(...)` over the remaining shared spacing names). Work file by file: `componentParts.tsx`, `formParts.tsx`, `_tailwind.scss` base styles, `_difficult-for-now.scss`, `runtime-classes.js`, then the remaining components.
4. **Delete the leftovers.** Remove declarations nothing reads any more from `_settings.scss`, `_settings-global.scss` and `_settings-maps.scss`, delete `color()` after its 3 callers are inlined, and trim the generator's reports. Update the bible and `docs/design/*` for the naming rule and the new file shape.

### What stays

- `_settings-global.scss`: breakpoints (tested against Tailwind in `scales.test.mjs`), z-index layers, the type vocabulary above, the spacing scale and the values derived from it, layout widths.
- `_settings.scss`: values that are Sass math over the spacing scale and read in two or more components, data-URI icons that interpolate a colour, and literals shared across components (read sites in more than one component).
- `scripts/generate-bridge.mjs`: the generator stays; Stencil functions only exist at compile time.
- `_derived-vars.scss`, the `--sass-derived-*` values that need Sass functions.
- `assets/scss/vendor/oww/_oww-custom.scss` alias block.

## Verification

Layered, because the live store cannot show every state.

1. **Per-substitution equivalence test.** A Vitest test compiles, with the real Tailwind pipeline, the old and the new class token of every substitution made in a stage, resolves `var()` against the `:root` map of the before and after builds, and asserts identical declaration bodies. This is selector-agnostic and proves each rewrite, including states and variants. Renames and literal inlines resolve to identical text. Inlines of Sass math resolve to different text (`calc` forms), so they are compared by value after evaluation or listed for the browser check.
2. **Whole-sheet resolved diff.** A script fetches the compiled theme CSS before and after, resolves all `var()`, and compares the multiset of `(at-rule context, resolved declarations)`. Selectors are ignored because inlined classes get new class names. Any lost or changed declaration is reported.
3. **Edge computed-style diff.** On home, a search listing and a product page, hash every computed property (excluding custom properties) of every element and its `::before` and `::after`, before and after, in a worktree server against a server from the untouched checkout. For rules that depend on viewport width, same-origin iframes at 500, 700, 1000 and 1400 px. This session's lessons apply: take the control from the same server in the same checkout state, confirm the new CSS is actually served (restart the dev server after editing `_tailwind.scss` or `_difficult-for-now.scss`, which do not hot-reload), and wait for the theme font before measuring.
4. **Existing gates.** `npm run check-bridge`, `npx vitest run scripts`, `npm run design`, `npx tsc -b`.

## Rules settled after the builder check (my calls, for the developer to check)

1. **Sass-side readers.** The read counts in the findings table count CSS-side reads (`var(--...)` in markup, JS and SCSS). Sass-side reads (`$name` inside other declarations, maps, `@apply` lines and `_settings-maps.scss`) were not counted. Each stage starts by recounting `$name` reads. A declaration is deleted only when it has no `$name` reader. A Sass-internal reader of a config value is rewritten in place to the Stencil call (`stencilColor("<key>")`), not left pointing at a deleted name. So stage 2 is a text rename for markup and JS, and a Sass-aware edit for the Sass readers; the list of removable declarations is the recount, not the table.
2. **Wrapped config values** (`rgba(stencilColor(k), 0.9)`, the 9 rgba/svg rows): derived, so they stay `--sass-*` and stay declared. They are not renamed and not inlined in stages 2 and 3.
3. **Config passthroughs are never inlined** (a config value cannot be written as a literal). In stage 3 they are only renamed. The 12 unread passthroughs: the oww alias block keeps reading them by key (`--color-whitesBase: var(--config-color-whitesBase)` is already a key read), so the generator keeps counting `_oww-custom.scss` as a reader and nothing about them changes in stage 1 except the dead maps and functions.
4. **Twin names `--config-setting-*`.** On 2026-12-02 the home page and one product page were fetched: the store HTML reads `--color-*`, `--spacing-*`, `--global*` and `--cks*` names and no `--config-*` name at all. Stage 2 repeats that check on the home page, a listing and a product page before the merge, and keeps the twin name if any `--config-setting-*` or `--config-*` read is found.
5. **"Component" boundary.** A component is one `.tsx` file under `src/`, or a folder of files that exist only for one component (`src/templates/components/<name>/`). The shared files `_tailwind.scss` (base styles), `_difficult-for-now.scss` and `assets/js/theme/common/runtime-classes.js` each count as one unit. A value read in one of those units only is inlined; a value read from two units stays a variable.
6. **Pass bar for Sass math.** The bar is equal computed values, not byte-identical text. A `calc()` over the retained shared spacing names, or the resolved literal, is acceptable when the equivalence test (check 1) evaluates it to the same value and the browser check (check 3) shows identical computed styles at the tested widths. Any difference in a computed value is a failure.
7. **Verification environment** (the builder cannot see this session's setup). The dev server is `npx vite --port <port> --strictPort` run from the checkout under test. It needs `config.stencil.json` and `secrets.stencil.json` (gitignored, copied from the main checkout; never printed or committed, delete the copies afterwards), `node_modules` (a junction to the main checkout's), and `.hbx` (copied). Use one port for the untouched checkout and one for the worktree. Edge is driven with the claude-in-chrome tools; a second tab is not needed, state is carried across origins in `window.name`. If the environment cannot be started, checks 1, 2 and 4 alone are not enough to merge a stage that changes `.tsx` or `.scss` consumers; stop and ask.
8. **Rollback.** Stages 1, 2 and 4 are one commit each; stage 3 is one commit per file or per component folder, so a regression is reverted by `git revert` of the one commit. A regression found after a later stage merged is reverted alone; later stages are rebased or re-run, they are not blocked.

## Risks

- Names the store's own content reads must not change; this design touches none of them, but stage 2 rewrites the oww alias block's values, so the block is compared before and after in check 2.
- Tailwind only sees class strings it can scan; inlined values must be written as complete literal class tokens, never assembled from fragments.
- Sass math inlined to `calc()` can round differently from the old compiled value. Pass bar: see rule 6 (equal computed values).
- The dev server's Tailwind entry does not hot-reload some partials; verification must restart it.

## Left to the builder

- Exact script layout for the equivalence test and the resolved diff (a throwaway under the scratchpad versus `scripts/tailwind/`); preference is to keep the two tools in `scripts/tailwind/` with a Vitest test if they prove reusable.
- The order of files inside stage 3, and where a component boundary falls for the "all sites in one component" rule.
- Wording of the bible and README updates.
