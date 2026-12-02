import {mkdtempSync, writeFileSync} from "node:fs";
import {tmpdir} from "node:os";
import path from "node:path";
import {describe, expect, it} from "vitest";
import {readFileSync} from "node:fs";
import {DEFAULT_CONFIG_PATH, loadTokens} from "./load.mjs";

const config = JSON.parse(readFileSync(DEFAULT_CONFIG_PATH, "utf8"));

const fixture = (mutate) => {
    const tokens = structuredClone(loadTokens());
    mutate(tokens);
    const dir = mkdtempSync(path.join(tmpdir(), "tokens-"));
    const file = path.join(dir, "tokens.json");
    writeFileSync(file, JSON.stringify(tokens));
    return file;
};

describe("loadTokens", () => {
    it("loads the real file with the required colour tokens", () => {
        const {colors} = loadTokens();
        for (const name of ["brand", "onBrand", "bg", "text", "accent-amber", "accent-blue", "accent-navy", "tint"]) {
            expect(colors).toHaveProperty(name);
        }
    });

    it("keeps brand red exactly as the live site", () => {
        expect(loadTokens().colors.brand.light).toBe("#EE0700");
    });

    it("gives every colour both a light and a dark value", () => {
        for (const [name, value] of Object.entries(loadTokens().colors)) {
            expect(value.light, name).toMatch(/^#/);
            expect(value.dark, name).toMatch(/^#/);
        }
    });

    it("takes a linked colour from config.json, upper-cased", () => {
        const t = loadTokens(undefined, {settings: {...config.settings, "color-primary": "#aa0000"}});
        expect(t.colors.brand.light).toBe("#AA0000");
    });

    it("uses darkConfigKey for the dark value and configKey when there is none", () => {
        const file = fixture((t) => (t.colors.bg.darkConfigKey = "color-secondary"));
        const t = loadTokens(file, {settings: {...config.settings, "color-secondary": "#010203"}});
        expect(t.colors.bg.dark).toBe("#010203");
        expect(t.colors.brand.dark).toBe(t.colors.brand.light);
    });

    it("keeps a literal dark value over configKey when there is no darkConfigKey", () => {
        const file = fixture((t) => Object.assign(t.colors.bg, {configKey: "body-bg", dark: "#010203"}));
        const t = loadTokens(file);
        expect(t.colors.bg.dark).toBe("#010203");
        expect(t.colors.bg.keys).toEqual({light: "body-bg", dark: undefined});
    });

    it("names the token and the setting when config.json lacks the key", () => {
        const {"color-primary": _omitted, ...settings} = config.settings;
        expect(() => loadTokens(undefined, {settings})).toThrow(/token brand \(light\): config\.json has no colour setting "color-primary"/);
    });

    it("fails with the token name when dark is missing", () => {
        const file = fixture((t) => delete t.colors.inkBorder.dark);
        expect(() => loadTokens(file)).toThrow(/token inkBorder: missing dark/);
    });

    it("fails on a pair that names an unknown token", () => {
        const file = fixture((t) => t.pairs.push({fg: "nope", bg: "bg", size: "normal", label: "x"}));
        expect(() => loadTokens(file)).toThrow(/unknown token in pair: nope/);
    });

    it("fails on a malformed hex with the token name", () => {
        const file = fixture((t) => (t.colors.inkBorder.light = "#0007"));
        expect(() => loadTokens(file)).toThrow(/token inkBorder/);
    });
});
