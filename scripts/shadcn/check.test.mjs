import {mkdirSync, mkdtempSync, rmSync, writeFileSync} from "node:fs";
import {tmpdir} from "node:os";
import {dirname, join} from "node:path";
import {fileURLToPath} from "node:url";
import {afterEach, describe, expect, it} from "vitest";
import {checkShadcn} from "./check.mjs";
import {tag} from "./transform.mjs";

const dirs = [];
afterEach(() => dirs.splice(0).forEach((d) => rmSync(d, {recursive: true, force: true})));

function project(components, files) {
    const dir = mkdtempSync(join(tmpdir(), "shadcn-check-"));
    dirs.push(dir);
    mkdirSync(join(dir, "src/shadcn"), {recursive: true});
    writeFileSync(join(dir, "src/shadcn/manifest.json"), JSON.stringify({components}));
    for (const [path, text] of Object.entries(files)) {
        mkdirSync(dirname(join(dir, path)), {recursive: true});
        writeFileSync(join(dir, path), text);
    }
    return dir;
}

describe("checkShadcn", () => {
    it("passes the real project", () => {
        expect(checkShadcn(fileURLToPath(new URL("../../", import.meta.url)))).toEqual([]);
    });

    it("accepts a tagged server component and a tagged island", () => {
        const dir = project(
            {card: {kind: "server"}, dialog: {kind: "island"}},
            {
                "src/shadcn/ui/server/card.tsx": tag('import {withClass} from "@/shadcn/lib/server"\nexport const Card = () => <div className={withClass("x", 1)} />', "server", "card"),
                "src/shadcn/ui/client/dialog.tsx": tag('import {cn} from "@/shadcn/lib/utils"\nexport const Dialog = () => <div className={cn("x")} />', "island", "dialog"),
            },
        );
        expect(checkShadcn(dir)).toEqual([]);
    });

    it("rejects a server component that needs the browser, with the reason", () => {
        const bad = tag('import {Slot} from "radix-ui"\nimport {cn} from "@/shadcn/lib/utils"\nexport const B = () => { const [a] = useState(0); return <Slot asChild /> }', "server", "button");
        const problems = checkShadcn(project({button: {kind: "server"}}, {"src/shadcn/ui/server/button.tsx": bad}));
        expect(problems.join("\n")).toMatch(/Radix, clsx, tailwind-merge/);
        expect(problems.join("\n")).toMatch(/hooks, forwardRef and Slot/);
    });

    it("rejects an unresolved server TODO and a leftover named colour", () => {
        const src = tag('// TODO(shadcn-server): x\nexport const C = () => <div className="bg-primary" />', "server", "card");
        const text = checkShadcn(project({card: {kind: "server"}}, {"src/shadcn/ui/server/card.tsx": src})).join("\n");
        expect(text).toMatch(/TODO\(shadcn-server\)/);
        expect(text).toMatch(/named shadcn colour utility/);
    });

    it("rejects a client component without the pragma and directive", () => {
        const text = checkShadcn(project({tabs: {kind: "island"}}, {"src/shadcn/ui/client/tabs.tsx": "// shadcn: tabs | kind: island\nexport {}"})).join("\n");
        expect(text).toMatch(/React pragma and "use client"/);
    });

    it("rejects a file that is not in the manifest, a wrong tag and a missing file", () => {
        const dir = project({a: {kind: "server"}, b: {kind: "island"}}, {"src/shadcn/ui/server/a.tsx": tag("export {}", "island", "a"), "src/shadcn/ui/client/stray.tsx": "export {}"});
        const text = checkShadcn(dir).join("\n");
        expect(text).toMatch(/a: header tag|header tag "\/\/ shadcn: a \| kind: server"/);
        expect(text).toMatch(/b: src\/shadcn\/ui\/client\/b.tsx is missing/);
        expect(text).toMatch(/stray.tsx: not in src\/shadcn\/manifest.json/);
    });

    it("rejects an unknown kind", () => {
        expect(checkShadcn(project({x: {kind: "universal"}}, {})).join("\n")).toMatch(/not one of server, island, island-client-only/);
    });
});
