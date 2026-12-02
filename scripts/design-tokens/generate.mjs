const kebab = (name) => name.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`);

const colorLines = (colors, theme, indent = "    ") =>
    Object.entries(colors).map(([name, value]) => `${indent}--config-token-${kebab(name)}: ${value[theme]};`);

const scaleLines = (prefix, obj) => Object.entries(obj).map(([k, v]) => `    --config-token-${prefix}-${k}: ${v};`);

// bible: true adds what only the design bible needs. `color-scheme` would restyle the storefront's native controls
// (scrollbars, selects) for dark-OS visitors before the theme consumes the dark tokens, and the print override keeps
// paper output light whichever theme is active.
export function renderScss(tokens, {bible = false} = {}) {
    const {colors, type, space, radius, motion} = tokens;
    const scheme = (value, indent = "    ") => (bible ? [`${indent}color-scheme: ${value};`] : []);
    const out = [
        "// Design bible token block, rendered from docs/design/tokens.json and config.json (not emitted into the theme).",
        ":root {",
        ...scheme("light dark"),
        ...colorLines(colors, "light", "    "),
        `    --config-token-font-stack: ${type.fontStack};`,
        `    --config-token-font-size-base: ${type.baseSize};`,
        `    --config-token-line-height-base: ${type.baseLineHeight};`,
        ...scaleLines("font-size", type.scale),
        ...scaleLines("space", space),
        ...scaleLines("radius", radius),
        ...scaleLines("motion", motion),
        "}",
        "",
        "@media (prefers-color-scheme: dark) {",
        '    :root:not([data-theme="light"]) {',
        ...colorLines(colors, "dark", "        "),
        "    }",
        "}",
        "",
        ':root[data-theme="dark"] {',
        ...scheme("dark"),
        ...colorLines(colors, "dark", "    "),
        "}",
        "",
        ...(bible ? [':root[data-theme="light"] {', ...scheme("light"), "}", ""] : []),
        "@media (prefers-reduced-motion: reduce) {",
        "    :root {",
        ...Object.keys(motion).map((k) => `        --config-token-motion-${k}: 0ms;`),
        "    }",
        "}",
        "",
        ...(bible
            ? [
                  "@media print {",
                  '    :root, :root:not([data-theme="light"]), :root[data-theme="dark"], :root[data-theme="light"] {',
                  "        color-scheme: light;",
                  ...colorLines(colors, "light", "        "),
                  "    }",
                  "}",
                  "",
              ]
            : []),
    ];
    return out.join("\n");
}
