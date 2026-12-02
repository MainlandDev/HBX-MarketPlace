import {describe, expect, it} from "vitest";
import {classify, unitOf, varUsage} from "./usage.mjs";

const settings = (text) => [{path: "assets/scss/settings/_settings.scss", text}];
const reader = (path, text) => ({path, text});
const row = (decl, readers) => varUsage(settings(decl), readers)[0];

describe("unitOf", () => {
    it("maps a component folder file to its component", () => {
        expect(unitOf("src/templates/components/cart/totals.tsx")).toBe("components/cart");
    });

    it("keeps shared files and backslash paths as their own unit", () => {
        expect(unitOf("src/server/formParts.tsx")).toBe("src/server/formParts.tsx");
        expect(unitOf("src\\templates\\components\\cart\\totals.tsx")).toBe("components/cart");
    });
});

describe("varUsage", () => {
    it("counts css reads per file for --config-NAME and --sass-NAME", () => {
        const r = row('$a: stencilColor("a");', [reader("src/server/x.tsx", "bg-(--config-a) text-(--sass-a) --config-ab")]);
        expect(r.cssReads).toEqual({"src/server/x.tsx": 2});
    });

    it("counts $NAME reads in other declarations as sass reads and not the declaration itself", () => {
        const text = '$b: 1px;\n$c: $b + 1;\n';
        const [b] = varUsage(settings(text), []);
        expect(b.name).toBe("b");
        expect(b.sassReads).toEqual({"assets/scss/settings/_settings.scss": 1});
    });

    it("ignores the generated bridge, comments, and the oww alias block", () => {
        const r = row('$a: 1px;', [
            reader("assets/scss/settings/global/_css-vars.scss", "--sass-a"),
            reader("assets/scss/x.scss", "// --sass-a\n/* --sass-a */"),
            reader("assets/scss/vendor/oww/_oww-custom.scss", ":root { --color-a: var(--sass-a); }\n// ====\n.x { y: 1 }"),
        ]);
        expect(r.cssReads).toEqual({});
        expect(r.sassReads).toEqual({});
    });

    it("shapes a declaration by its right-hand side", () => {
        const text = '$p: stencilColor("p");\n$w: rgba(stencilColor("w"), 0.9);\n$s: url("data:image/svg+xml;x");\n$d: spacing("single") + spacing("half");\n$l: 4px;\n';
        expect(varUsage(settings(text), []).map((r) => r.shape)).toEqual(["passthrough", "wrapped", "svg", "derived", "literal"]);
    });
});

describe("classify", () => {
    const a = (path, n = 1) => ({[path]: n});
    const base = {name: "a", shape: "literal", def: "1px", sassReads: {}};
    it("is unread when nothing reads it", () => {
        expect(classify({...base, cssReads: {}})).toBe("unread");
    });

    it("is single for exactly one read", () => {
        expect(classify({...base, cssReads: a("src/server/x.tsx")})).toBe("single");
    });

    it("is one-unit when several reads sit in one component folder", () => {
        const cssReads = {"src/templates/components/cart/a.tsx": 1, "src/templates/components/cart/b.tsx": 2};
        expect(classify({...base, cssReads})).toBe("one-unit");
    });

    it("is shared across two units", () => {
        const cssReads = {"src/server/x.tsx": 1, "src/server/y.tsx": 1};
        expect(classify({...base, cssReads})).toBe("shared");
    });

    it("counts a sass-only read as a read", () => {
        expect(classify({...base, cssReads: {}, sassReads: a("assets/scss/settings/_settings.scss")})).toBe("single");
    });
});
