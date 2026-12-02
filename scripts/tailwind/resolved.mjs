// Resolves var() against the :root custom properties of a compiled sheet, so two sheets can be compared by what they declare,
// whatever the variables and class names are called.
import postcss from "postcss";

const SEP = "␟";

export function rootVars(css) {
    const vars = new Map();
    postcss.parse(css).walkRules((rule) => {
        if (!rule.selectors.some((selector) => selector.trim() === ":root")) return;
        rule.each((node) => {
            if (node.type === "decl" && node.prop.startsWith("--")) vars.set(node.prop, node.value.trim());
        });
    });
    return vars;
}

// Index of the ")" matching the "(" at `open`.
const closing = (text, open) => {
    let depth = 0;
    for (let i = open; i < text.length; i++) {
        if (text[i] === "(") depth++;
        else if (text[i] === ")" && --depth === 0) return i;
    }
    return -1;
};

export function resolveValue(value, vars, seen = []) {
    let out = "";
    let at = 0;
    for (;;) {
        const start = value.indexOf("var(", at);
        if (start < 0) return out + value.slice(at);
        const end = closing(value, start + 3);
        if (end < 0) return out + value.slice(at);
        out += value.slice(at, start);
        const inner = value.slice(start + 4, end);
        const comma = (() => {
            let depth = 0;
            for (let i = 0; i < inner.length; i++) {
                if (inner[i] === "(") depth++;
                else if (inner[i] === ")") depth--;
                else if (inner[i] === "," && depth === 0) return i;
            }
            return -1;
        })();
        const name = (comma < 0 ? inner : inner.slice(0, comma)).trim();
        const fallback = comma < 0 ? null : inner.slice(comma + 1).trim();
        if (vars.has(name) && !seen.includes(name)) {
            const resolved = resolveValue(vars.get(name), vars, [...seen, name]);
            out += resolved.includes(`var(${name}`) ? value.slice(start, end + 1) : resolved;
        } else if (fallback !== null) out += resolveValue(fallback, vars, seen);
        else out += value.slice(start, end + 1);
        at = end + 1;
    }
}

export const normalise = (text) => text.replace(/\s+/g, " ").replace(/\s*([:,;(){}])\s*/g, "$1").trim();

export const atRuleChain = (node) => {
    const parts = [];
    for (let parent = node.parent; parent && parent.type !== "root"; parent = parent.parent) {
        if (parent.type === "atrule") parts.unshift(`@${parent.name} ${parent.params}`.trim());
    }
    return parts.join(" > ");
};

export function resolvedEntries(css) {
    const root = postcss.parse(css);
    const vars = rootVars(css);
    const entries = [];
    root.walkRules((rule) => {
        const decls = [];
        rule.each((node) => {
            if (node.type === "decl" && !node.prop.startsWith("--")) decls.push(`${node.prop}:${normalise(resolveValue(node.value, vars))}${node.important ? "!important" : ""}`);
        });
        if (decls.length) entries.push(`${atRuleChain(rule)}${SEP}${decls.join(";")}`);
    });
    return entries.sort();
}

export function diffResolved(before, after) {
    const count = (entries) => entries.reduce((map, entry) => map.set(entry, (map.get(entry) || 0) + 1), new Map());
    const a = count(resolvedEntries(before));
    const b = count(resolvedEntries(after));
    const only = (from, other) => [...from].flatMap(([entry, n]) => Array(Math.max(0, n - (other.get(entry) || 0))).fill(entry));
    return {onlyBefore: only(a, b), onlyAfter: only(b, a)};
}
