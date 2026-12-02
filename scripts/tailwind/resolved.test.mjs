import {describe, expect, it} from "vitest";
import {diffResolved, resolveValue, resolvedEntries, rootVars} from "./resolved.mjs";

const vars = (obj) => new Map(Object.entries(obj));

describe("rootVars", () => {
    it("collects custom properties from :root rules at any depth and lets the last one win", () => {
        const css = ":root { --a: 1px; } @layer base { :root, :host { --b: 2px; --a: 3px; } } .x { --c: 4px; }";
        expect([...rootVars(css)]).toEqual([["--a", "3px"], ["--b", "2px"]]);
    });
});

describe("resolveValue", () => {
    it("substitutes a defined variable", () => {
        expect(resolveValue("var(--a)", vars({"--a": "1px"}))).toBe("1px");
    });

    it("uses the fallback for an undefined variable, including a nested one", () => {
        expect(resolveValue("var(--x, var(--a, 2px))", vars({}))).toBe("2px");
        expect(resolveValue("var(--x, 5px)", vars({"--a": "1px"}))).toBe("5px");
    });

    it("resolves a variable defined by another variable", () => {
        expect(resolveValue("calc(var(--a) * 2)", vars({"--a": "var(--b)", "--b": "3px"}))).toBe("calc(3px * 2)");
    });

    it("leaves a cycle and an undefined variable without fallback as written", () => {
        expect(resolveValue("var(--a)", vars({"--a": "var(--b)", "--b": "var(--a)"}))).toBe("var(--a)");
        expect(resolveValue("var(--nope)", vars({}))).toBe("var(--nope)");
    });
});

describe("resolvedEntries", () => {
    it("ignores selectors and custom property declarations and keeps the at-rule chain", () => {
        const css = ":root{--a:1px}@media (min-width: 801px){.p-\\(--a\\){padding:var(--a)}}";
        expect(resolvedEntries(css)).toEqual(["@media (min-width: 801px)␟padding:1px"]);
    });
});

describe("diffResolved", () => {
    it("reports nothing when only a class name and a variable name change but the value is the same", () => {
        const before = ":root{--sass-a:4px}.p-\\(--sass-a\\){padding:var(--sass-a)}";
        const after = ":root{--config-a:4px}.p-\\[4px\\]{padding:4px}";
        expect(diffResolved(before, after)).toEqual({onlyBefore: [], onlyAfter: []});
    });

    it("reports a changed value on both sides", () => {
        const before = ":root{--a:4px}.x{padding:var(--a)}";
        const after = ":root{--a:5px}.x{padding:var(--a)}";
        expect(diffResolved(before, after)).toEqual({onlyBefore: ["␟padding:4px"], onlyAfter: ["␟padding:5px"]});
    });

    it("counts duplicates, so a lost copy of an identical rule is reported", () => {
        const before = ".a{margin:0}.b{margin:0}";
        const after = ".a{margin:0}";
        expect(diffResolved(before, after)).toEqual({onlyBefore: ["␟margin:0"], onlyAfter: []});
    });
});
