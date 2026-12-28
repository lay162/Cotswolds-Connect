/**
 * Creates data/local/store.json from the TypeScript seed for CI (no dev server required).
 */
import { existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const outPath = join(root, "data/local/store.json");

const snippet = `
import { writeFileSync, mkdirSync } from "node:fs";
import { createInitialLocalStore } from "./lib/platform/local/seed.ts";
mkdirSync("data/local", { recursive: true });
writeFileSync("data/local/store.json", JSON.stringify(createInitialLocalStore(), null, 2));
`;

const result = spawnSync("npx", ["tsx", "-e", snippet], {
  cwd: root,
  encoding: "utf8",
});

if (result.status !== 0) {
  console.error(result.stderr || result.stdout);
  process.exit(result.status ?? 1);
}

if (!existsSync(outPath)) {
  console.error("FAIL: store.json was not created");
  process.exit(1);
}
console.log("OK: local store prepared at", outPath);