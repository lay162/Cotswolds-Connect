import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const ts = readFileSync(
  join(root, "lib/data/cotswolds-settlements.ts"),
  "utf8",
);

/** Match L("slug", "Name", county, tier, type, ...) */
const callRe =
  /L\(\s*"([^"]+)"\s*,\s*"[^"]+"\s*,\s*"[^"]+"\s*,\s*"([^"]+)"\s*,/g;

const slugs = [];
const tiers = [];
let m;
while ((m = callRe.exec(ts)) !== null) {
  slugs.push(m[1]);
  tiers.push(m[2]);
}

const unique = new Set(slugs);
console.log("Settlements:", slugs.length, "Unique slugs:", unique.size);
if (unique.size !== slugs.length) {
  const dupes = slugs.filter((s, i) => slugs.indexOf(s) !== i);
  console.error("Duplicate slugs:", [...new Set(dupes)]);
  process.exit(1);
}
for (const t of ["national_landscape", "wider_cotswolds", "gateway"]) {
  console.log(t, tiers.filter((x) => x === t).length);
}