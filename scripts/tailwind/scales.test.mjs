import {readFileSync} from "node:fs";
import {fileURLToPath} from "node:url";
import postcss from "postcss";
import tailwind from "@tailwindcss/postcss";
import {describe, expect, it} from "vitest";

const entry = fileURLToPath(new URL("../../assets/scss/tailwind/_tailwind.scss", import.meta.url));

const compile = async (candidates) =>
    (await postcss([tailwind()]).process(`${readFileSync(entry, "utf8")}\n@source inline("${candidates.join(" ")}");`, {from: entry})).css;

describe("breakpoints", () => {
    it("generates the theme's breakpoint names at the theme's widths", async () => {
        const widths = {xxsmall: 320, xsmall: 481, small: 551, medium: 801, large: 1261, xlarge: 1441, xxlarge: 1681, xxxlarge: 1920};
        const css = await compile(Object.keys(widths).map((name) => `${name}:flex`));
        for (const [name, width] of Object.entries(widths)) {
            expect(css, `breakpoint ${name}`).toMatch(new RegExp(`(width >= ${width}px|min-width: ${width}px)[\\s\\S]*?\\.${name}\\\\:flex`));
        }
    });

    it("does not generate Tailwind's own default breakpoint names", async () => {
        const css = await compile(["md:flex", "sm:flex", "lg:flex"]);
        expect(css).not.toMatch(/\.(md|sm|lg)\\:flex/);
    });
});

describe("spacing and type scales", () => {
    it("maps the theme's spacing keys to the bridged variables", async () => {
        const css = await compile(["p-(--sass-spacing-single)", "mt-(--sass-spacing-half)", "gap-(--sass-spacing-quarter)"]);
        expect(css).toContain("padding: var(--sass-spacing-single)");
        expect(css).toContain("margin-top: var(--sass-spacing-half)");
        expect(css).toContain("gap: var(--sass-spacing-quarter)");
    });

    it("calls the theme's font sizes as a typed length, without touching line-height", async () => {
        const css = await compile(["text-(length:--config-fontSize-small)", "text-(length:--sass-fontSize-tiny)"]);
        expect(css).toContain("font-size: var(--config-fontSize-small)");
        expect(css).toContain("font-size: var(--sass-fontSize-tiny)");
        expect(css).not.toMatch(/fontSize-small\\\)\s*\{[^}]*line-height/);
    });
});

describe("JS state class variants", () => {
    it("styles an element that Foundation/theme JS marks with .is-open or .is-active, without changing the JS", async () => {
        const css = await compile(["is-open:p-(--sass-spacing-half)", "is-active:text-(length:--config-fontSize-small)"]);
        expect(css).toMatch(/is-open\\:p-\\\(--sass-spacing-half\\\)[^{]*\.is-open[^{]*\{[^}]*padding: var\(--sass-spacing-half\)/);
        expect(css).toMatch(/is-active\\:text-\\\(length\\:--config-fontSize-small\\\)[^{]*\.is-active[^{]*\{[^}]*font-size: var\(--config-fontSize-small\)/);
    });
});

describe("merchant settings bridge", () => {
    it("exposes a stencil setting read directly in the SCSS as a custom property utilities can use", async () => {
        const css = await compile(["text-(--config-optimizedCheckout-link-color)"]);
        expect(css).toContain("color: var(--config-optimizedCheckout-link-color)");
    });
});
