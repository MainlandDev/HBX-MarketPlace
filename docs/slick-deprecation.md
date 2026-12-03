# Slick deprecation: patch notes

Slick no longer runs. The carousels render as plain, unstyled-by-JS markup until the React carousel replaces them.
Spec: `docs/superpowers/specs/2026-12-03-slick-deprecation-design.md`.

## Isolated for patching: `src/templates/components/carousel-broken/`

| File | Was | Host / config (still in the markup as patch notes) |
|---|---|---|
| `hero-carousel.tsx` | `components/carousel.tsx` | `.heroCarousel`, `data-slick` (arrows, autoplay, `swap_frequency`, `[data-hero-slide]`) |
| `product-thumbnails.tsx` | the `<ul class="productView-thumbnails">` in `products/detail/gallery.tsx` | `data-slick` only when more than 5 images: `slidesToShow: 5`, no dots, `infinite: false` |
| `products-carousel.tsx` | `products/listing/carousel.tsx` | `data-slick` 2 slides, 3 at 550px, `columns` at 800px; used by product tabs and "new products" |

`SLICK_HOST` (`src/server/carouselParts.ts`) and the `.slick-*` utility classes are untouched; they do nothing without the plugin.

## Visible effects until the replacement lands

- Hero: `.heroCarousel-slide:not(.heroCarousel-slide--first)` is `display:none` without `.slick-initialized`, so only the first slide shows, with no arrows, dots or autoplay.
- Product thumbnails with more than 5 images: `data-slick` is still emitted and the host carries `[&[data-slick]]:opacity-0`, which only `.slick-initialized` reverses, so the strip is invisible (PDP and quick view). With 5 or fewer images there is no `data-slick` and the strip shows.

## Commented out (not deleted)

- `assets/js/theme/common/carousel/**` (index and `utils/*`): aria labelling of arrows and dots, dot setup, focus tooltip, play/pause, live-region announcement, hero image aspect ratio and load handling.
- `assets/js/theme/global.js`: `carousel(this.context)` and its import.
- `assets/js/theme/global/quick-view.js`: `import 'slick-carousel'`, the `common/carousel` import and the whole `$carousel` block (quick view gallery).
- `assets/js/test-unit/theme/carousel.spec.js`: body commented, replaced by `describe.skip` + `it.todo`.

## Left in place on purpose

- `slick-carousel` in `package.json`, and its aliases in `vite.config.ts` and `jest.config.cjs`: remove after the conversion.
- `CAROUSEL_TOOLTIP_CLASS` (`runtime-classes.js`), `carousel-*` colour settings (`config.json`, `_css-vars.scss`), aria strings in `base.tsx`, `carousel-play-pause-button.tsx`, `carousel-content*.tsx`.
- `templates/**/*.html` are hand-written Cornerstone references; they still carry `data-slick`.

## Patch checklist for the replacement

- [ ] Hero: autoplay with `carousel.swap_frequency`, arrows toggle (`arrows`), play/pause button, slide announce message, aspect-ratio classes (`is-square-image-type`, `is-vertical-image-type`, `is-image-error`).
- [ ] Product thumbnails: 5 visible, paging only above 5 images; clicks still drive `data-image-gallery-*` in `product-details.js`.
- [ ] Products carousel: responsive slide counts; announcement element when more than 1 product.
- [ ] Quick view modal: initialise after the modal opens.
- [ ] Re-enable the commented JS and spec, or delete once superseded; remove the `slick-carousel` dep, aliases, `SLICK_HOST` and `.slick-*` classes.

## Removed SCSS

`--sass-derived-slick-arrow-next` and `--sass-derived-slick-arrow-prev` (`assets/scss/settings/global/_derived-vars.scss`) are deleted. `SLICK_HOST` still references them through `var()` in its arrow `mask-image` rules, which now resolve to nothing. The arrow icons were 24x42 black chevrons: next `M1.45679 1.00746147l21 20.02482143L1.50885 41.0074615`, prev `M22.4572074 1.00746147l-21 20.02482143 20.9479397 19.9751786` (stroke 2, round caps and joins, no fill).
