# Slick carousel deprecation: design

Date: 2026-12-03. Status: awaiting approval.

## Intent
Stop using Slick at runtime. A heavier React carousel will replace it later and the dev will patch the affected parts by hand. This change isolates and disables Slick; it does not replace it.

## Goals
- No Slick JS runs (no `import 'slick-carousel'`, no `.slick()`, no Slick event glue).
- Every component that depended on Slick lives in `src/templates/components/carousel-broken/` so the dev can find and patch them.
- The markup keeps its Slick data and classes as patch notes.

## Non-goals / anti-goals
- No fallback behaviour, no replacement carousel, no React work.
- Do NOT remove the `slick-carousel` dependency (dev removes it after conversion). Aliases in `vite.config.ts` and `jest.config.cjs` stay for the same reason.
- Do NOT delete anything with Slick-specific content: comment it out.
- Anti-goal: losing information the dev needs to patch (settings JSON, host classes).

## Approaches considered
1. **Isolate to `carousel-broken/`, keep markup, comment out JS (chosen by dev).** Small diff, findable, reversible.
2. Static fallback (scroll-snap / slide 1 only). Rejected by dev: they will patch.
3. Delete everything now. Rejected: loses patch notes.

## Design
Stage 1, isolate. Create `carousel-broken/` with `HeroCarousel` (from `carousel.tsx`), `ProductThumbnails` (extracted from `gallery.tsx`), `ProductsCarousel` (from `listing/carousel.tsx`). Callers (`home.tsx`, `gallery.tsx`, `detail/tabs.tsx`, `listing/new.tsx` if it uses it) import from the new folder. Markup output unchanged. Each file gets a `// BROKEN: Slick removed, awaiting React carousel` header.

Stage 2, markup. Keep `data-slick` attributes and `SLICK_HOST` / `.slick-*` classes in the isolated files (inert without the plugin; they document what to patch). Regenerate `templates/*.html` so output matches.

Stage 3, JS (comment out, do not delete):
- `import 'slick-carousel'` in the 3 files.
- `$carousel.slick()` and Slick handlers in `quick-view.js`; its `common/carousel` import.
- `carousel(this.context)` call and import in `global.js`.
- `assets/js/theme/common/carousel/**` files: whole file bodies commented out with a one-line note (index keeps a no-op default export only if an importer would otherwise break).
- `carousel.spec.js`: commented out / skipped so `npm test` stays green, with a note why.
- `CAROUSEL_TOOLTIP_CLASS` stays (still references `.slick-*`, harmless).

Stage 4, CSS. Nothing to remove: `_derived-vars.scss` slick vars are used by the kept `SLICK_HOST`.

Stage 5, docs. Add `docs/notes/slick-deprecation.md`: what was isolated, what was commented out, patch checklist.

## Kept on purpose
`carousel-*` colour settings (`config.json`, `_css-vars.scss`), aria strings in `base.tsx`, play/pause and announcement TSX components.

## Verification
`tsc`, build, `npm test`, `grep` that no live `slick` import/call remains, rendered-HTML diff of the 3 hosts before/after Stage 1, Edge check that pages load with no console errors (carousel visibly unstyled/static is expected).

## Process
Git worktree, one commit per stage, no commit or merge without dev's go-ahead. Prototype repo: loose on ceremony, strict on verification.

## Left to the builder
Exact extraction boundary of `ProductThumbnails` in `gallery.tsx`; how to keep importers of `common/carousel` compiling after commenting out.
