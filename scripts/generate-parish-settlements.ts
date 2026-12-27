import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { CNL_PARISHES } from "../lib/data/cnl-parishes";
import { defaultAdminFromCnlGroup } from "../lib/data/cnl-parish-county-hints";
import { readFileSync } from "node:fs";

const root = join(process.cwd());
const manual = readFileSync(
  join(root, "lib/data/cotswolds-settlements.ts"),
  "utf8",
);
const slugRe = /L\(\s*"([^"]+)"/g;
const existing = new Set<string>();
let m: RegExpExecArray | null;
while ((m = slugRe.exec(manual))) existing.add(m[1]);

const missing = CNL_PARISHES.filter((p) => !existing.has(p.slug));

const esc = (s: string) => s.replace(/\\/g, "\\\\").replace(/"/g, '\\"');

const lines = missing.map((p) => {
  const admin = defaultAdminFromCnlGroup(p.group);
  const type =
    p.name.includes("Town") || /Cirencester|Stroud|Burford/.test(p.name)
      ? "town"
      : p.kind === "meeting"
        ? "hamlet"
        : admin.settlementType;
  const name = p.name;
  const notes = `CNL parish register group ${p.group}; verify county/district if needed`;
  return `  L("${p.slug}", "${esc(name)}", "${admin.countySlug}", "national_landscape", "${type}", "${admin.districtSlug}", undefined, "within_cnl_parish", "${esc(notes)}"),`;
});

const out = `// AUTO-GENERATED — npm run geography:generate-parishes
// CNL parishes missing from the curated settlement list. Do not edit by hand.

import type { SettlementSeed } from "./geography-types";

const L = (
  slug: string,
  name: string,
  countySlug: string,
  geographyTier: SettlementSeed["geographyTier"],
  settlementType: SettlementSeed["settlementType"],
  districtSlug?: string,
  localArea?: string,
  nationalLandscapeStatus?: SettlementSeed["nationalLandscapeStatus"],
  adminNotes?: string,
): SettlementSeed => ({
  slug,
  name,
  countySlug,
  districtSlug,
  settlementType,
  geographyTier,
  localArea,
  nationalLandscapeStatus,
  adminNotes,
});

export const COTSWOLDS_PARISH_SETTLEMENTS: SettlementSeed[] = [
${lines.join("\n")}
];
`;

writeFileSync(
  join(root, "lib/data/cotswolds-settlements-parishes.ts"),
  out,
  "utf8",
);
console.log(
  `Wrote ${missing.length} parish settlements (${CNL_PARISHES.length} CNL parishes total, ${existing.size} curated slugs)`,
);