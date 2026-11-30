# shadcn/ui in this theme

shadcn components are copied into `src/shadcn` one at a time and **tagged by how they run**. This theme has two JSX runtimes, so a component is either server or client, never both.

| Kind (tag) | Folder | Runs as | Can use | Cannot use |
| --- | --- | --- | --- | --- |
| `server` | `src/shadcn/ui/server` | HBX JSX, compiled into Handlebars at build | Pure markup, static class strings, `cx` / `withClass` from `lib/server`, `$pointer` values as props | Hooks, context, `forwardRef`, Radix, `asChild` / `Slot`, `clsx`, `tailwind-merge`, `lib/utils` |
| `island` | `src/shadcn/ui/client` | Plain React with `"use client"`. Pre-rendered to HTML on the server, then hydrated | Hooks, Radix, `cn` from `lib/utils` | `window` / `document` during render |
| `island-client-only` | `src/shadcn/ui/client` | As `island`, but the server renders only a marker; the browser renders it from scratch | Anything, including `window` and portals during render | Pre-rendered HTML (give it `fallback` content at the call site) |

Why two worlds: a template prop can be an HBX value such as `$pointer("class")` that does not exist until the store renders the page. `clsx`, `tailwind-merge` and a `className` join would stringify it and throw, so a server component only ever appends a caller's `className` with a template literal (`withClass`). Anything that needs the browser (focus handling, state, portals) has to be an island.

## Installing a component

```sh
npm run ui:add -- <name> --server | --island | --island-client-only
npm run ui:check
```

`ui:add` runs `shadcn add` in a throwaway project, then converts the result for this theme and writes it where its kind belongs:

1. **Colours use the theme's own values.** shadcn's semantic names are rewritten to the config variables, in the literal syntax (`bg-primary` becomes `bg-(--config-buttonStyle-primary-backgroundColor)`). The map is `SEMANTIC_COLOURS` in `scripts/shadcn/transform.mjs`: primary is the store's primary button colour, border and input are the container and input border colours, muted and accent are the grey scale, destructive is the error colour. A bare `border` gets the border colour, because shadcn sets that globally and this theme does not. Only `--config-*` variables are used, so a change in the theme settings flows into the components.
2. **Imports are redirected.** `cn` comes from `lib/utils` (client) or `lib/server` (server); a sibling such as `button` points at the folder it was installed into. A component that imports a sibling that is not installed stops and says which one to install first, so every component gets a kind of its own.
3. **A tag is written** at the top of the file (`// shadcn: card | kind: server`), plus, for a client component, the `/** @jsxImportSource react */` pragma and `"use client"`.
4. **`src/shadcn/manifest.json`** records the kind. The islands plugin reads it: files of kind `island-client-only` are listed in `clientOnly` in `vite.config.ts`, and `src/shadcn/ui/client/**` is in the islands `include`.
5. **A server component is finished by hand.** The script converts `cn("static", className)` to `withClass("static", className)` and leaves a `// TODO(shadcn-server): ...` for everything it cannot convert (hooks, Radix, `asChild`, `cva` with a caller class). `npm run ui:check` fails until the TODOs are gone. If a component needs any of those, install it as an island instead.
6. The bridge is regenerated so the `--config-*` variables the new classes read are emitted.

Review every file after installing. Radius, spacing and type use shadcn's own sizes (`rounded-md`, `gap-6`, `text-sm`); these are not bound to a theme variable, so the usual rule applies: if you want one tied to a setting, write it with the literal variable (`rounded-(--sass-button-radius)`).

## Using a component in a template

Server components are imported and used like any helper:

```tsx
import {Card, CardHeader, CardTitle} from "@/shadcn/ui/server/card.tsx";
<Card className={$pointer<string>("class")}>...</Card>
```

Client components go through `island()`, which types the props for HBX values and marks the boundary. Compound Radix components (Dialog and its parts) must sit in one client file, because their parts talk to each other through React context; write a small client component under `src/client` that composes them and use that as the island:

```tsx
import {island} from "@mainlanddev/hbx-bigcommerce/islands";
import {ProductDialog as ProductDialogImpl} from "@/client/ProductDialog.tsx";
const ProductDialog = island(ProductDialogImpl);
<ProductDialog label={$pointer<string>("product.title")} onVisible />
```

Loading conditions (`onVisible`, `onIdle`, `onInteraction`), `fallback` and the no-JS content are described in the islands plugin README. Server-rendered islands need no `fallback`; give a `island-client-only` one a `fallback.placeholder` so the page does not jump.

## Rules the check enforces

`npm run ui:check` (and a unit test) fail when: a file is not in the manifest, or the tag says another kind; a server file has `"use client"`, the React pragma, Radix, `clsx`, `tailwind-merge`, `lib/utils`, hooks, `forwardRef`, `Slot` / `asChild` or an unresolved TODO; a client file lacks the pragma or the directive, or imports `lib/server`; a named shadcn colour (`bg-primary` ...) remains.

## Files

| Path | What |
| --- | --- |
| `components.json` | shadcn CLI config (the aliases point at `src/shadcn`) |
| `src/shadcn/manifest.json` | component name to kind |
| `src/shadcn/lib/utils.ts`, `lib/server.ts` | `cn` for client; `cx`, `withClass` for server |
| `scripts/shadcn/add.mjs`, `transform.mjs`, `check.mjs` | the install script, its pure transforms, the checker (tests alongside) |
| `assets/scss/tailwind/_tailwind.scss` | `@source "../../../src/shadcn"` and `tw-animate-css` (the enter and exit animations) |
