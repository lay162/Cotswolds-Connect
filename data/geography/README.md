# Geography data files

| File | Purpose |
|------|---------|
| `cotswolds-nl-boundary.geojson` | Natural England Cotswolds NL polygon (download locally — see `docs/GIS_BOUNDARY.md`) |
| `settlement-coordinates.json` | Settlement centroids for GIS checks |
| `gis-verification.json` | Output of `npm run geography:gis-verify` (slug → confirmed boundary status) |

Large boundary downloads are **not** committed to git by default.