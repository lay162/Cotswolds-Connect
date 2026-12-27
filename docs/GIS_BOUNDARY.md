# National Landscape boundary GIS

## Authoritative sources

The designated **Cotswolds National Landscape** boundary is published by **Natural England** under the Open Government Licence v3.0:

| Source | URL |
|--------|-----|
| **data.gov.uk dataset** | [Areas of Outstanding Natural Beauty (England)](https://www.data.gov.uk/dataset/8e3ae3b9-a827-47f1-b025-f08527a4e84e/areas-of-outstanding-natural-beauty-england) |
| **GeoJSON / Shapefile / GeoPackage** | Linked from the dataset page (e.g. `Areas_of_Outstanding_Natural_Beauty_England.geojson.zip`, updated Oct 2025) |
| **Natural England ArcGIS Open Data** | [Areas of Outstanding Natural Beauty (England)](https://naturalengland-defra.opendata.arcgis.com/datasets/areas-of-outstanding-natural-beauty-england/explore) — filter **NAME = Cotswolds** |
| **CNL visitor maps** | [Cotswolds maps and guides](https://www.cotswolds-nl.org.uk/exploring/cotswolds-maps-and-guides/) (PDF; illustrative, not for legal point queries) |

**Parish lists** on the CNL website are **not** a substitute for the boundary polygon. They support `boundary_confidence = likely`, never `confirmed`.

## Three-field model

| Field | Purpose |
|-------|---------|
| `geography_tier` | **Commercial coverage** — `national_landscape` / `wider_cotswolds` / `gateway` |
| `national_landscape_status` | **Boundary position** — `within` / `outside` / `adjacent` / `uncertain` |
| `boundary_confidence` | **Evidence** — `confirmed` (GIS only) / `likely` (CNL parish register) / `unverified` |

## Verification pipeline (local)

1. Download Natural England GeoJSON and save as  
   `data/geography/cotswolds-nl-boundary.geojson` (extract Cotswolds feature only).
2. Add settlement centroids to `data/geography/settlement-coordinates.json`  
   (`{ "slug": { "latitude", "longitude", "source": "..." } }`) — ideally OS AddressBase / manual survey; **not** tourism copy.
3. Run `npm run geography:gis-verify` → writes `data/geography/gis-verification.json`.
4. Regenerate SQL: `npm run db:seed-sql`.

Until steps 1–3 are done, **no** settlement should use `boundary_confidence = confirmed`.

## Cloud agent note

This environment may be unable to download Defra/ArcGIS assets directly. Run the pipeline on your machine or in CI with the official files; commit only `gis-verification.json` results if desired, not the full national dataset.