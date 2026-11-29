#!/usr/bin/env node
// Typechecks every TypeScript block of SKILL.md against a packed SDK, the way a project that follows the skill would:
//   npm pack                       (in the SDK checkout, after its build)
//   npm run check:types -- <path to the .tgz> [path to a SKILL.md]
// Each ```ts, ```tsx and ```typescript block goes to a file of its own in a temp directory, with the SDK installed from
// the .tgz, and `tsc --noEmit --strict` runs over them. Errors are reported as SKILL.md:<line>. Framework packages
// the SDK does not provide get the small declarations in scripts/type-stubs. Needs `npm install` here (typescript is
// a devDependency) and network access for @types/node and @types/react.
import { spawnSync } from "node:child_process";
import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const [tarball, skillPath = join(root, "SKILL.md")] = process.argv.slice(2);
if (!tarball) {
  console.error("usage: node scripts/check-types.mjs <packed SDK .tgz> [SKILL.md]");
  process.exit(2);
}

const tsc = join(root, "node_modules", "typescript", "bin", "tsc");
const label = "SKILL.md";
const langs = new Set(["ts", "tsx", "typescript"]);

// One entry per fenced block: the file it becomes and the line of SKILL.md its first line came from.
const lines = readFileSync(skillPath, "utf8").split("\n");
const blocks = [];
for (let i = 0; i < lines.length; i++) {
  const open = /^\s*```(\w+)\s*$/.exec(lines[i]);
  if (!open) continue;
  let end = i + 1;
  while (end < lines.length && !/^\s*```\s*$/.test(lines[end])) end++;
  const lang = open[1].toLowerCase();
  if (langs.has(lang)) {
    const body = lines.slice(i + 1, end).join("\n") + "\n";
    const first = i + 2;
    // A block that names itself `<something>.d.ts` is a declaration file: it is checked as one, not as a module.
    const ext = lang === "tsx" ? "tsx" : /^\s*\/\/ \S+\.d\.ts\s*\n/.test(body) ? "d.ts" : "ts";
    blocks.push({ first, file: `block-L${String(first).padStart(4, "0")}.${ext}`, body });
  }
  i = end;
}

const work = mkdtempSync(join(tmpdir(), "skill-types-"));
let status = 1;
try {
  const run = (cmd, args) => spawnSync(cmd, args, { cwd: work, encoding: "utf8" });

  writeFileSync(join(work, "package.json"), JSON.stringify({ name: "skill-types", private: true, type: "module" }));
  const install = run("npm", ["install", "--no-package-lock", "--no-audit", "--no-fund", resolve(tarball), "@types/node", "@types/react"]);
  if (install.status !== 0) {
    console.error(install.stdout + install.stderr);
    throw new Error("npm install of the packed SDK failed");
  }

  mkdirSync(join(work, "blocks"));
  for (const block of blocks) writeFileSync(join(work, "blocks", block.file), block.body);
  cpSync(join(root, "scripts", "type-stubs"), join(work, "stubs"), { recursive: true });
  writeFileSync(
    join(work, "tsconfig.json"),
    JSON.stringify({
      compilerOptions: {
        target: "ES2022",
        module: "ESNext",
        moduleResolution: "Bundler",
        moduleDetection: "force",
        lib: ["ES2022", "DOM", "DOM.Iterable"],
        strict: true,
        noEmit: true,
        skipLibCheck: true,
        esModuleInterop: true,
        jsx: "react-jsx",
        types: ["node", "react"],
      },
      include: ["blocks/**/*", "stubs/**/*.d.ts"],
    })
  );

  const result = run(process.execPath, [tsc, "--noEmit", "--strict", "-p", "tsconfig.json", "--pretty", "false"]);
  const first = new Map(blocks.map((block) => [block.file, block.first]));
  let errors = 0;
  for (const line of (result.stdout + result.stderr).split("\n")) {
    const at = /^(?:blocks\/)?(block-L\d+\.(?:d\.ts|tsx?))\((\d+),(\d+)\): (.*)$/.exec(line);
    if (at) {
      console.log(`${label}:${first.get(at[1]) + Number(at[2]) - 1}:${at[3]}: ${at[4]}`);
      errors++;
    } else if (/error TS\d+/.test(line)) {
      console.log(line);
      errors++;
    }
  }
  console.log(errors > 0 ? `${errors} errors in ${blocks.length} TypeScript blocks of ${label}` : `ok: 0 errors in ${blocks.length} TypeScript blocks of ${label}`);
  status = errors > 0 ? 1 : 0;
} finally {
  rmSync(work, { recursive: true, force: true });
}
process.exit(status);
