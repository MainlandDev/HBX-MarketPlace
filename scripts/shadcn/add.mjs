// npm run ui:add -- <name> [--server | --island | --island-client-only]
// Runs `shadcn add` in a throwaway project, converts what it wrote for this theme, and installs it where its kind belongs.
//   --server              pure markup compiled by the HBX JSX runtime (src/shadcn/ui/server). Finished by hand if the script leaves a TODO.
//   --island              "use client", pre-rendered to HTML and hydrated (src/shadcn/ui/client)
//   --island-client-only  "use client", rendered in the browser only; for components that touch window or portals while rendering
import {execSync} from "node:child_process";
import {existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync} from "node:fs";
import {tmpdir} from "node:os";
import {dirname, join} from "node:path";
import {KINDS} from "./check.mjs";
import {literalise, rewriteImports, serverise, tag, uiPath} from "./transform.mjs";

const root = process.cwd();
const args = process.argv.slice(2);
const names = args.filter((a) => !a.startsWith("--"));
const flags = args.filter((a) => a.startsWith("--")).map((a) => a.slice(2));
const kinds = flags.filter((f) => KINDS.includes(f));
if (names.length !== 1 || kinds.length !== 1 || flags.length !== 1) {
    console.error("usage: npm run ui:add -- <name> --server | --island | --island-client-only");
    process.exit(2);
}
const [name] = names;
// The name goes into a shell command line.
if (!/^[a-z0-9-]+$/.test(name)) {
    console.error(`not a component name: ${name}`);
    process.exit(2);
}
const [kind] = kinds;

const manifestPath = join(root, "src/shadcn/manifest.json");
const manifest = JSON.parse(readFileSync(manifestPath, "utf8"));

// A throwaway project: the CLI wants a components.json, a tsconfig and a stylesheet, and must not touch this one.
const work = mkdtempSync(join(tmpdir(), "shadcn-add-"));
try {
    mkdirSync(join(work, "src"), {recursive: true});
    writeFileSync(join(work, "package.json"), JSON.stringify({name: "shadcn-add", private: true, type: "module", dependencies: {tailwindcss: "^4.0.0", react: "^19.0.0"}}));
    writeFileSync(join(work, "tsconfig.json"), JSON.stringify({compilerOptions: {jsx: "react-jsx", paths: {"@/*": ["./src/*"]}}}));
    writeFileSync(join(work, "src/app.css"), '@import "tailwindcss";\n');
    const config = JSON.parse(readFileSync(join(root, "components.json"), "utf8"));
    Object.assign(config, {tailwind: {...config.tailwind, css: "src/app.css", cssVariables: true}, aliases: {components: "@/components", utils: "@/lib/utils", ui: "@/components/ui", lib: "@/lib", hooks: "@/hooks"}});
    writeFileSync(join(work, "components.json"), JSON.stringify(config, null, 2));

    execSync(`npx --yes shadcn@latest add ${name} --cwd "${work}" --yes --overwrite`, {stdio: "inherit"});

    const uiDir = join(work, "src/components/ui");
    const written = existsSync(uiDir) ? readdirSync(uiDir).filter((f) => f.endsWith(".tsx")) : [];
    if (!written.includes(`${name}.tsx`)) throw new Error(`the CLI did not write ${name}.tsx (wrote: ${written.join(", ") || "nothing"})`);

    // The CLI also writes the components this one imports. Each needs a kind of its own, so they are installed one at a time.
    const needed = written.map((f) => f.replace(/\.tsx$/, "")).filter((n) => n !== name && !manifest.components[n]);
    if (needed.length) {
        console.error(`\n${name} needs ${needed.join(", ")}, which ${needed.length === 1 ? "is" : "are"} not installed. Install ${needed.length === 1 ? "it" : "each"} first, choosing its kind:\n${needed.map((n) => `  npm run ui:add -- ${n} --server|--island|--island-client-only`).join("\n")}`);
        process.exit(1);
    }

    let source = readFileSync(join(uiDir, `${name}.tsx`), "utf8");
    const rewritten = rewriteImports(source, {kind, manifest: manifest.components});
    if (rewritten.missing.length) {
        const plural = rewritten.missing.length > 1;
        console.error(`\n${name} imports ${rewritten.missing.join(", ")}, which ${plural ? "are" : "is"} not installed. Install ${plural ? "each" : "it"} first, choosing its kind:`);
        console.error(rewritten.missing.map((n) => `  npm run ui:add -- ${n} --server|--island|--island-client-only`).join("\n"));
        process.exit(1);
    }
    source = rewritten.source;
    let problems = [];
    if (kind === "server") ({source, problems} = serverise(source));
    source = tag(literalise(source), kind, name);

    const target = join(root, "src/shadcn", uiPath(kind, name));
    mkdirSync(dirname(target), {recursive: true});
    writeFileSync(target, source);
    manifest.components[name] = {kind};
    manifest.components = Object.fromEntries(Object.entries(manifest.components).sort(([a], [b]) => a.localeCompare(b)));
    writeFileSync(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`);

    // Utilities now read --config-* variables: the bridge only emits the ones a source file reads.
    execSync("npm run generate-bridge", {stdio: "pipe"});

    console.log(`\nInstalled src/shadcn/${uiPath(kind, name)} as ${kind}.`);
    if (problems.length) {
        console.error(`Finish by hand (npm run ui:check fails until then):\n${problems.map((p) => `  - ${p}`).join("\n")}`);
        process.exitCode = 1;
    }
    console.log("Next: review the file, run npm run ui:check, and use it in a template (client components through island()).");
} finally {
    rmSync(work, {recursive: true, force: true});
}
