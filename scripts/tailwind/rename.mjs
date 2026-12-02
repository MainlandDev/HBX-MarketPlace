// Renames the CSS variables of config passthroughs ($alias: stencilColor("key")) to --config-<key>, and rewrites the Sass readers of those
// aliases to the stencil call, so the declarations can go. See docs/superpowers/specs/2026-12-02-sass-var-layer-design.md (stage 2).
import {configName} from "./bridge.mjs";

// The type scale and family names are a deliberate vocabulary (spec: "My call"), so they stay declared and keep their names.
export const VOCABULARY = new Set(["fontSize-largest", "fontSize-larger", "fontSize-large", "fontSize-small", "fontSize-smaller", "fontSize-smallest", "fontFamily-sans", "fontFamily-headings"]);

export const renameSet = (defs, keep = VOCABULARY) => new Map([...defs].filter(([name]) => !keep.has(name)));

const escape = (text) => text.replace(/[.*+?^${}()|[\]\\-]/g, "\\$&");
const isString = (settings, key) => Object.hasOwn(settings, key) && typeof settings[key] === "string";

// One pass over the original text, so a name that is renamed to another renamed name is not renamed twice.
const replaceVars = (text, renames, settings) =>
    text.replace(/--config-(setting-)?([A-Za-z0-9_-]+)/g, (whole, twin, rest) => {
        if (twin) {
            const font = rest.match(/^(?:family|weight)-(.+)$/);
            if (font && isString(settings, font[1])) return `--config-${rest}`;
            return Object.hasOwn(settings, rest) ? `--config-${rest}` : whole;
        }
        const def = renames.get(rest);
        return def ? `--config-${configName(def.fn, def.key)}` : whole;
    });

const readersAndDeclarations = (text, renames, removed) => {
    let out = text;
    for (const [name, {fn, key}] of renames) {
        const declaration = new RegExp(`^\\$${escape(name)}[ \\t]*:[ \\t]*${fn}\\([ \\t]*"${escape(key)}"[ \\t]*\\)[ \\t]*;[ \\t]*(?:\\r?\\n|$)`, "m");
        if (declaration.test(out)) {
            out = out.replace(declaration, "");
            removed.push(name);
        }
    }
    const reader = [...renames].map(([name]) => escape(name)).join("|");
    if (!reader) return out;
    const re = new RegExp(`\\$(${reader})(?![\\w-])(?!\\s*:)`, "g");
    return out
        .split("\n")
        .map((line) => (/^\s*\/\//.test(line) ? line : line.replace(re, (whole, name) => `${renames.get(name).fn}("${renames.get(name).key}")`)))
        .join("\n");
};

// Class tokens that a rewrite changed: every whitespace-delimited token of a TS/JS file, and the tokens of each @apply in SCSS.
const tokensOf = (path, text) => {
    if (/\.scss$/.test(path)) return [...text.matchAll(/@apply\s+([^;]+);/g)].flatMap((match) => match[1].split(/\s+/));
    return text.split(/[\s"'`{}]+/);
};

export function renameAll(files, renames, settings) {
    const pairs = new Map();
    const removed = [];
    const out = files.map(({path, text}) => {
        for (const token of tokensOf(path, text)) {
            if (!token.includes("--config-")) continue;
            const next = replaceVars(token, renames, settings);
            if (next !== token) pairs.set(`${token}\u0000${next}`, [token, next]);
        }
        let next = replaceVars(text, renames, settings);
        if (/\.scss$/.test(path)) next = readersAndDeclarations(next, renames, removed);
        return {path, text: next};
    });
    return {files: out, substitutions: [...pairs.values()], removed: [...new Set(removed)]};
}
