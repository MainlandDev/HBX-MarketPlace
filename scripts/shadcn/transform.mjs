// Turns a file written by `shadcn add` into one this theme can use. Pure functions: scripts/shadcn/add.mjs does the I/O.
//
// Two kinds of component (see docs/design/shadcn.md):
//   client  "use client", plain React, rendered in the browser and pre-rendered to HTML by the islands plugin. May use hooks, Radix and clsx/tailwind-merge.
//   server  compiled by the HBX JSX runtime into Handlebars. Pure markup with static class strings; no hooks, context, Radix, clsx or tailwind-merge.

// shadcn's semantic colours -> the theme's own values (config.json settings, via the --config-* bridge). Called with the literal var syntax:
// `bg-primary` becomes `bg-(--config-buttonStyle-primary-backgroundColor)`. Naming rule: docs/design bible, "Variable naming and utility syntax".
export const SEMANTIC_COLOURS = {
    background: "--config-body-bg",
    foreground: "--config-body-font-color",
    card: "--config-container-fill-base",
    "card-foreground": "--config-body-font-color",
    popover: "--config-container-fill-base",
    "popover-foreground": "--config-body-font-color",
    primary: "--config-buttonStyle-primary-backgroundColor",
    "primary-foreground": "--config-buttonStyle-primary-color",
    secondary: "--config-color-greyLightest",
    "secondary-foreground": "--config-color-textBase",
    muted: "--config-color-greyLightest",
    "muted-foreground": "--config-color-textSecondary",
    accent: "--config-color-greyLighter",
    "accent-foreground": "--config-color-textBase",
    destructive: "--config-color-error",
    "destructive-foreground": "--config-color-white",
    border: "--config-container-border-global-color-base",
    input: "--config-input-border-color",
    ring: "--config-input-focus-border-color",
};

// Utilities that take a colour. `border-x`, `ring-offset` ... are listed so the longest prefix wins.
const COLOUR_PREFIXES = ["bg", "text", "border", "border-t", "border-r", "border-b", "border-l", "border-x", "border-y", "border-s", "border-e", "outline", "ring", "ring-offset", "fill", "stroke", "decoration", "divide", "from", "via", "to", "caret", "placeholder", "shadow"];

const splitVariants = (token) => {
    let depth = 0;
    let last = 0;
    for (let i = 0; i < token.length; i++) {
        const c = token[i];
        if (c === "[" || c === "(") depth++;
        else if (c === "]" || c === ")") depth--;
        else if (c === ":" && depth === 0) last = i + 1;
    }
    return [token.slice(0, last), token.slice(last)];
};

function literalToken(token) {
    const [variants, base] = splitVariants(token);
    const m = base.match(/^(!?)(.+?)(!?)$/);
    if (!m) return token;
    const [, bang, core, trailing] = m;
    const [body, modifier = ""] = core.split(/(?=\/[\w.[\]%]+$)/);
    for (const prefix of COLOUR_PREFIXES) {
        if (!body.startsWith(`${prefix}-`)) continue;
        const variable = SEMANTIC_COLOURS[body.slice(prefix.length + 1)];
        if (variable) return `${variants}${bang}${prefix}-(${variable})${modifier}${trailing}`;
    }
    return token;
}

/** `bg-primary/90` -> `bg-(--config-...)/90`. Rewrites every whitespace-separated token inside a string literal, so code outside strings is untouched. */
export function literalise(source) {
    return source.replace(/"((?:[^"\\\n]|\\.)*)"|`((?:[^`\\]|\\.)*)`/g, (whole, dq, tpl) => {
        const body = dq ?? tpl;
        let out = body.replace(/\S+/g, literalToken);
        // shadcn's base layer sets every border to its border colour; this theme has no such rule, so a width-only border gets the colour here.
        const tokens = out.split(/\s+/);
        const widthOnly = tokens.some((t) => /^border(-[trblxyse])?(-[1-9]\d*)?$/.test(t));
        const coloured = tokens.some((t) => /^(?:[\w-]+:)*border(-[trblxyse])?-\((?:color:)?--/.test(t) || /^border-(transparent|current|inherit)$/.test(t));
        if (widthOnly && !coloured && /\S/.test(out)) out += ` border-(${SEMANTIC_COLOURS.border})`;
        return out === body ? whole : whole.replace(body, out);
    });
}

