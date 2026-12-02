import {describe, expect, it} from "vitest";
import {renderScss} from "./generate.mjs";
import {loadTokens} from "./load.mjs";

// A rule runs to the first closing brace at its own indent (a `#{...}` interpolation also contains a brace).
const block = (css, opener) => {
    const start = css.indexOf(opener);
    if (start === -1) return "";
    const ends = ["\n}", "\n    }"].map((end) => css.indexOf(end, start)).filter((i) => i !== -1);
    return css.slice(start, Math.min(...ends));
};

describe("renderScss", () => {
    const css = renderScss(loadTokens());

    it("emits the light brand value in :root", () => {
        expect(block(css, ":root {")).toContain("--config-token-brand: #EE0700;");
    });

    it("emits dark values for the OS preference unless light is forced", () => {
        expect(block(css, ':root:not([data-theme="light"])')).toContain("--config-token-bg: #121212;");
    });

    it("emits dark values for the manual toggle", () => {
        expect(block(css, ':root[data-theme="dark"]')).toContain("--config-token-bg: #121212;");
    });

    it("zeroes motion durations for reduced motion", () => {
        expect(css).toMatch(/prefers-reduced-motion: reduce[\s\S]*--config-token-motion-base: 0ms;/);
    });

    it("never prints undefined", () => {
        expect(css).not.toContain("undefined");
    });

    it("includes type, space and radius custom properties", () => {
        expect(css).toContain("--config-token-font-stack:");
        expect(css).toContain("--config-token-space-4: 1rem;");
        expect(css).toContain("--config-token-radius-md: 0.5rem;");
    });
});

describe("renderScss options", () => {
    const tokens = loadTokens();

    it("leaves color-scheme out of the theme partial (it would restyle native controls with no theme support)", () => {
        expect(renderScss(tokens)).not.toMatch(/^\s*color-scheme:/m);
    });

    it("includes color-scheme in bible mode", () => {
        expect(renderScss(tokens, {bible: true})).toContain("color-scheme: light dark;");
    });

    it("forces light values for print in bible mode, whatever theme is active", () => {
        const css = renderScss(tokens, {bible: true});
        const print = css.slice(css.indexOf("@media print"));
        expect(print).toContain(':root[data-theme="dark"]');
        expect(print).toContain("--config-token-bg: #F2F2F2;");
        expect(renderScss(tokens)).not.toContain("@media print");
    });
});

describe("renderScss with stencil", () => {
    const tokens = loadTokens();
    const css = renderScss(tokens, {stencil: true});

    it("reads a linked colour from config.json at compile time", () => {
        expect(block(css, ":root {")).toContain('--config-token-brand: #{stencilColor("color-primary")};');
    });

    it("reads the dark value from darkConfigKey", () => {
        const linked = {...tokens, colors: {x: {...tokens.colors.brand, darkConfigKey: "color-secondary", keys: {light: "color-primary", dark: "color-secondary"}}}};
        expect(block(renderScss(linked, {stencil: true}), ':root[data-theme="dark"]')).toContain('--config-token-x: #{stencilColor("color-secondary")};');
    });

    it("writes a literal dark value when the colour has no dark key", () => {
        expect(block(css, ':root[data-theme="dark"]')).toContain("--config-token-bg: #121212;");
    });

    it("reads both themes from configKey when no dark key is set", () => {
        expect(block(css, ':root[data-theme="dark"]')).toContain('--config-token-brand: #{stencilColor("color-primary")};');
    });

    it("keeps the literal value of a colour with no configKey", () => {
        expect(block(css, ":root {")).toContain("--config-token-ink-border: #DDDDDD;");
    });

    it("writes plain hex for every colour unless stencil is asked for", () => {
        expect(renderScss(tokens)).not.toContain("stencilColor");
    });
});
