import {readFileSync} from "node:fs";
import {parseHex} from "./contrast.mjs";

export const DEFAULT_TOKENS_PATH = new URL("../../docs/design/tokens.json", import.meta.url);
export const DEFAULT_CONFIG_PATH = new URL("../../config.json", import.meta.url);

// A colour token is either linked to config.json (`configKey` for the light value, `darkConfigKey` for the dark one; dark falls back to
// `configKey` when the two themes share a value) or, as a recorded deviation, carries literal `light` and `dark` values.
// The returned tokens always have `light` and `dark` as upper-case hex, so the bible, the contrast report and the SCSS renderer read one shape.
export function loadTokens(path = DEFAULT_TOKENS_PATH, config = JSON.parse(readFileSync(DEFAULT_CONFIG_PATH, "utf8"))) {
    const tokens = JSON.parse(readFileSync(path, "utf8"));
    for (const [name, value] of Object.entries(tokens.colors)) {
        for (const theme of ["light", "dark"]) {
            const key = value.configKey && (theme === "dark" ? (value.darkConfigKey ?? value.configKey) : value.configKey);
            let hex = value[theme];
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
