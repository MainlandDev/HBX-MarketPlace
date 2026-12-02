// Compares two compiled theme sheets by what they declare after var() is resolved. Usage: node scripts/resolved-css-diff.mjs before.css after.css
import {readFileSync} from "node:fs";
import {diffResolved} from "./tailwind/resolved.mjs";

const [beforePath, afterPath] = process.argv.slice(2);
if (!beforePath || !afterPath) {
    console.error("usage: node scripts/resolved-css-diff.mjs before.css after.css");
    process.exit(2);
}
const {onlyBefore, onlyAfter} = diffResolved(readFileSync(beforePath, "utf8"), readFileSync(afterPath, "utf8"));
if (!onlyBefore.length && !onlyAfter.length) {
    console.log("no differences");
} else {
    for (const entry of onlyBefore) console.log(`- ${entry}`);
    for (const entry of onlyAfter) console.log(`+ ${entry}`);
    console.error(`${onlyBefore.length} only in before, ${onlyAfter.length} only in after`);
    process.exit(1);
}
