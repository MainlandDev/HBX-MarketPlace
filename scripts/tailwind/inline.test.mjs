import {describe, expect, it} from "vitest";
import {inlineVars} from "./inline.mjs";

const values = new Map([["a", "4px"], ["border", "1px solid #ccc"], ["ab", "9px"]]);
const run = (path, text, v = values) => {
    const {files, substitutions, leftover} = inlineVars([{path, text}], v);
    return {text: files[0].text, substitutions, leftover};
};

describe("inlineVars in markup", () => {
    it("turns the shorthand call into an arbitrary value and records the token", () => {
        const out = run("src/a.tsx", '<a className="p-2 px-(--sass-a)" />');
        expect(out.text).toBe('<a className="p-2 px-[4px]" />');
        expect(out.substitutions).toEqual([["px-(--sass-a)", "px-[4px]"]]);
    });

    it("keeps a type hint and the variants in front of the utility", () => {
        expect(run("src/a.tsx", '"[:where(&)]:hover:text-(length:--sass-a)"').text).toBe('"[:where(&)]:hover:text-[length:4px]"');
    });

    it("replaces var() inside an arbitrary property and writes spaces as underscores", () => {
        expect(run("src/a.tsx", '"[:where(&)]:[border:var(--sass-border)]"').text).toBe('"[:where(&)]:[border:1px_solid_#ccc]"');
    });

    it("does not touch a longer variable name", () => {
        const out = run("src/a.tsx", '"px-(--sass-ab) px-(--sass-a)"', new Map([["a", "4px"]]));
        expect(out.text).toBe('"px-(--sass-ab) px-[4px]"');
        expect(out.leftover).toEqual([]);
    });

    it("leaves a read outside an arbitrary value and reports it", () => {
        const out = run("src/a.tsx", "style={{padding: 'var(--sass-a)'}}");
        expect(out.text).toBe("style={{padding: 'var(--sass-a)'}}");
        expect(out.leftover).toEqual(["a"]);
    });
});

describe("inlineVars in scss", () => {
    it("writes the raw value into a plain declaration", () => {
        expect(run("assets/scss/x.scss", ".a { margin: var(--sass-a); border: var(--sass-border); }").text).toBe(".a { margin: 4px; border: 1px solid #ccc; }");
    });

    it("converts @apply tokens like markup tokens and records them", () => {
        const out = run("assets/scss/x.scss", ".a { @apply p-(--sass-a) hover:[border:var(--sass-border)]; }");
        expect(out.text).toBe(".a { @apply p-[4px] hover:[border:1px_solid_#ccc]; }");
        expect(out.substitutions).toEqual([["p-(--sass-a)", "p-[4px]"], ["hover:[border:var(--sass-border)]", "hover:[border:1px_solid_#ccc]"]]);
    });
});

describe("inlineVars values", () => {
    it("refuses a value that contains an underscore, which an arbitrary value would read as a space", () => {
        expect(() => run("src/a.tsx", '"p-(--sass-u)"', new Map([["u", "a_b"]]))).toThrow(/underscore/);
    });
});
