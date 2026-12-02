import {readFileSync} from "node:fs";
import {parseHex} from "./contrast.mjs";

export const DEFAULT_TOKENS_PATH = new URL("../../docs/design/tokens.json", import.meta.url);
export const DEFAULT_CONFIG_PATH = new URL("../../config.json", import.meta.url);

// Each theme of a colour token is read from config.json (`configKey` for light, `darkConfigKey` for dark) or taken from a literal `light` / `dark`.
// Dark resolves `darkConfigKey`, then a literal `dark`, then `configKey` (the themes share a value). Light resolves `configKey`, then a literal `light`.
// The returned tokens always have `light` and `dark` as upper-case hex, plus `keys`: the config.json key each theme was read from (undefined for a literal).
// The bible, the contrast report and the SCSS renderer read that one shape.
export function loadTokens(path = DEFAULT_TOKENS_PATH, config = JSON.parse(readFileSync(DEFAULT_CONFIG_PATH, "utf8"))) {
    const tokens = JSON.parse(readFileSync(path, "utf8"));
    for (const [name, value] of Object.entries(tokens.colors)) {
        for (const theme of ["light", "dark"]) {
            const key = theme === "dark" ? (value.darkConfigKey ?? (value.dark ? undefined : value.configKey)) : value.configKey;
            let hex = value[theme];
            value.keys = {...value.keys, [theme]: key};
            if (key) {
                hex = config.settings?.[key];
                if (typeof hex !== "string") throw new Error(`token ${name} (${theme}): config.json has no colour setting "${key}"`);
            } else if (!hex) {
                throw new Error(`token ${name}: missing ${theme}`);
            }
            try {
                parseHex(hex);
            } catch (error) {
                throw new Error(`token ${name} (${theme}): ${error.message}`);
            }
            value[theme] = hex.toUpperCase();
        }
    }
    // The stack is the family set in config.json (Stencil stores it as "Google_Open+Sans_700") followed by the fixed fallbacks.
    const {fontFamilyKey, fontStackFallback} = tokens.type;
    const font = config.settings?.[fontFamilyKey];
    if (typeof font !== "string" || !font.split("_")[1]) throw new Error(`type: config.json has no font setting "${fontFamilyKey}"`);
    tokens.type.fontStack = `"${font.split("_")[1].split(",")[0].replaceAll("+", " ")}", ${fontStackFallback}`;
    for (const pair of tokens.pairs) {
        for (const side of [pair.fg, pair.bg]) {
            if (!tokens.colors[side]) throw new Error(`unknown token in pair: ${side}`);
        }
    }
    return tokens;
}
