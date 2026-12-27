import { execSync } from "node:child_process";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

const countOut = execSync(
  `npx --yes tsx -e "import { COTSWOLDS_LOCATIONS } from './lib/data/cotswolds-locations'; console.log(JSON.stringify(COTSWOLDS_LOCATIONS.map(l=>({slug:l.slug,tier:l.geographyTier}))));"`,
  { cwd: root, encoding: "utf8" },
);
const rows = JSON.parse(countOut.trim());
const slugs = rows.map((r) => r.slug);
const tiers = rows.map((r) => r.tier);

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