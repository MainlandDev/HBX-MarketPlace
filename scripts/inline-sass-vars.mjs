// Stage 3 of the Sass-variable cut: write a --sass-<name> value at its readers and drop the declaration.
// node scripts/inline-sass-vars.mjs --sheet before.css --names a,b,c [--write] [--subs substitutions.json]
// The value comes from the compiled sheet (the baseline), so what is written is exactly what the browser got.
import {readdirSync, readFileSync, statSync, writeFileSync} from "node:fs";
import {join} from "node:path";
import {fileURLToPath} from "node:url";
import {inlineVars} from "./tailwind/inline.mjs";
import {rootVars} from "./tailwind/resolved.mjs";

const args = process.argv.slice(2);
const option = (flag) => (args.includes(flag) ? args[args.indexOf(flag) + 1] : undefined);
const sheet = option("--sheet");
const names = (option("--names") ?? "").split(",").filter(Boolean);
if (!sheet || !names.length) {
    console.error("usage: node scripts/inline-sass-vars.mjs --sheet before.css --names a,b,c [--write] [--subs substitutions.json]");
    process.exit(2);
}

const root = fileURLToPath(new URL("../", import.meta.url));
const walk = (dir, extension) => (statSync(dir).isDirectory() ? readdirSync(dir).flatMap((item) => walk(join(dir, item), extension)) : extension.test(dir) ? [dir] : []);
const load = (paths) => paths.map((path) => ({path, text: readFileSync(path, "utf8")}));

const vars = rootVars(readFileSync(sheet, "utf8"));
const values = new Map();
for (const name of names) {
    if (!vars.has(`--sass-${name}`)) console.error(`no --sass-${name} in the sheet: skipped`);
    else values.set(name, vars.get(`--sass-${name}`));
}

const files = load([
    ...walk(join(root, "src"), /\.(?:ts|tsx)$/),
    ...walk(join(root, "assets/js"), /\.js$/),
    ...walk(join(root, "assets/scss"), /\.scss$/).filter((path) => !/_css-vars\.scss$/.test(path)),
]);
const {files: next, substitutions, leftover} = inlineVars(files, values);

// A declaration goes only when nothing reads the variable any more, in CSS or in Sass.
const settingsPaths = readdirSync(join(root, "assets/scss/settings")).filter((f) => /^_settings.*\.scss$/.test(f)).map((f) => join(root, "assets/scss/settings", f));
const declaration = (name) => new RegExp(`^\\$${name.replace(/[-.]/g, "\\$&")}[ \\t]*:[^;]*;[ \\t]*(?:\\r?\\n|$)`, "m");
const stripped = (names) => next.map((file) => (settingsPaths.includes(file.path) ? {...file, text: names.reduce((text, name) => text.replace(declaration(name), ""), file.text)} : file));
// A name that another remaining declaration still reads as $name keeps its declaration (removing it would break the Sass compile); repeat until stable,
// because dropping one declaration can free the names it read.
let removable = [...values.keys()].filter((name) => !leftover.includes(name));
const sassRead = [];
for (let changedSet = true; changedSet; ) {
    const view = stripped(removable);
    const blocked = removable.filter((name) => view.some(({path, text}) => settingsPaths.includes(path) && new RegExp(`\\$${name.replace(/[-.]/g, "\\$&")}(?![\\w-])`).test(text)));
    changedSet = blocked.length > 0;
    removable = removable.filter((name) => !blocked.includes(name));
    sassRead.push(...blocked);
}
const out = stripped(removable);
const changed = out.filter(({text}, i) => text !== files[i].text);
console.log(`${values.size} names, ${changed.length} files changed, ${substitutions.length} class tokens, ${removable.length} declarations removed`);
if (leftover.length) console.log(`still read (declaration kept): ${leftover.join(", ")}`);
if (sassRead.length) console.log(`still read by Sass: ${sassRead.join(", ")}`);
if (args.includes("--write")) for (const {path, text} of changed) writeFileSync(path, text);
if (option("--subs")) writeFileSync(option("--subs"), JSON.stringify(substitutions, null, 1));
