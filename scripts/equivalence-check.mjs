// Usage: node scripts/equivalence-check.mjs substitutions.json before.css after.css
// substitutions.json is [[beforeToken, afterToken], ...]; the sheets supply the :root values each side resolves against.
import {readFileSync} from "node:fs";
import {checkSubstitutions} from "./tailwind/equivalence.mjs";
import {rootVars} from "./tailwind/resolved.mjs";

const [pairsPath, beforePath, afterPath] = process.argv.slice(2);
if (!pairsPath || !beforePath || !afterPath) {
    console.error("usage: node scripts/equivalence-check.mjs substitutions.json before.css after.css");
    process.exit(2);
}
const pairs = JSON.parse(readFileSync(pairsPath, "utf8"));
const mismatches = await checkSubstitutions(pairs, rootVars(readFileSync(beforePath, "utf8")), rootVars(readFileSync(afterPath, "utf8")));
for (const m of mismatches) console.log(`${m.before} -> ${m.after}\n  before: ${m.beforeDecls || "(no rule)"}\n  after:  ${m.afterDecls || "(no rule)"}`);
console.log(`${mismatches.length} mismatches`);
process.exit(mismatches.length ? 1 : 0);
