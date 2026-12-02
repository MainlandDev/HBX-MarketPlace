// Generates assets/scss/settings/global/color/_design-tokens.scss from docs/design/tokens.json.
// --write  write the file; --check  fail if the file is stale (line endings are ignored: a Windows checkout has CRLF).
// Colours linked to config.json are written as stencilColor() calls; colours without a configKey carry their literal value.
import {readFileSync, writeFileSync} from "node:fs";
import {fileURLToPath} from "node:url";
import {renderScss} from "./design-tokens/generate.mjs";
import {loadTokens} from "./design-tokens/load.mjs";

const target = new URL("../assets/scss/settings/global/color/_design-tokens.scss", import.meta.url);
const tokens = loadTokens();
const scss = renderScss(tokens, {stencil: true});

if (process.argv.includes("--write")) {
    writeFileSync(target, scss);
    console.log("wrote", fileURLToPath(target));
} else if (process.argv.includes("--check")) {
    let current = "";
    try {
        current = readFileSync(target, "utf8");
    } catch {}
    if (current.replace(/\r\n/g, "\n") !== scss) {
        console.error("_design-tokens.scss is stale: run node scripts/generate-design-tokens.mjs --write");
        process.exit(1);
    }
    console.log("_design-tokens.scss is up to date");
}
