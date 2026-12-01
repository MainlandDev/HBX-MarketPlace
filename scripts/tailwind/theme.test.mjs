import {readdirSync, readFileSync, statSync} from "node:fs";
import {dirname, join, resolve} from "node:path";
import {fileURLToPath} from "node:url";
import postcss from "postcss";
import tailwind from "@tailwindcss/postcss";
import {describe, expect, it} from "vitest";
import {loadTokens} from "../design-tokens/load.mjs";
import {classSelectors} from "./inventory.mjs";

const entry = fileURLToPath(new URL("../../assets/scss/tailwind/_tailwind.scss", import.meta.url));
const kebab = (name) => name.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`);

const compile = async (candidates) => {
    const source = `${readFileSync(entry, "utf8")}\n@source inline("${candidates.join(" ")}");`;
    return (await postcss([tailwind()]).process(source, {from: entry})).css;
};

describe("theme layer", () => {
    // Every bound value is called with the literal var syntax, so the theme layer holds no colour, spacing, size or radius entries.
    it("has no named utilities for bound values: they are called as p-(--sass-x), bg-(--config-x)", async () => {
        const css = await compile(["bg-primary", "p-half", "text-small", "rounded-card", "bg-brand"]);
        for (const dead of [".bg-primary", ".p-half", ".text-small", ".rounded-card", ".bg-brand"]) expect(css, dead).not.toContain(dead);
    });

    it("calls merchant config colours as bg-(--config-color-*)", async () => {
        const css = await compile(["bg-(--config-color-primary)", "bg-(--config-color-primaryDarker)", "text-(--config-color-greyLightest)"]);
        expect(css).toContain("background-color: var(--config-color-primary)");
        expect(css).toContain("background-color: var(--config-color-primaryDarker)");
        expect(css).toContain("color: var(--config-color-greyLightest)");
    });

    it("calls every design token colour as bg-(--config-token-*)", async () => {
        const names = Object.keys(loadTokens().colors).map(kebab);
        const css = await compile(names.map((n) => `bg-(--config-token-${n})`));
        for (const name of names) expect(css, name).toContain(`background-color: var(--config-token-${name})`);
    });

    it("calls derived values as p-(--sass-*), with a type hint where the prefix is ambiguous", async () => {
        const css = await compile(["p-(--sass-spacing-single)", "text-(length:--config-fontSize-small)", "text-(--config-token-ink)"]);
        expect(css).toContain("padding: var(--sass-spacing-single)");
        expect(css).toContain("font-size: var(--config-fontSize-small)");
        expect(css).toContain("color: var(--config-token-ink)");
    });
});

describe("variable naming", () => {
    const root = fileURLToPath(new URL("../../", import.meta.url));
    const walk = (path) => (statSync(path).isDirectory() ? readdirSync(path).flatMap((item) => walk(join(path, item))) : /\.(tsx?|jsx?|scss)$/.test(path) ? [path] : []);

    it("leaves no --sv-* variable in the markup or the styles (it was split into --config-* and --sass-*)", () => {
        const stale = ["src", "assets/scss", "assets/js"].flatMap((dir) => walk(join(root, dir))).filter((file) => /--sv-/.test(readFileSync(file, "utf8")));
        expect(stale.map((file) => file.slice(root.length))).toEqual([]);
    });

    it("calls bound values only in the literal form: no named p-half / text-small / rounded-card utility in a className", () => {
        const named = /(?<![\w-])-?(?:p[xytblrse]?|m[xytblrse]?|gap(?:-[xy])?|top|left|right|bottom|w|h|size)-(?:base|single|double|half|third|quarter|fifth|sixth|eighth)(?![\w-])|(?<![\w-])text-(?:hero|largest|larger|large|small|smaller|smallest|tiny)(?![\w-])|(?<![\w-])rounded-card(?![\w-])/;
        const found = walk(join(root, "src")).filter((file) => [...readFileSync(file, "utf8").matchAll(/className=\{?"([^"]+)"/g)].some((m) => named.test(m[1])));
        expect(found.map((file) => file.slice(root.length))).toEqual([]);
    });
});

describe("emitted utilities", () => {
    // Tailwind takes candidates from any text in an @source folder (attributes, comments), and with `important` a stray
    // `.hidden` or `.block` would override third-party and merchant markup site-wide.
    it("only emits classes that a className in a listed @source folder actually uses", async () => {
        const source = readFileSync(entry, "utf8");
        const folders = [...source.matchAll(/^@source "([^"]+)";/gm)].map((m) => resolve(dirname(entry), m[1]));
        const used = new Set();
        const collect = (path) => {
            const text = readFileSync(path, "utf8");
            for (const m of text.matchAll(/className={?"([^"]+)"/g)) m[1].split(/\s+/).forEach((c) => used.add(c));
            // Class lists kept in a constant (the value may wrap onto the next line) and handed to className={name}.
            for (const m of text.matchAll(/^const \w+ =\s*"((?:[^"\\]|\\.)*)"/gm)) m[1].split(/\s+/).forEach((c) => used.add(c));
            // className={`a b ${cond ? "c d" : "e"}`}: the literal text plus the strings inside the placeholders.
            for (const m of text.matchAll(/className=\{`([^`]*)`\}/g)) {
                for (const s of m[1].matchAll(/"([^"]+)"/g)) s[1].split(/\s+/).forEach((c) => used.add(c));
                m[1].replace(/\$\{[^}]*\}/g, " ").split(/\s+/).forEach((c) => used.add(c));
            }
        };
        // An @source entry is a folder or a single file.
        const walk = (path) => {
            if (statSync(path).isFile()) {
                // Bundles that assets/js or src/server share as `export const NAME = "..."` count as class lists too.
                if (/\.(js|ts)$/.test(path)) {
                    for (const m of readFileSync(path, "utf8").matchAll(/^export const \w+ = "((?:[^"\\]|\\.)*)"/gm)) m[1].split(/\s+/).forEach((c) => used.add(c));
                }
                return /\.(tsx|jsx)$/.test(path) && collect(path);
            }
            for (const item of readdirSync(path)) walk(join(path, item));
        };
        folders.forEach(walk);
        expect(used.size).toBeGreaterThan(0);

        const css = (await postcss([tailwind()]).process(source, {from: entry})).css;
        const utilities = css.slice(css.indexOf("@layer utilities"), css.indexOf("@layer base", css.indexOf("@layer utilities")));
        const emitted = [...utilities.matchAll(/^\s*\.((?:\\.|[\w-])+)/gm)].map((m) => m[1].replaceAll("\\", ""));
        expect(emitted.filter((c) => !used.has(c))).toEqual([]);
    });
});

