// Writes the value of a --sass-<name> custom property at the place that reads it, as a Tailwind arbitrary value (or plain CSS in SCSS),
// so the Sass variable behind it can go. See docs/superpowers/specs/2026-12-02-sass-var-layer-design.md (stage 3).
const escape = (text) => text.replace(/[.*+?^${}()|[\]\\-]/g, "\\$&");

// An arbitrary value reads "_" as a space, so spaces become "_" and a literal underscore cannot be written.
const arbitrary = (name, value) => {
    if (value.includes("_")) throw new Error(`value of --sass-${name} contains an underscore: ${value}`);
    return value.trim().replace(/\s+/g, "_");
};

const patterns = (name) => ({
    shorthand: new RegExp(`-\\((?:([a-z][a-z-]*):)?--sass-${escape(name)}(?![\\w-])\\)`, "g"),
    call: new RegExp(`var\\(--sass-${escape(name)}\\)`, "g"),
    read: new RegExp(`--sass-${escape(name)}(?![\\w-])`),
});

const inlineToken = (token, values) => {
    let out = token;
    for (const [name, value] of values) {
        const {shorthand, call} = patterns(name);
        out = out.replace(shorthand, (whole, type) => `-[${type ? `${type}:` : ""}${arbitrary(name, value)}]`);
        if (out.includes("[")) out = out.replace(call, () => arbitrary(name, value));
    }
    return out;
};

const SEPARATOR = /^(?:\s+|["'`{}])$/;

export function inlineVars(files, values) {
    const pairs = new Map();
    const note = (before, after) => {
        if (before !== after) pairs.set(`${before}\u0000${after}`, [before, after]);
        return after;
    };
    const mapTokens = (text, split) => text.split(split).map((part) => (SEPARATOR.test(part) || part === "" ? part : note(part, inlineToken(part, values)))).join("");

    const out = files.map(({path, text}) => {
        if (!/\.scss$/.test(path)) return {path, text: mapTokens(text, /(\s+|["'`{}])/)};
        // @apply bodies are class tokens; everything else is plain CSS where var() is replaced by the raw value.
        const parts = text.split(/(@apply\s+[^;]+;)/);
        const next = parts
            .map((part) => {
                if (part.startsWith("@apply")) return part.replace(/^(@apply\s+)([^;]+)(;)$/, (whole, head, body, tail) => head + mapTokens(body, /(\s+)/) + tail);
                let plain = part;
                for (const [name, value] of values) plain = plain.replace(patterns(name).call, () => value);
                return plain;
            })
            .join("");
        return {path, text: next};
    });
    const leftover = [...values.keys()].filter((name) => out.some(({text}) => patterns(name).read.test(text)));
    return {files: out, substitutions: [...pairs.values()], leftover};
}
