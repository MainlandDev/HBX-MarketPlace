# Slick Deprecation Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Stop Slick running at runtime; isolate every Slick-dependent component in `src/templates/components/carousel-broken/` for the dev to patch.

**Architecture:** Move 3 TSX components into `carousel-broken/` with markup unchanged (data-slick, `SLICK_HOST`, `.slick-*` classes stay as patch notes). Comment out (not delete) all Slick JS and its glue. Dependency and build aliases stay.

**Tech Stack:** HBX (TSX to Handlebars) via Vite, jQuery, Jest (`npm test`), Vitest (`npm run test:unit`), `tsc -b`.

**Spec:** `docs/superpowers/specs/2026-12-03-slick-deprecation-design.md`

## Global Constraints

- Do NOT touch `package.json`, `package-lock.json`, the `slick-carousel` alias in `vite.config.ts`, or the one in `jest.config.cjs`.
- Do NOT delete Slick content: comment it out, with a one-line `// SLICK REMOVED: ...` note.
- Keep `data-slick` attributes, `SLICK_HOST`, `carouselParts.ts`, `_derived-vars.scss` slick vars, `CAROUSEL_TOOLTIP_CLASS`, `carousel-*` settings, aria strings in `base.tsx`, `carousel-play-pause-button.tsx`, `carousel-content*.tsx`.
- `templates/*.html` are hand-written Cornerstone reference files, not build output: do not edit them (spec said "regenerate"; correction: nothing to regenerate).
- Work in a git worktree off `hbx-conversion`. One commit per task, Conventional Commits, subject at most 50 chars. Commit trailer: `Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>`. No merge or push without dev's go-ahead.
- Unrelated working-tree changes (`HeaderNavigation.tsx`, `docs/ref-notes-from-dev/*`) are not part of this work: never stage them.

## Review Focus

- Product page with 5 or fewer images: thumbnails list renders without the `data-slick` attribute (the `$Gt` guard survives the extraction).
- Quick view modal opens and closes with no JS error after the `$carousel` block is commented out (`.productView--quickView` class and `Review`/`ProductDetails` still run).
- Home page with zero slides / hero hidden: `HeroCarousel` not rendered, same as before.
- Related/similar products with one product: no announcement element, same as before.
- Jest does not fail with "suite must contain at least one test" after `carousel.spec.js` is commented out.

---

### Task 1: Isolate components into `carousel-broken/`

**Files:**
- Create: `src/templates/components/carousel-broken/hero-carousel.tsx` (via `git mv src/templates/components/carousel.tsx`)
- Create: `src/templates/components/carousel-broken/products-carousel.tsx` (via `git mv src/templates/components/products/listing/carousel.tsx`)
- Create: `src/templates/components/carousel-broken/product-thumbnails.tsx` (extracted from `products/detail/gallery.tsx`, the `<ul className="productView-thumbnails ...">` element and its `$Each`)
- Modify: `src/templates/pages/home.tsx:2` (import), `src/templates/components/products/detail/tabs.tsx:2`, `src/templates/components/products/listing/new.tsx:2`, `src/templates/components/products/detail/gallery.tsx`
- Fix: relative import paths inside the moved files (`./`, `../../server/carouselParts.ts`, `./card.tsx`, `../common/responsive-img.tsx` etc. change depth)

**Interfaces:**
- Produces: `default export (_props: PartialProps) => JSX` from each of the 3 files, named `HeroCarousel`, `ProductsCarousel`, `ProductThumbnails` at import sites. Props and context pointers identical to today (`arrows`, `play_pause_button`, `products`, `columns`, `list`, etc.); `ProductThumbnails` is rendered as `<ProductThumbnails />` inside gallery with no props and relies on the inherited context (`product`, `theme_settings`).

- [ ] **Step 1: Capture baseline.** Run `npm run vite-build` on the untouched branch; copy the built template output for home, product, and a product with 5 or fewer images to the scratchpad as `baseline/`. (Builder locates the output dir from `vite.config.ts` `templates` plugin options.)
- [ ] **Step 2: Move and extract.** `git mv` the two files; create `product-thumbnails.tsx` containing the `<ul>` block verbatim; replace it in `gallery.tsx` with `<ProductThumbnails />`. Drop imports from `gallery.tsx` that become unused (`$boolean`, `$getImageSrcset` etc. only if no longer referenced; `SLICK_HOST`, `Image`, `SrcsetSize` move with the block). Add header `// BROKEN: Slick removed, awaiting React carousel. data-slick settings below are the old config: use as patch notes.` to each of the 3 files.
- [ ] **Step 3: Update importers** listed under Files to the new paths.
- [ ] **Step 4: Verify.** Run `npx tsc -b` (expected: no errors) then `npm run vite-build` (expected: success). Diff new built output against `baseline/` for the same 3 pages. Expected: identical. Any difference means a context-pointer shift in the extraction: fix before continuing.
- [ ] **Step 5: Commit** `refactor: isolate slick components in carousel-broken`.

