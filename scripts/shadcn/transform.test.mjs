import {readFileSync} from "node:fs";
import {fileURLToPath} from "node:url";
import postcss from "postcss";
import tailwind from "@tailwindcss/postcss";
import {describe, expect, it} from "vitest";
import {SEMANTIC_COLOURS, literalise, rewriteImports, serverise, tag, uiPath} from "./transform.mjs";

describe("literalise", () => {
    it("rewrites shadcn's semantic colours to the theme's config variables, keeping variants and opacity", () => {
        const out = literalise('className="bg-primary text-primary-foreground hover:bg-primary/90 dark:bg-input/30 focus-visible:ring-ring/50 border-input"');
        expect(out).toBe(
            'className="bg-(--config-buttonStyle-primary-backgroundColor) text-(--config-buttonStyle-primary-color) hover:bg-(--config-buttonStyle-primary-backgroundColor)/90 dark:bg-(--config-input-border-color)/30 focus-visible:ring-(--config-input-focus-border-color)/50 border-(--config-input-border-color)"',
        );
    });

    it("leaves sizes and unrelated utilities alone", () => {
        const source = 'className="rounded-md text-sm bg-black/50 text-foregroundish size-4"';
        expect(literalise(source)).toBe(source);
    });

    // shadcn's base layer colours every border; this theme has no such rule.
    it("gives a width-only border the border colour, once", () => {
        const out = literalise('className="rounded-xl border py-6"');
        expect(out).toBe('className="rounded-xl border py-6 border-(--config-container-border-global-color-base)"');
        expect(literalise(out)).toBe(out);
    });

    it("does not add a border colour when there is one, or none is wanted", () => {
        for (const source of ['"border border-input"', '"border-b border-transparent"', '"border-0"', '"flex"']) expect(literalise(source)).toBe(source.replace("border-input", "border-(--config-input-border-color)"));
    });

    it("does not touch code outside strings", () => {
        expect(literalise("const border = primary; // bg-primary")).toBe("const border = primary; // bg-primary");
    });

    it("only emits variables the theme defines (every mapped name is a --config-* bridge variable)", () => {
        for (const variable of Object.values(SEMANTIC_COLOURS)) expect(variable).toMatch(/^--config-[A-Za-z0-9-]+$/);
    });

    it("produces classes Tailwind compiles to the colour (not a width or a size)", async () => {
        const entry = fileURLToPath(new URL("../../assets/scss/tailwind/_tailwind.scss", import.meta.url));
        const classes = literalise('"bg-primary text-foreground border-border ring-ring outline-ring fill-muted-foreground"').slice(1, -1).split(" ");
        const css = (await postcss([tailwind()]).process(`${readFileSync(entry, "utf8")}\n@source inline("${classes.join(" ")}");`, {from: entry})).css;
        expect(css).toContain("background-color: var(--config-buttonStyle-primary-backgroundColor)");
        expect(css).toContain("color: var(--config-body-font-color)");
        expect(css).toContain("border-color: var(--config-container-border-global-color-base)");
        expect(css).toMatch(/--tw-ring-color: var\(--config-input-focus-border-color\)/);
        expect(css).toMatch(/outline-color: var\(--config-input-focus-border-color\)/);
        expect(css).toContain("fill: var(--config-color-textSecondary)");
    });
});

describe("rewriteImports", () => {
    const manifest = {button: {kind: "server"}, label: {kind: "island"}};

    it("points cn at the client helper, or at the server helper for a server component", () => {
        expect(rewriteImports('import { cn } from "cn"', {kind: "island", manifest}).source).toBe('import { cn } from "@/shadcn/lib/utils"');
        expect(rewriteImports('import { cn } from "@/lib/utils"', {kind: "server", manifest}).source).toBe('import { cn } from "@/shadcn/lib/server"');
    });

    it("points sibling imports at the folder they were installed into", () => {
        const {source, missing} = rewriteImports('import { Button } from "@/components/ui/button"\nimport { Label } from "@/components/ui/label"', {kind: "island", manifest});
        expect(source).toContain('from "@/shadcn/ui/server/button.tsx"');
        expect(source).toContain('from "@/shadcn/ui/client/label.tsx"');
        expect(missing).toEqual([]);
    });

    it("reports a sibling that has not been installed and tagged yet", () => {
        expect(rewriteImports('import { Input } from "@/components/ui/input"', {kind: "island", manifest}).missing).toEqual(["input"]);
    });
});

describe("tag", () => {
    it("gives a client component the React pragma, the tag and the directive", () => {
        const out = tag('import * as React from "react"\n', "island", "dialog");
        expect(out.startsWith("/** @jsxImportSource react */\n// shadcn: dialog | kind: island")).toBe(true);
        expect(out).toContain('"use client"');
        expect(out).toContain("Pre-rendered to HTML");
    });

    it("says so when a client component is browser-only", () => {
        expect(tag("export {}", "island-client-only", "popover")).toContain("Rendered in the browser only");
    });

    it("gives a server component the tag and no directive or pragma", () => {
        const out = tag('"use client"\nexport {}', "server", "card");
        expect(out).toContain("// shadcn: card | kind: server");
        expect(out).not.toContain("use client");
        expect(out).not.toContain("jsxImportSource");
    });

    it("maps a kind to its folder", () => {
        expect(uiPath("server", "card")).toBe("ui/server/card.tsx");
        expect(uiPath("island", "dialog")).toBe("ui/client/dialog.tsx");
        expect(uiPath("island-client-only", "popover")).toBe("ui/client/popover.tsx");
    });
});

describe("serverise", () => {
    it("converts cn with static classes and a caller className", () => {
        const {source, problems} = serverise('import { cn } from "@/shadcn/lib/server"\nconst a = <div className={cn("flex gap-2", className)} />\nconst b = <i className={cn("x")} />');
        expect(source).toContain('import {cx, withClass} from "@/shadcn/lib/server"');
        expect(source).toContain('className={withClass("flex gap-2", className)}');
        expect(source).toContain('className={cx("x")}');
        expect(problems).toEqual([]);
    });

    it("imports only what the file uses, and nothing when it uses neither", () => {
        expect(serverise('import { cn } from "@/shadcn/lib/server"\nconst a = <i className={cn("x")} />').source).toContain('import {cx} from "@/shadcn/lib/server"');
        expect(serverise('import { cn } from "@/shadcn/lib/server"\nconst a = <i className="x" />').source).not.toContain("lib/server");
    });

    it("flags what a server component cannot do, as a TODO check.mjs fails on", () => {
        const {source, problems} = serverise('import { Slot } from "radix-ui"\nconst X = () => { const [a] = React.useState(0); return <Slot asChild className={cn(variants({className}))} /> }');
        expect(problems.length).toBe(4);
        expect(source.startsWith("// TODO(shadcn-server)")).toBe(true);
    });
});
