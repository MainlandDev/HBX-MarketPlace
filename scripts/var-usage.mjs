// Usage report for the Sass setting variables. `node scripts/var-usage.mjs` prints shape x class counts;
// `--list unread|single|one-unit|shared` prints the names (and, with --shape <shape>, only that shape).
import {readdirSync, readFileSync, statSync} from "node:fs";
import {join} from "node:path";
import {classify, varUsage} from "./tailwind/usage.mjs";

const root = new URL("../", import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1");
const walk = (dir) => (statSync(dir).isDirectory() ? readdirSync(dir).flatMap((item) => walk(join(dir, item))) : /\.(scss|tsx?|js)$/.test(dir) ? [dir] : []);
const load = (paths) => paths.map((path) => ({path: path.slice(root.length).replaceAll("\\", "/"), text: readFileSync(path, "utf8")}));

const settingsDir = join(root, "assets/scss/settings");
const settings = load(readdirSync(settingsDir).filter((f) => /^_settings.*\.scss$/.test(f)).map((f) => join(settingsDir, f)));
const readers = load(["src", "assets/js", "assets/scss"].flatMap((dir) => walk(join(root, dir))));
const rows = varUsage(settings, readers).map((row) => ({...row, class: classify(row)}));

const args = process.argv.slice(2);
const listAt = args.indexOf("--list");
const shapeAt = args.indexOf("--shape");
if (listAt >= 0) {
    const wanted = args[listAt + 1];
    const shape = shapeAt >= 0 ? args[shapeAt + 1] : null;
    for (const row of rows.filter((r) => r.class === wanted && (!shape || r.shape === shape))) console.log(row.name);
} else {
    const classes = ["unread", "single", "one-unit", "shared"];
    const shapes = [...new Set(rows.map((r) => r.shape))];
    console.log(["shape".padEnd(12), ...classes.map((c) => c.padStart(9)), "total".padStart(7)].join(""));
    for (const shape of shapes) {
        const counts = classes.map((c) => rows.filter((r) => r.shape === shape && r.class === c).length);
        console.log([shape.padEnd(12), ...counts.map((n) => String(n).padStart(9)), String(counts.reduce((a, b) => a + b, 0)).padStart(7)].join(""));
    }
}
