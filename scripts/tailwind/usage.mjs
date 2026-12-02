// Reports how each Sass setting variable is read: by CSS (`--config-NAME` / `--sass-NAME`) and by Sass (`$NAME`), and how widely.
const stripComments = (scss) => scss.replace(/\/\*[\s\S]*?\*\//g, "").replace(/^[ \t]*\/\/.*$/gm, "");
const escape = (name) => name.replace(/[.*+?^${}()|[\]\\-]/g, "\\$&");
const norm = (path) => path.replaceAll("\\", "/");

const PASSTHROUGH = /^stencil(?:Color|Number|String|FontFamily|FontWeight)\(\s*"[^"]+"\s*\)$/;
const DECLARATION = /^\$([\w-]+)\s*:\s*([^;]+);/gm;

// A component folder is one unit; every other file is its own unit.
export function unitOf(path) {
    const match = norm(path).match(/^src\/templates\/components\/([^/]+)\//);
    return match ? `components/${match[1]}` : norm(path);
}

const shapeOf = (def) => {
    if (PASSTHROUGH.test(def)) return "passthrough";
    if (/^rgba\(\s*stencil/.test(def)) return "wrapped";
    if (/^url\(/.test(def)) return "svg";
    if (/\$|spacing\(|remCalc\(|rem-calc\(|round\(/.test(def)) return "derived";
    return "literal";
};

// The oww alias block only re-exports names (--color-x: var(--config-x)), so it does not count as a reader.
const readerText = (path, text) => {
    if (/_oww-custom\.scss$/.test(norm(path))) {
        const cut = text.search(/^\/\/ ====/m);
        text = cut < 0 ? "" : text.slice(cut);
    }
    return /\.scss$/.test(norm(path)) ? stripComments(text) : text;
};

const count = (text, re) => (text.match(re) || []).length;

export function varUsage(settings, readers) {
    const declarations = [];
    for (const {text} of settings) {
        for (const match of stripComments(text).matchAll(DECLARATION)) declarations.push({name: match[1], def: match[2].trim().replace(/\s+/g, " ")});
    }
    const cssFiles = readers.filter(({path}) => !/_css-vars\.scss$/.test(norm(path))).map(({path, text}) => ({path: norm(path), text: readerText(path, text)}));
    const sassFiles = [...settings.map(({path, text}) => ({path: norm(path), text: stripComments(text)})), ...cssFiles.filter(({path}) => /\.scss$/.test(path))];
    return declarations.map(({name, def}) => {
        const css = new RegExp(`--(?:config|sass)-${escape(name)}(?![\\w-])`, "g");
        const sass = new RegExp(`\\$${escape(name)}(?![\\w-])`, "g");
        const own = new RegExp(`^[ \\t]*\\$${escape(name)}[ \\t]*:`, "gm");
        const cssReads = {};
        const sassReads = {};
        for (const {path, text} of cssFiles) {
            const n = count(text, css);
            if (n) cssReads[path] = n;
        }
        for (const {path, text} of sassFiles) {
            const n = count(text, sass) - count(text, own);
            if (n > 0) sassReads[path] = (sassReads[path] || 0) + n;
        }
        return {name, shape: shapeOf(def), def, cssReads, sassReads};
    });
}

export function classify(row) {
    const reads = {};
    for (const [path, n] of [...Object.entries(row.cssReads), ...Object.entries(row.sassReads)]) reads[path] = (reads[path] || 0) + n;
    const total = Object.values(reads).reduce((a, b) => a + b, 0);
    if (total === 0) return "unread";
    if (total === 1) return "single";
    return new Set(Object.keys(reads).map(unitOf)).size === 1 ? "one-unit" : "shared";
}
