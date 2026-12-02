import {describe, expect, it} from "vitest";
import {renameAll, renameSet} from "./rename.mjs";

const defs = new Map([
    ["buttonStyle-primary-color", {fn: "stencilColor", key: "button--primary-color"}],
    ["body-bg", {fn: "stencilColor", key: "body-bg"}],
    ["body-font-weight", {fn: "stencilFontWeight", key: "body-font"}],
]);
const settings = {"color-primary": "#ee0700", "button--primary-color": "#ffffff", "body-bg": "#ffffff", "body-font": "Google_Poppins_400", "fontSize-h4": 18};
const run = (path, text, renames = defs) => {
    const {files, substitutions, removed} = renameAll([{path, text}], renames, settings);
    return {text: files[0].text, substitutions, removed};
};

describe("renameSet", () => {
    it("keeps the type vocabulary out of the rename", () => {
        const all = new Map([...defs, ["fontSize-small", {fn: "stencilNumber", key: "fontSize-h4"}], ["fontFamily-sans", {fn: "stencilFontFamily", key: "body-font"}], ["fontSize-largest", {fn: "stencilNumber", key: "fontSize-h1"}]]);
        expect([...renameSet(all).keys()]).toEqual(["buttonStyle-primary-color", "body-bg", "body-font-weight"]);
    });
});

describe("renameAll", () => {
    it("renames a config read to the key and records the class token", () => {
        const out = run("src/a.tsx", '<a className="p-2 px-(--config-buttonStyle-primary-color)" />');
        expect(out.text).toBe('<a className="p-2 px-(--config-button--primary-color)" />');
        expect(out.substitutions).toEqual([["px-(--config-buttonStyle-primary-color)", "px-(--config-button--primary-color)"]]);
    });

    it("names a font weight alias by kind and key", () => {
        expect(run("src/a.tsx", "font-(weight:--config-body-font-weight)").text).toBe("font-(weight:--config-weight-body-font)");
    });

    it("folds the setting- twin into the key name, including font kinds, and leaves an unknown key alone", () => {
        const text = "--config-setting-color-primary --config-setting-family-body-font --config-setting-weight-body-font --config-setting-nope";
        expect(run("src/a.tsx", text).text).toBe("--config-color-primary --config-family-body-font --config-weight-body-font --config-setting-nope");
    });

    it("does not chain renames", () => {
        const chain = new Map([["x", {fn: "stencilColor", key: "y"}], ["y", {fn: "stencilColor", key: "z"}]]);
        expect(run("src/a.tsx", "--config-x --config-y", chain).text).toBe("--config-y --config-z");
    });

    it("rewrites a Sass reader to the stencil call and removes the declaration", () => {
        const scss = '$body-bg: stencilColor("body-bg");\n$tab: 1px solid $body-bg;\n$other: 2px;\n';
        const out = run("assets/scss/settings/_settings.scss", scss);
        expect(out.text).toBe('$tab: 1px solid stencilColor("body-bg");\n$other: 2px;\n');
        expect(out.removed).toEqual(["body-bg"]);
    });

    it("leaves Sass comments alone and does not touch a longer variable name", () => {
        const scss = '$body-bg: stencilColor("body-bg");\n// $body-bg is the page colour\n$body-bg-dark: darken($body-bg, 5%);\n';
        expect(run("assets/scss/settings/_settings.scss", scss).text).toBe('// $body-bg is the page colour\n$body-bg-dark: darken(stencilColor("body-bg"), 5%);\n');
    });

    it("records a token inside @apply but not a plain var() declaration", () => {
        const scss = ".a { @apply bg-(--config-buttonStyle-primary-color) hover:text-(--config-buttonStyle-primary-color); color: var(--config-buttonStyle-primary-color); }";
        const out = run("assets/scss/tailwind/_x.scss", scss);
        expect(out.text).toBe(".a { @apply bg-(--config-button--primary-color) hover:text-(--config-button--primary-color); color: var(--config-button--primary-color); }");
        expect(out.substitutions).toEqual([
            ["bg-(--config-buttonStyle-primary-color)", "bg-(--config-button--primary-color)"],
            ["hover:text-(--config-buttonStyle-primary-color)", "hover:text-(--config-button--primary-color)"],
        ]);
    });

    it("lists each token once across files", () => {
        const {substitutions} = renameAll(
            [{path: "src/a.tsx", text: '"px-(--config-buttonStyle-primary-color)"'}, {path: "src/b.tsx", text: '"px-(--config-buttonStyle-primary-color)"'}],
            defs,
            settings,
        );
        expect(substitutions).toHaveLength(1);
    });

    it("returns files unchanged when nothing matches", () => {
        const out = run("src/a.tsx", "text-(--config-fontSize-small) --color-primary: var(--config-color-primary)");
        expect(out.text).toBe("text-(--config-fontSize-small) --color-primary: var(--config-color-primary)");
        expect(out.substitutions).toEqual([]);
    });
});
