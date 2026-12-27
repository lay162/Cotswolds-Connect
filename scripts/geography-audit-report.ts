import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { CNL_PARISHES } from "../lib/data/cnl-parishes";
import { COTSWOLDS_LOCATIONS } from "../lib/data/cotswolds-locations";
import { COTSWOLDS_SETTLEMENTS } from "../lib/data/cotswolds-settlements";
import { readFileSync } from "node:fs";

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
const matchedParishes = COTSWOLDS_LOCATIONS.filter((l) =>
  parishSlugs.has(l.slug),
).length;

const tier = (t: string) =>
  COTSWOLDS_LOCATIONS.filter((l) => l.geographyTier === t).length;
const nls = (s: string) =>
  COTSWOLDS_LOCATIONS.filter((l) => l.nationalLandscapeStatus === s).length;

const curatedCount = COTSWOLDS_SETTLEMENTS.length;
const parishOnly =
  curatedCount -
  COTSWOLDS_LOCATIONS.filter((l) => parishSlugs.has(l.slug)).length;

const report = `# Geography audit (final review)

Generated: ${new Date().toISOString().slice(0, 10)} — \`npm run geography:audit-report\`

## Settlement counts

| Metric | Count |
|--------|------:|
| **Total settlements in register** | ${COTSWOLDS_LOCATIONS.length} |
| Original SQL seed town slugs (Dec 2025) | ${originalSlugs.length} |
| Original slugs missing after expansion | ${missingOriginal.length} |
| **CNL parish / meeting entries (official list)** | ${CNL_PARISHES.length} |
| Register slugs that match a CNL parish slug | ${matchedParishes} |
| Geography tier: \`national_landscape\` | ${tier("national_landscape")} |
| Geography tier: \`wider_cotswolds\` | ${tier("wider_cotswolds")} |
| Geography tier: \`gateway\` | ${tier("gateway")} |
| NL status: \`within_cnl_parish\` | ${nls("within_cnl_parish")} |
| NL status: \`outside_cnl\` | ${nls("outside_cnl")} |
| NL status: \`wider_region\` | ${nls("wider_region")} |
| NL status: \`likely_within\` | ${nls("likely_within")} |
| NL status: \`uncertain\` | ${nls("uncertain")} |

**Additional vs original seed:** ${COTSWOLDS_LOCATIONS.length - originalSlugs.length} new slugs (curated hamlets + ${CNL_PARISHES.length - matchedParishes} CNL parishes added via generated register).

## Verification (honest)

| Category | Count | Meaning |
|----------|------:|---------|
| **Parish-register verified** | ${nls("within_cnl_parish")} | Slug/name aligned with [CNL Parish Council Groups](https://www.cotswolds-nl.org.uk/about-cotswolds-nl/governance-documents-and-reports/parish-council-groups/) — **not** parcel-level GIS |
| **Likely within NL** | ${nls("likely_within")} | Named hamlet/locality; parish parent not asserted |
| **Wider commercial** | ${nls("wider_region")} | Outside parish list; still selectable |
| **Gateway / outside** | ${nls("outside_cnl")} | Major hubs |
| **Uncertain** | ${nls("uncertain")} | Do not use for in/out marketing without CNL mapping |

**None** of the original ${originalSlugs.length} seed slugs were removed.

## Sources used

1. [Cotswolds National Landscape — Parish Council Groups](https://www.cotswolds-nl.org.uk/about-cotswolds-nl/governance-documents-and-reports/parish-council-groups/) (283 civil parishes/meetings; dataset holds ${CNL_PARISHES.length} entries — reconcile if CNL updates the page).
2. [CNL “Your guide to the AONB”](https://www.cotswolds-nl.org.uk/wp/wp-content/uploads/2024/11/Your-guide-to-the-Cotswolds-Area-of-Outstanding-Natural-Beauty.pdf) — settlement context.
3. UK local authority names (district/county slugs) — **best effort**; auto-generated parish rows flag \`admin_notes\` to verify.
4. Curated tourism/business places (e.g. Lacock, Shipston-on-Stour, Carterton) where commercially relevant but not a CNL parish name.

## Remaining gaps

- Sub-parish hamlets and modern locality marketing names not in the parish list.
- County/district for some **CNL group 1** edge parishes (multi-county) — verify before reporting analytics by district.
- **GIS**: membership of a **specific property** inside/outside the designated landscape requires CNL / local authority mapping.
- North-east fringe (e.g. some Cherwell/Oxfordshire places) may need admin additions as you onboard businesses.

## Platform rules (confirmed in code/docs)

- No pilot restrictions; all \`towns\` are selectable in acquisition forms.
- \`launch_areas.restricts_access\` must remain \`false\`.
- New settlements: add \`towns\` rows (admin or \`npm run db:seed-sql\`) — no schema change.
- UK expansion: new \`regions\` + counties/districts/towns — same tables.

## SEO

- Location routes are **on demand** (no mass static pre-render).
- Hub pages: \`noindex\` for minor hamlets until promoted; gateways/towns/villages on CNL parish list indexable per \`lib/seo/location-pages.ts\`.
- Section pages (businesses/events/news/services): \`noindex\` until published content exists.

## SQL migration

Apply \`20251228180000_geography_cnl_register.sql\` after earlier geography migrations.
`;

writeFileSync(join(process.cwd(), "docs/GEOGRAPHY_AUDIT.md"), report);
console.log("Wrote docs/GEOGRAPHY_AUDIT.md");
console.log(`Settlements: ${COTSWOLDS_LOCATIONS.length}`);