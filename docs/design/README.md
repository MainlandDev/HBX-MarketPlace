# Design bible

The single design reference for the marketplace-hbx theme (replacement for onlineworkwear.com.au). It is an HTML + CSS document for web and print, with live samples in light and dark.

- Output: `docs/design/bible/dist/design-bible.html` (committed). Open it directly, or print it (A4).
- Source of truth for token colours: `config.json`. `docs/design/tokens.json` names the setting each colour reads (`configKey`, and `darkConfigKey` when the dark theme differs) and holds the contrast pairs and the type, space, radius and motion scales. Never copy a colour value by hand. The exceptions are listed in `token-config-deviations.md`.
- Spec and plan: `docs/superpowers/specs/2026-11-23-design-bible-design.md`, `docs/superpowers/plans/2026-11-23-design-bible.md`.

## Commands

| Command | What it does |
| --- | --- |
| `npm run design` | Generate SCSS tokens, check contrast, build the bible, lint it |
| `npm run generate-design-tokens` | Write `assets/scss/settings/global/color/_design-tokens.scss` |
| `node scripts/generate-design-tokens.mjs --check` | Fail if the SCSS is stale (line endings are ignored) |
| `npm run check-design-tokens` | Fail if any token pair misses WCAG AA (AAA is reported) |
| `npm run build-bible` / `npm run check-bible` | Build / lint the document |
| `npm run generate-bridge` / `npm run check-bridge` | Write / check `assets/scss/settings/global/_css-vars.scss` (SCSS variables as `--config-*` when set directly from `config.json`, otherwise `--sass-*`) |
| `npm run tw-diff -- before.json after.json` | Compare two computed-style snapshots (see `tailwind-playbook.md`) |
| `npm run tw-inventory` / `-- --classes <partial>` | SCSS partials by size, classes defined and files still using them |
| `npm run tw-helper -- "<root>"` | Print the in-page parity helper to run in Edge |
| `npm run ui:add -- <name> --<kind>` / `npm run ui:check` | Install a shadcn component (kind: server, island or island-client-only) into `src/shadcn` as a server component or a client island, and check the tags (see `shadcn.md`) |
| `npx vitest run scripts` | Unit tests for the tooling |

## Editing

- Colours: change the value in `config.json` (the `token-*` settings, or the existing setting a colour is linked to), then `npm run design`. A new colour needs a `configKey` (plus `darkConfigKey` if the dark theme differs) in `tokens.json` and matching settings in `config.json` and `schema.json`; give it literal `light` and `dark` values only as a recorded deviation. List new text/background combinations in `pairs` so they are contrast-checked.
- Type, space, radius, motion: edit `tokens.json`, then `npm run design`. The font stack follows the `body-font` setting.
- Variable names and utility syntax: `--config-*` is a value assigned directly from the theme config, `--sass-*` is derived or calculated, and every bound value is called with the literal variable (`p-(--sass-spacing-half)`, `bg-(--config-color-primary)`). There are no named shortcuts (`p-half`, `bg-primary`). See the bible, "Variable naming and utility syntax".
- Colours in bible text: write `{{token:brand}}` (light) or `{{token:bg.dark}}` in a section or in `bible.css` instead of a hex. The build resolves it from the token, so a `config.json` edit reaches the prose and samples. An unknown name fails the build. Each swatch lists the `config.json` key it reads.
- Content: edit `docs/design/bible/sections/*.html` and list new sections in `docs/design/bible/manifest.json` (order is document order). A section starts with `<h2 id="...">` to appear in the contents.
- Component entries are `<article class="component" data-kind="static|island">` and must contain `.no-js`, `.states`, `.a11y` and `.tokens-used` blocks (the lint enforces this).
- Examples of external URLs in prose must be escaped (`&lt;script src="https://..."&gt;`); real tags may not load anything external.

## Open items

- Final font (interim: system stack; Poppins is the live-site font). Self-host when chosen.
- Decoration and branding (embroidery, printing) and marketing/tracking: separate briefs.
- `config.json` colour defaults differ from the tokens (reported by `--check`); update by hand after review.
- Tailwind migration: in progress, see `docs/design/tailwind-playbook.md`.
