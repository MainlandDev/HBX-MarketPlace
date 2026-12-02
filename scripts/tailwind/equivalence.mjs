// Proves that rewriting one Tailwind class token into another leaves the generated declarations unchanged: both tokens are compiled with the
// real theme entry, var() is resolved against each side's own :root values, and the rules that belong to each token are compared
// (at-rule chain, selector with the token replaced by "&", resolved declarations).
import {readFileSync} from "node:fs";
import {fileURLToPath} from "node:url";
import postcss from "postcss";
import tailwind from "@tailwindcss/postcss";
import {atRuleChain, normalise, resolveValue} from "./resolved.mjs";

const SEP = "␟";
const entry = fileURLToPath(new URL("../../assets/scss/tailwind/_tailwind.scss", import.meta.url));

export async function compileTokens(tokens) {
    const source = `${readFileSync(entry, "utf8")}\n@source inline("${[...new Set(tokens)].join(" ")}");`;
    return (await postcss([tailwind()]).process(source, {from: entry})).css;
}

// CSS.escape, which is how Tailwind writes a class name into a selector.
const cssEscape = (value) =>
    [...value]
        .map((char, index) => {
            const code = char.codePointAt(0);
            if (code === 0) return "�";
            if ((code >= 1 && code <= 31) || code === 127 || (index === 0 && code >= 48 && code <= 57)) return `\\${code.toString(16)} `;
            if (code >= 128 || char === "-" || char === "_" || /[0-9A-Za-z]/.test(char)) return char;
            return `\\${char}`;
        })
        .join("");

// Rules that style `token`, one entry each.
const entriesFor = (root, token, vars) => {
    const selectorClass = `.${cssEscape(token)}`;
    const entries = [];
    root.walkRules((rule) => {
        const own = rule.selectors.filter((selector) => {
            const at = selector.indexOf(selectorClass);
            return at >= 0 && !/[\w\\-]/.test(selector[at + selectorClass.length] ?? "");
        });
        if (!own.length) return;
        const decls = [];
        rule.each((node) => {
            if (node.type === "decl" && !node.prop.startsWith("--")) decls.push(`${node.prop}:${normalise(resolveValue(node.value, vars))}${node.important ? "!important" : ""}`);
        });
        for (const selector of own) entries.push(`${atRuleChain(rule)}${SEP}${selector.split(selectorClass).join("&")}${SEP}${decls.join(";")}`);
    });
    return entries.sort();
};

export async function checkSubstitutions(pairs, beforeVars, afterVars) {
    const before = postcss.parse(await compileTokens(pairs.map(([b]) => b)));
    const after = postcss.parse(await compileTokens(pairs.map(([, a]) => a)));
    const mismatches = [];
    for (const [beforeToken, afterToken] of pairs) {
        const b = entriesFor(before, beforeToken, beforeVars);
        const a = entriesFor(after, afterToken, afterVars);
        if (b.length && JSON.stringify(a) === JSON.stringify(b)) continue;
        mismatches.push({before: beforeToken, after: afterToken, beforeDecls: b.map((e) => e.split(SEP).pop()).join(" | "), afterDecls: a.map((e) => e.split(SEP).pop()).join(" | ")});
    }
    return mismatches;
}
