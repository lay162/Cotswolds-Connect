import { writeFileSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { CNL_PARISHES } from "../lib/data/cnl-parishes";
import { defaultAdminFromCnlGroup } from "../lib/data/cnl-parish-county-hints";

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
    /Cirencester|Stroud|Burford|Bradford/i.test(p.name) ||
    p.slug.includes("cirencester")
      ? "town"
      : p.kind === "meeting"
        ? "hamlet"
        : admin.settlementType;
  const notes = `CNL parish register group ${p.group}; not GIS-verified`;
  return `  L("${p.slug}", "${esc(p.name)}", "${admin.countySlug}", "national_landscape", "${type}", "${admin.districtSlug}", undefined, undefined, undefined, "${esc(notes)}"),`;
});

const out = `// AUTO-GENERATED — npm run geography:generate-parishes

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
  boundaryConfidence?: SettlementSeed["boundaryConfidence"],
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
  boundaryConfidence,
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
  `Wrote ${missing.length} parish settlements (${CNL_PARISHES.length} CNL parishes, ${existing.size} curated L() slugs)`,
);