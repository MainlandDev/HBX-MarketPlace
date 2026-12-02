// Stage 2 of the Sass-variable cut: name every config passthrough by its config.json key.
// node scripts/rename-config-vars.mjs [--write] [--subs substitutions.json]
// Without --write it only reports. The substitutions file lists every changed class token, for scripts/equivalence-check.mjs.
import {readdirSync, readFileSync, statSync, writeFileSync} from "node:fs";
import {join} from "node:path";
import {fileURLToPath} from "node:url";
import {scanVariables} from "./tailwind/bridge.mjs";
import {renameAll, renameSet} from "./tailwind/rename.mjs";

const root = fileURLToPath(new URL("../", import.meta.url));
const walk = (dir, extension) => (statSync(dir).isDirectory() ? readdirSync(dir).flatMap((item) => walk(join(dir, item), extension)) : extension.test(dir) ? [dir] : []);
const load = (paths) => paths.map((path) => ({path, text: readFileSync(path, "utf8")}));

const settingsDir = join(root, "assets/scss/settings");
const {defs} = scanVariables(load(readdirSync(settingsDir).filter((f) => /^_settings.*\.scss$/.test(f)).sort().map((f) => join(settingsDir, f))));
const renames = renameSet(defs);
const settings = JSON.parse(readFileSync(join(root, "config.json"), "utf8")).settings;

const files = load([
    ...walk(join(root, "src"), /\.(?:ts|tsx)$/),
    ...walk(join(root, "assets/js"), /\.js$/),
    ...walk(join(root, "assets/scss"), /\.scss$/).filter((path) => !/_css-vars\.scss$/.test(path)),
]);
const {files: next, substitutions, removed} = renameAll(files, renames, settings);
const changed = next.filter(({text}, i) => text !== files[i].text);

console.log(`${renames.size} passthroughs, ${changed.length} files changed, ${substitutions.length} class tokens, ${removed.length} declarations removed`);
const args = process.argv.slice(2);
if (args.includes("--write")) for (const {path, text} of changed) writeFileSync(path, text);
const subsAt = args.indexOf("--subs");
if (subsAt >= 0) writeFileSync(args[subsAt + 1], JSON.stringify(substitutions, null, 1));
