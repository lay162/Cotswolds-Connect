# Geography audit (final verification)

Generated: 2026-12-27 — `npm run geography:audit-report`

## Three separate fields

| Field | Values | Role |
|-------|--------|------|
| **`geography_tier`** | `national_landscape` · `wider_cotswolds` · `gateway` | Commercial / community **coverage** (not a legal boundary) |
| **`national_landscape_status`** | `within` · `outside` · `adjacent` · `uncertain` | Position vs **designated** NL boundary |
| **`boundary_confidence`** | `confirmed` · `likely` · `unverified` | Evidence quality — **`confirmed` only via Natural England GIS** |

**No** settlement is marked `confirmed` from tourism copy or parish assumptions alone.

## Settlement counts

| Metric | Count |
|--------|------:|
| **Total settlements in register** | 370 |
| Original SQL seed town slugs | 60 |
| Original slugs missing | 0 |
| CNL parish / meeting register entries | 289 |
| Register slugs matching CNL parish slug | 289 |
| **GIS confirmed** (in `gis-verification.json`) | 0 |

### `geography_tier`

| Tier | Count |
|------|------:|
| national_landscape | 348 |
| wider_cotswolds | 13 |
| gateway | 9 |

### `national_landscape_status` (derived + overrides)

| Status | Count |
|--------|------:|
| within | 289 |
| outside | 0 |
| adjacent | 9 |
| uncertain | 72 |

### `boundary_confidence`

| Confidence | Count |
|------------|------:|
| confirmed | 0 |
| likely | 289 |
| unverified | 81 |

**Added since original seed:** 310 slugs.

## GIS boundary investigation

Authoritative polygon data is available from **Natural England** via [data.gov.uk AONB England](https://www.data.gov.uk/dataset/8e3ae3b9-a827-47f1-b025-f08527a4e84e/areas-of-outstanding-natural-beauty-england) (GeoJSON / Shapefile / GeoPackage, OGL v3.0). Filter feature **NAME = Cotswolds**.

This repository includes `npm run geography:gis-verify` to set `confirmed` only when:

1. `data/geography/cotswolds-nl-boundary.geojson` is present, and  
2. Settlement coordinates exist in `data/geography/settlement-coordinates.json` or seed lat/lon.

See `docs/GIS_BOUNDARY.md`. The cloud build environment could not download Defra/ArcGIS assets during audit — **0** settlements are GIS-confirmed in-repo until you run the pipeline locally.

## Sources used (and limits)

| Source | Used for | Does **not** justify `confirmed` |
|--------|----------|-------------------------------------|
| [CNL Parish Council Groups](https://www.cotswolds-nl.org.uk/about-cotswolds-nl/governance-documents-and-reports/parish-council-groups/) | Parish slug coverage; `likely` + `within` heuristic | Yes |
| [CNL AONB guide PDF](https://www.cotswolds-nl.org.uk/wp/wp-content/uploads/2024/11/Your-guide-to-the-Cotswolds-Area-of-Outstanding-Natural-Beauty.pdf) | Curated settlement names | Yes |
| Natural England AONB GIS | `confirmed` boundary status | — |
| Local authority district names | `district_id` seeding | Yes (edge cases flagged in `admin_notes`) |

## Remaining gaps

- **Coordinates** for GIS confirmation (most slugs lack lat/lon until you add them).
- Sub-parish hamlets and marketing locality names.
- Multi-county parish groups (especially group 1) — verify district in admin.
- Property-level in/out queries require CNL / planning maps, not this register.

## Platform rules

- No geographic registration locks; all `towns` remain selectable.
- UK expansion: same `regions` → `towns` schema; admin adds rows.

## SQL

Apply `20251228200000_geography_three_fields.sql` after earlier migrations when you reach Supabase.