### Task 2: Comment out Slick JS

**Files:**
- Modify: `assets/js/theme/global/quick-view.js:7-8,36-53`, `assets/js/theme/global.js:15,27`
- Modify (whole body commented out): `assets/js/theme/common/carousel/index.js` and `assets/js/theme/common/carousel/utils/*.js` (11 files)
- Modify: `assets/js/test-unit/theme/carousel.spec.js`

**Interfaces:**
- Consumes: Task 1 not required; independent.
- Produces: no live reference to `slick-carousel`, `.slick(`, or `common/carousel` in `assets/js`.

- [ ] **Step 1: Comment out in `quick-view.js`:** the `import 'slick-carousel'` line, the `common/carousel` import, and the whole `const $carousel = ...` `if` block (keep the `.productView--quickView` line, `new Review(...)` and `return new ProductDetails(...)` live). Prefix each commented region with `// SLICK REMOVED: restore when React carousel lands`.
- [ ] **Step 2: Comment out in `global.js`:** the `import carousel` line and the `carousel(this.context);` call, same note.
- [ ] **Step 3: Comment out `common/carousel/**`.** Write a throwaway node script in the session scratchpad that prefixes every line of each file with `// ` and prepends the note line (line comments, so embedded `*/` cannot break it). Run it on the 12 files.
- [ ] **Step 4: `carousel.spec.js`.** Comment out the existing body the same way and add `describe.skip('carousel', () => { it.todo('re-enable when the React carousel replaces Slick'); });` so Jest sees a valid suite.
- [ ] **Step 5: Verify.** `npx jest` (expected: passes, carousel suite skipped/todo). `npm run test:unit` (expected: passes). `npm run vite-build` (expected: success). Then run `grep -rnE "^[^/]*(slick-carousel|\.slick\(|common/carousel)" assets/js` (expected: no output; every hit must be inside a `//` line).
- [ ] **Step 6: Commit** `refactor: comment out slick runtime js`.

### Task 3: Dev note and end-to-end check

**Files:**
- Create: `docs/slick-deprecation.md` (this repo has no `docs/notes/`)

**Interfaces:**
- Consumes: Tasks 1 and 2.

- [ ] **Step 1: Write the note.** Sections: what moved (3 files to `carousel-broken/`), what is commented out (list from Task 2), what stays on purpose (Global Constraints keep-list plus `slick-carousel` dep and aliases to remove after conversion), and a patch checklist per host (hero, thumbnails, products carousel, quick view) naming the removed behaviours: aria labelling, dots, tooltip, play/pause, image aspect ratio, announce message.
- [ ] **Step 2: Browser check (Edge, claude-in-chrome driver, per dev preference).** Run `npm run vite-dev`; load home, a product page, a category page, open a quick view. Read the console. Expected: no uncaught errors; carousels visibly unstyled or stacked (expected, not a defect).
- [ ] **Step 3: Final checks.** `npx tsc -b`, `npx jest`, `npm run test:unit`, `npm run vite-build` all pass; `git diff hbx-conversion --stat` shows no `package*.json`, `vite.config.ts`, `jest.config.cjs` or `templates/` changes.
- [ ] **Step 4: Commit** `docs: add slick deprecation patch notes`.

---

## Self-review

- Spec coverage: isolate (T1), markup kept (T1 header only), JS commented (T2), CSS untouched (Global Constraints), docs (T3), verification (T1/T2/T3), worktree and commits (Global Constraints). Spec's "regenerate templates/*.html" is corrected above because those files are hand-written.
- Spec said `docs/notes/slick-deprecation.md`; that folder does not exist in this repo, so the note goes to `docs/slick-deprecation.md`.
- Names consistent: `HeroCarousel`, `ProductsCarousel`, `ProductThumbnails`, folder `carousel-broken/`.
