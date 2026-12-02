# Design tokens that do not come from config.json

Colour tokens read their value from `config.json` (`configKey`, and `darkConfigKey` where the dark theme differs) and the font stack follows `body-font`. `_design-tokens.scss` writes them as `stencilColor()` / `stencilFontFamily()` calls, so the theme editor and variations flow through at compile time. The tokens below still hold a literal value in `docs/design/tokens.json`. Each one is a deviation from "all CSS values originate from config.json"; this file records why, so none of them is mistaken for an oversight.

Decided 2026-12-02. Revisit a row when its reason stops being true.

## Colours with literal values

| Token | Value | Why it is not linked |
| --- | --- | --- |
| `inkMuted` | `#454545` | Equals `input-font-color` only by coincidence. Linking it would make the muted text on light-only cards move whenever the input text colour is edited. |
| `onBrand` | `#000000` | Text on the brand red. Equals `color-textBase` by coincidence; the 4.67:1 contrast against `brand` is the reason for the value (see the note in `tokens.json`). Linking it to the body text colour would let an unrelated edit break the contrast pair `onBrand on brand`. |
| `onAmber` | `#000000` | Same as `onBrand`, for the amber accent. |

Not done, deliberately: a dedicated `token-*` setting for each of these three. They are fixed, contrast-driven values, and a theme-editor control would invite changes that fail AA. `npm run check-design-tokens` still checks them as part of the pairs.

## Non-colour tokens

| Tokens | Why they are not in config.json |
| --- | --- |
| `type.scale` (`xs` to `3xl`), `baseSize`, `baseLineHeight` | `config.json` has per-heading pixel sizes (`fontSize-h1` to `h6`, `fontSize-root`) with no matching scale, and these tokens are in `rem`. Adding about ten settings would create controls that nothing reads. |
| `space` (`1` to `8`) | `config.json` has no spacing setting. The SCSS spacing scale is derived from `fontSize-root` and the line height, which is a different scale from this one. |
| `radius` (`sm`, `md`, `lg`, `pill`) | `config.json` has no radius setting. `$global-radius` is a static `4px` in `_settings.scss`, a second hard-coded copy of `radius.sm`. |
| `motion` (`fast`, `base`, `slow`) | `config.json` has no motion setting. |
| `type.fontStackFallback` | The family comes from `body-font`; the system-font fallback list after it is fixed on purpose. |

As of this change nothing in `src`, `assets/js` or `assets/scss` reads `--config-token-font-size-*`, `--config-token-space-*`, `--config-token-radius-*`, `--config-token-motion-*` or `--config-token-line-height-base`. They are generated and shown in the bible but unused, which is the main reason they were left alone rather than given settings.

## Related values the bible does not cover

These `config.json` settings sit next to the corrected colours and still hold their old values, so they may no longer pair well with them: `color-textLink--hover` and `color-textLink--active` (`#757575`), `color-textSecondary--hover` and `--active` (`#333333`), `color-textBase--hover` and `--active`. The bible defines no token for hover or active states, so nothing checks them.

## Colour tokens with no readers yet

Counted in `src`, `assets/js` and `assets/scss` before this change: `brandText`, `textMuted`, `link`, `focus`, `accent-blue`, `accent-navy`, `tint` and `error` had none. They are config-driven now but still unused.
