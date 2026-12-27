import { writeFileSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { CNL_PARISHES } from "../lib/data/cnl-parishes";
import { COTSWOLDS_LOCATIONS } from "../lib/data/cotswolds-locations";
import { loadGisVerification } from "../lib/data/gis-verification";

const ORIGINAL_SQL = readFileSync(
  join(process.cwd(), "supabase/migrations/20251228000000_full_cotswolds_geography.sql"),
  "utf8",
);
const townRe =
  /districts where slug = '[^']+'\), '([a-z0-9-]+)',/g;
const originalSlugs: string[] = [];
let m: RegExpExecArray | null;
while ((m = townRe.exec(ORIGINAL_SQL))) originalSlugs.push(m[1]);

const allSlugs = new Set(COTSWOLDS_LOCATIONS.map((l) => l.slug));
const missingOriginal = originalSlugs.filter((s) => !allSlugs.has(s));
const parishSlugs = new Set(CNL_PARISHES.map((p) => p.slug));
const gis = loadGisVerification();

const tier = (t: string) =>
  COTSWOLDS_LOCATIONS.filter((l) => l.geographyTier === t).length;
const nls = (s: string) =>
  COTSWOLDS_LOCATIONS.filter((l) => l.nationalLandscapeStatus === s).length;
const conf = (c: string) =>
  COTSWOLDS_LOCATIONS.filter((l) => l.boundaryConfidence === c).length;

const confirmedCount = Object.keys(gis).filter(
  (k) => gis[k]?.boundaryConfidence === "confirmed",
).length;

const curatedApprox = COTSWOLDS_LOCATIONS.filter(
  (l) => !parishSlugs.has(l.slug) || l.adminNotes?.includes("CNL parish") === false,
).length;

const report = `# Geography audit (final verification)

Generated: ${new Date().toISOString().slice(0, 10)} — \`npm run geography:audit-report\`

## Three separate fields

| Field | Values | Role |
|-------|--------|------|
| **\`geography_tier\`** | \`national_landscape\` · \`wider_cotswolds\` · \`gateway\` | Commercial / community **coverage** (not a legal boundary) |
| **\`national_landscape_status\`** | \`within\` · \`outside\` · \`adjacent\` · \`uncertain\` | Position vs **designated** NL boundary |
| **\`boundary_confidence\`** | \`confirmed\` · \`likely\` · \`unverified\` | Evidence quality — **\`confirmed\` only via Natural England GIS** |

**No** settlement is marked \`confirmed\` from tourism copy or parish assumptions alone.

## Settlement counts

| Metric | Count |
|--------|------:|
| **Total settlements in register** | ${COTSWOLDS_LOCATIONS.length} |
| Original SQL seed town slugs | ${originalSlugs.length} |
| Original slugs missing | ${missingOriginal.length} |
| CNL parish / meeting register entries | ${CNL_PARISHES.length} |
| Register slugs matching CNL parish slug | ${[...parishSlugs].filter((s) => allSlugs.has(s)).length} |
| **GIS confirmed** (in \`gis-verification.json\`) | ${confirmedCount} |

### \`geography_tier\`

| Tier | Count |
|------|------:|
| national_landscape | ${tier("national_landscape")} |
| wider_cotswolds | ${tier("wider_cotswolds")} |
| gateway | ${tier("gateway")} |

### \`national_landscape_status\` (derived + overrides)

| Status | Count |
|--------|------:|
| within | ${nls("within")} |
| outside | ${nls("outside")} |
| adjacent | ${nls("adjacent")} |
| uncertain | ${nls("uncertain")} |

### \`boundary_confidence\`

| Confidence | Count |
|------------|------:|
| confirmed | ${conf("confirmed")} |
| likely | ${conf("likely")} |
| unverified | ${conf("unverified")} |

**Added since original seed:** ${COTSWOLDS_LOCATIONS.length - originalSlugs.length} slugs.

## GIS boundary investigation

Authoritative polygon data is available from **Natural England** via [data.gov.uk AONB England](https://www.data.gov.uk/dataset/8e3ae3b9-a827-47f1-b025-f08527a4e84e/areas-of-outstanding-natural-beauty-england) (GeoJSON / Shapefile / GeoPackage, OGL v3.0). Filter feature **NAME = Cotswolds**.

This repository includes \`npm run geography:gis-verify\` to set \`confirmed\` only when:

1. \`data/geography/cotswolds-nl-boundary.geojson\` is present, and  
2. Settlement coordinates exist in \`data/geography/settlement-coordinates.json\` or seed lat/lon.

See \`docs/GIS_BOUNDARY.md\`. The cloud build environment could not download Defra/ArcGIS assets during audit — **${confirmedCount}** settlements are GIS-confirmed in-repo until you run the pipeline locally.

## Sources used (and limits)

| Source | Used for | Does **not** justify \`confirmed\` |
|--------|----------|-------------------------------------|
| [CNL Parish Council Groups](https://www.cotswolds-nl.org.uk/about-cotswolds-nl/governance-documents-and-reports/parish-council-groups/) | Parish slug coverage; \`likely\` + \`within\` heuristic | Yes |
| [CNL AONB guide PDF](https://www.cotswolds-nl.org.uk/wp/wp-content/uploads/2024/11/Your-guide-to-the-Cotswolds-Area-of-Outstanding-Natural-Beauty.pdf) | Curated settlement names | Yes |
| Natural England AONB GIS | \`confirmed\` boundary status | — |
| Local authority district names | \`district_id\` seeding | Yes (edge cases flagged in \`admin_notes\`) |

## Remaining gaps

- **Coordinates** for GIS confirmation (most slugs lack lat/lon until you add them).
- Sub-parish hamlets and marketing locality names.
- Multi-county parish groups (especially group 1) — verify district in admin.
- Property-level in/out queries require CNL / planning maps, not this register.

## Platform rules

- No geographic registration locks; all \`towns\` remain selectable.
- UK expansion: same \`regions\` → \`towns\` schema; admin adds rows.

## SQL

Apply \`20251228200000_geography_three_fields.sql\` after earlier migrations when you reach Supabase.
`;

writeFileSync(join(process.cwd(), "docs/GEOGRAPHY_AUDIT.md"), report);
console.log("Wrote docs/GEOGRAPHY_AUDIT.md");
console.log(`Settlements: ${COTSWOLDS_LOCATIONS.length}, GIS confirmed: ${confirmedCount}`);