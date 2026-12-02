# Design tokens that do not come from config.json

Colour tokens read their value from `config.json` (`configKey`, and `darkConfigKey` where the dark theme differs) and the font stack follows `body-font`. `_design-tokens.scss` writes them as `stencilColor()` / `stencilFontFamily()` calls, so the theme editor and variations flow through at compile time. The tokens below still hold a literal value in `docs/design/tokens.json`. Each one is a deviation from "all CSS values originate from config.json"; this file records why, so none of them is mistaken for an oversight.

Decided 2026-12-02. Revisit a row when its reason stops being true.

## Linked since 2026-12-02 (exact value match)

Linked to a setting that already holds the same value, so the bible renders unchanged. Each link is shown on its swatch in the bible ("config.json: light …, dark …").

| Token | Reads | Note |
| --- | --- | --- |
| `inkMuted` | `color-textSecondary` | Same colour as `textMuted` light. Both follow the secondary text setting. |
| `onBrand`, `onAmber` | `color-greyDarkest` | Black text on red and amber. A palette setting rather than `color-textBase`, so editing the body text colour does not move them. The pairs `onBrand on brand` and `onAmber on accent-amber` are still contrast-checked, so an edit that breaks AA fails `npm run check-design-tokens`. |
| `accent-navy` (light) | `color-textLink` | The live site's navy is its link colour. Dark stays literal. |

## Colours with literal values (no matching setting)

`config.json` has no setting holding these values, and it is not changed to add one. The value stays in `tokens.json` until a setting exists; then add a `configKey` (see the README, "Editing"). The config has no dark-theme settings, so dark values are literal unless a token shares its light setting.

| Token | Light | Closest setting, and why it is not used |
| --- | --- | --- |
| `inkBorder`, `border` | `#DDDDDD` | `container-border-global-color-base` is `#e5e5e5`. Only checkout settings hold `#dddddd`. |
| `inkBrand`, `brandText` | `#BE0600` | None. A darker red for text on light surfaces. |
| `focus`, `accent-blue` | `#1F4FFF` | None. `optimizedCheckout-colorFocus` is `#4496f6`. |
| `accent-amber` | `#FBBE24` | None. `color-warning` is `#f1a500`. |
| `tint` | `#E5EBFF` | None. |

The dark values of `bg`, `surface`, `text`, `textMuted`, `link`, `success`, `error`, `brandText`, `border`, `focus`, `tint` and the accents are literal for the same reason.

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
