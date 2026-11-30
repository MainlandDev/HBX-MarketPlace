// Checks src/shadcn against its manifest. Used by scripts/shadcn/check.test.mjs and `npm run ui:check`.
import {existsSync, readdirSync, readFileSync} from "node:fs";
import {join} from "node:path";
import {literalise, uiPath} from "./transform.mjs";

export const KINDS = ["server", "island", "island-client-only"];

const readManifest = (root) => JSON.parse(readFileSync(join(root, "src/shadcn/manifest.json"), "utf8")).components;

/** Returns a list of problems, empty when every component is installed, tagged and in the right kind of file. */
export function checkShadcn(root) {
    const problems = [];
    const components = readManifest(root);
    const known = new Set();
    for (const [name, {kind}] of Object.entries(components)) {
        if (!KINDS.includes(kind)) {
            problems.push(`${name}: kind "${kind}" is not one of ${KINDS.join(", ")}`);
            continue;
        }
        const rel = `src/shadcn/${uiPath(kind, name)}`;
        known.add(rel);
        if (!existsSync(join(root, rel))) {
            problems.push(`${name}: ${rel} is missing`);
            continue;
        }
        const source = readFileSync(join(root, rel), "utf8");
        if (!source.includes(`// shadcn: ${name} | kind: ${kind}`)) problems.push(`${rel}: header tag "// shadcn: ${name} | kind: ${kind}" is missing or says another kind`);
        if (literalise(source) !== source) problems.push(`${rel}: a named shadcn colour utility remains (bg-primary ...): run it through scripts/shadcn/add.mjs or write bg-(--config-...)`);
        if (kind === "server") {
            if (/^\s*["']use client["']/m.test(source) || source.includes("@jsxImportSource react")) problems.push(`${rel}: a server component must compile with the HBX JSX runtime: no "use client" and no React pragma`);
            if (/from\s+"(?:radix-ui|@radix-ui\/[^"]+|clsx|tailwind-merge)"|@\/shadcn\/lib\/utils/.test(source)) problems.push(`${rel}: Radix, clsx, tailwind-merge and lib/utils are client-only: use lib/server (cx, withClass)`);
            if (/\buse(State|Effect|Ref|Context|Id|Memo|Callback|Reducer|LayoutEffect)\b|forwardRef|\bSlot\b|\basChild\b/.test(source)) problems.push(`${rel}: hooks, forwardRef and Slot/asChild need React at run time: make it a client island`);
            if (source.includes("TODO(shadcn-server)")) problems.push(`${rel}: unresolved TODO(shadcn-server): finish the conversion by hand`);
        } else {
            if (!source.includes("@jsxImportSource react") || !/^\s*"use client"/m.test(source)) problems.push(`${rel}: a client component needs the React pragma and "use client"`);
            if (source.includes("@/shadcn/lib/server")) problems.push(`${rel}: lib/server is for server components: use cn from lib/utils`);
        }
    }
    for (const kind of ["server", "client"]) {
        const dir = join(root, "src/shadcn/ui", kind);
        if (!existsSync(dir)) continue;
        for (const file of readdirSync(dir).filter((f) => /\.tsx?$/.test(f))) {
            const rel = `src/shadcn/ui/${kind}/${file}`;
            if (!known.has(rel)) problems.push(`${rel}: not in src/shadcn/manifest.json: install it with npm run ui:add so it is tagged`);
        }
    }
    return problems;
}

if (import.meta.url === `file:///${process.argv[1]?.replace(/\\/g, "/")}`) {
    const problems = checkShadcn(process.cwd());
    if (problems.length) {
        console.error(problems.map((p) => `- ${p}`).join("\n"));
        process.exit(1);
    }
    console.log(`src/shadcn ok (${Object.keys(readManifest(process.cwd())).length} components)`);
}
