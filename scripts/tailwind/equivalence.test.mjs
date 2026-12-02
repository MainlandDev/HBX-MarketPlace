import {describe, expect, it} from "vitest";
import {checkSubstitutions, compileTokens} from "./equivalence.mjs";

const vars = (obj) => new Map(Object.entries(obj));
const TIMEOUT = 60000;

describe("compileTokens", () => {
    it("emits a rule for a utility token", async () => {
        expect(await compileTokens(["p-[4px]"])).toContain("padding: 4px");
    }, TIMEOUT);
});

describe("checkSubstitutions", () => {
    it("accepts a renamed variable with the same value", async () => {
        const pairs = [["bg-(--config-buttonStyle-primary-color)", "bg-(--config-button--primary-color)"]];
        const mismatches = await checkSubstitutions(pairs, vars({"--config-buttonStyle-primary-color": "#fff"}), vars({"--config-button--primary-color": "#fff"}));
        expect(mismatches).toEqual([]);
    }, TIMEOUT);

    it("reports a renamed variable whose value differs", async () => {
        const pairs = [["bg-(--config-buttonStyle-primary-color)", "bg-(--config-button--primary-color)"]];
        const mismatches = await checkSubstitutions(pairs, vars({"--config-buttonStyle-primary-color": "#fff"}), vars({"--config-button--primary-color": "#eee"}));
        expect(mismatches).toHaveLength(1);
        expect(mismatches[0].before).toBe("bg-(--config-buttonStyle-primary-color)");
        expect(mismatches[0].afterDecls).toContain("#eee");
    }, TIMEOUT);

    it("accepts a literal inline and keeps the hover variant", async () => {
        const pairs = [["hover:p-(--sass-a)", "hover:p-[4px]"]];
        expect(await checkSubstitutions(pairs, vars({"--sass-a": "4px"}), vars({}))).toEqual([]);
    }, TIMEOUT);

    it("reports a rewrite that drops the variant", async () => {
        const pairs = [["hover:p-(--sass-a)", "p-[4px]"]];
        expect(await checkSubstitutions(pairs, vars({"--sass-a": "4px"}), vars({}))).toHaveLength(1);
    }, TIMEOUT);

    it("keeps an arbitrary variant such as [:where(&)]", async () => {
        const pairs = [["[:where(&)]:p-(--sass-a)", "[:where(&)]:p-[4px]"]];
        expect(await checkSubstitutions(pairs, vars({"--sass-a": "4px"}), vars({}))).toEqual([]);
    }, TIMEOUT);

    it("reports a new token that is not a utility", async () => {
        const pairs = [["p-(--sass-a)", "not-a-utility-4px"]];
        const mismatches = await checkSubstitutions(pairs, vars({"--sass-a": "4px"}), vars({}));
        expect(mismatches).toHaveLength(1);
        expect(mismatches[0].afterDecls).toBe("");
    }, TIMEOUT);
});
