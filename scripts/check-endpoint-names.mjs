#!/usr/bin/env node
// Checks that SKILL.md names neither the legacy ingest path nor dashboard settings that do not exist.
// The SDK's own default endpoint is https://www.codmir.com/api/v1/overseer, so a snippet leaves `dsn` out;
// the client key is under Settings > Integrations > Codmir SDK, and its Status section shows the connection.
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const stale = [
  { pattern: /(?<![\w.])codmir\.com\/api\/overseer/, why: "the legacy apex path: the SDK's default is www.codmir.com/api/v1/overseer, so leave `dsn` out" },
  { pattern: /SDK Setup/, why: "no such setting: the client key is under Settings > Integrations > Codmir SDK" },
  { pattern: /SDK Status/, why: "no such setting: see the Status section under Settings > Integrations > Codmir SDK" },
];

const file = "SKILL.md";
let misses = 0;
readFileSync(join(root, file), "utf8").split("\n").forEach((line, i) => {
  for (const { pattern, why } of stale) {
    if (!pattern.test(line)) continue;
    console.log(`${file}:${i + 1}: ${pattern.exec(line)[0]}: ${why}`);
    misses++;
  }
});

if (misses > 0) {
  console.log(`${misses} stale names in ${file}`);
  process.exit(1);
}
console.log(`ok: ${file} names no legacy endpoint and no missing setting`);