/** Where a sibling component lives, given the manifest: `src/shadcn/ui/<kind>/<name>.tsx`. */
export const uiPath = (kind, name) => `ui/${kind === "server" ? "server" : "client"}/${name}.tsx`;

/**
 * Rewrites the imports the CLI wrote. `cn` comes from `cn` or the utils alias; sibling `@/components/ui/<x>` imports point at where <x> was installed here.
 * Returns the missing siblings so the caller can ask for them to be installed (and tagged) first.
 */
export function rewriteImports(source, {kind, manifest}) {
    const missing = [];
    let out = source.replace(/from\s+"(?:cn|@\/lib\/utils|@\/components\/lib\/utils)"/g, kind === "server" ? 'from "@/shadcn/lib/server"' : 'from "@/shadcn/lib/utils"');
    out = out.replace(/from\s+"@\/components\/ui\/([\w-]+)"/g, (whole, sibling) => {
        const entry = manifest[sibling];
        if (!entry) {
            missing.push(sibling);
            return whole;
        }
        return `from "@/shadcn/${uiPath(entry.kind, sibling).replace(/\.tsx$/, "")}.tsx"`;
    });
    return {source: out, missing};
}

const headerFor = (kind, name) => {
    const tag = `// shadcn: ${name} | kind: ${kind} | docs/design/shadcn.md`;
    if (kind === "server") return `${tag}\n// Compiled by the HBX JSX runtime: pure markup, static class strings (cx / withClass), no hooks, context, Radix, clsx or tailwind-merge.\n`;
    const note = kind === "island-client-only" ? "rendered in the browser only (listed in the islands `clientOnly`)" : "pre-rendered to HTML, then hydrated";
    return `/** @jsxImportSource react */\n${tag}\n// The theme compiles JSX against the HBX runtime; client code ships to the browser and must use plain React's. ${note[0].toUpperCase()}${note.slice(1)}.\n"use client"\n`;
};

/** Adds the tag header and, for a client component, the React pragma and the "use client" directive. Any directive the CLI wrote is dropped first. */
export const tag = (source, kind, name) => `${headerFor(kind, name)}\n${source.replace(/^\s*(["'])use client\1;?\s*/m, "").replace(/^\s*(["'])use server\1;?\s*/m, "").trimStart()}`;

/**
 * Server conversion. Handles the common shape `cn("static classes", className)` -> `withClass("static classes", className)` and leaves a
 * `TODO(shadcn-server)` on everything it cannot convert: hooks, Radix, asChild/Slot, cva with a caller className, `React.forwardRef`.
 * check.mjs fails while a TODO or a client-only import remains, so a server component is finished by hand.
 */
export function serverise(source) {
    let out = source.replace(/\bcn\(\s*((?:"[^"\n]*"|`[^`\n$]*`)(?:\s*\+\s*"[^"\n]*")*)\s*,\s*className\s*\)/g, "withClass($1, className)");
    out = out.replace(/\bcn\(\s*((?:"[^"\n]*"|`[^`\n$]*`))\s*\)/g, "cx($1)");
    const used = [/\bcx\(/.test(out) && "cx", /\bwithClass\(/.test(out) && "withClass"].filter(Boolean);
    out = out.replace(/import\s*\{\s*cn\s*\}\s*from\s*"@\/shadcn\/lib\/server"\n?/, used.length ? `import {${used.join(", ")}} from "@/shadcn/lib/server"\n` : "");
    const problems = [];
    if (/\bcn\(/.test(out)) problems.push("`cn(...)` with a non-static or merged argument: write static class strings with cx / withClass");
    if (/from\s+"radix-ui"|from\s+"@radix-ui\//.test(out)) problems.push("Radix needs the browser: this component is a client island");
    if (/\buse(State|Effect|Ref|Context|Id|Memo|Callback|Reducer|LayoutEffect)\b|React\.(useState|useEffect|useRef|useContext|forwardRef)/.test(out)) problems.push("hooks / forwardRef need React: this component is a client island");
    if (/\basChild\b|\bSlot\b/.test(out)) problems.push("`asChild` / `Slot` merge props at render time: pick the element at the call site instead");
    if (/\bcva\(/.test(out)) problems.push("cva is fine only when variants are static; never pass className into it (use withClass)");
    if (problems.length) out = `${problems.map((p) => `// TODO(shadcn-server): ${p}`).join("\n")}\n${out}`;
    return {source: out, problems};
}
