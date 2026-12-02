// Compares two compiled theme sheets by what they declare after var() is resolved. Usage: node scripts/resolved-css-diff.mjs before.css after.css
// A rule that is only a lost copy of a rule still present (two class names that became one) is reported separately as "collapsed", not as a difference.
import {readFileSync} from "node:fs";
import {diffResolved, resolvedEntries} from "./tailwind/resolved.mjs";

const [beforePath, afterPath] = process.argv.slice(2);
if (!beforePath || !afterPath) {
    console.error("usage: node scripts/resolved-css-diff.mjs before.css after.css");
    process.exit(2);
}
const before = readFileSync(beforePath, "utf8");
const after = readFileSync(afterPath, "utf8");
const {onlyBefore, onlyAfter} = diffResolved(before, after);
const present = new Set(resolvedEntries(after));
const collapsed = onlyBefore.filter((entry) => present.has(entry));
const lost = onlyBefore.filter((entry) => !present.has(entry));
if (collapsed.length) console.log(`${collapsed.length} duplicate rule(s) collapsed (an identical rule remains)`);
if (!lost.length && !onlyAfter.length) {
    console.log("no differences");
} else {
    for (const entry of lost) console.log(`- ${entry}`);
    for (const entry of onlyAfter) console.log(`+ ${entry}`);
    console.error(`${lost.length} only in before, ${onlyAfter.length} only in after`);
    process.exit(1);
}