describe("legacy class collisions", () => {
    // `important` makes an emitted utility beat everything, so a utility named like an existing legacy class (`.table`, `.hidden`, `.container`)
    // would silently restyle every legacy element using that class. Write such a style as an arbitrary property instead: `[display:table]`.
    it("emits no utility whose name is already a class in the theme in the theme SCSS (Citadel and Foundation selectors now live in assets/scss too)", async () => {
        const legacy = new Set();
        const walk = (dir) => {
            for (const item of readdirSync(dir, {withFileTypes: true})) {
                const path = join(dir, item.name);
                if (item.isDirectory()) walk(path);
                else if (item.name.endsWith(".scss") && !/_css-vars/.test(item.name)) classSelectors(readFileSync(path, "utf8")).forEach((c) => legacy.add(c));
            }
        };
        walk(fileURLToPath(new URL("../../assets/scss", import.meta.url)));
        expect(legacy.size).toBeGreaterThan(50);

        const source = readFileSync(entry, "utf8");
        const css = (await postcss([tailwind()]).process(source, {from: entry})).css;
        const utilities = css.slice(css.indexOf("@layer utilities"), css.indexOf("@layer base", css.indexOf("@layer utilities")));
        const emitted = [...utilities.matchAll(/^\s*\.((?:\\.|[\w-])+)/gm)].map((m) => m[1].replaceAll("\\", ""));
        // Foundation defines these with the same meaning (`text-align: left/center !important`), so a utility of that name changes nothing.
        const sameMeaning = new Set(["text-center", "text-left", "text-right"]);
        expect(emitted.filter((c) => legacy.has(c) && !sameMeaning.has(c))).toEqual([]);
    });
});
