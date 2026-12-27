/**
 * Integration checks for local store workflows (no HTTP server required).
 */
import { readFileSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const storePath = join(root, "data/local/store.json");

function fail(msg) {
  console.error("FAIL:", msg);
  process.exit(1);
}

if (!existsSync(storePath)) {
  console.log("NOTE: No store yet — will be created on first dev server request.");
  process.exit(0);
}

const store = JSON.parse(readFileSync(storePath, "utf8"));
if (!store.townOverrides) store.townOverrides = {};

const checks = [
  ["businesses", store.businesses?.length > 0],
  ["users", store.users?.length >= 4],
  ["pending application", store.businessApplications?.some((a) => a.status === "pending")],
];

for (const [name, ok] of checks) {
  if (!ok) fail(`Missing expected ${name}`);
  console.log("OK:", name);
}

console.log("\nDelivery integration checks passed.");