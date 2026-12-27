# Geography model

## Three layers (not restrictions)

| Tier | `geography_tier` | Meaning |
|------|------------------|---------|
| **National Landscape** | `national_landscape` | Commercial “core Cotswolds” coverage |
| **Wider Cotswolds** | `wider_cotswolds` | Wider tourism / business / community region |
| **Gateway** | `gateway` | Hub towns (Bath, Stratford, Gloucester, etc.) |

Tiers describe **coverage**, not legal boundary membership. For the designated boundary use `national_landscape_status` + `boundary_confidence` (see `docs/GIS_BOUNDARY.md`).

Tiers are for **SEO, filters and reporting only**. They do **not** limit registration, listings or access.

## Administrative data

Each settlement has:

- **County** (`counties`) — historic/commercial county or unitary area (e.g. Bath & NE Somerset).
- **District** (`districts`) — local authority district where applicable.
- **Settlement type** — city, town, village, hamlet, locality.
- Optional **local area** label (e.g. “The Slaughters”).

UK expansion: add a `regions` row, then counties, districts, and towns via **admin** (Stage 4) without schema changes.

## Maintainability

| Action | How |
|--------|-----|
| Add/edit settlements (until admin UI) | Edit `lib/data/cotswolds-settlements.ts` → `npm run db:seed-sql` → run new SQL in Supabase |
| Add counties/districts | Same file + `COTSWOLDS_COUNTIES` / `COTSWOLDS_DISTRICTS` |
| Audit slug uniqueness | `npm run audit:geography` |
| Production | Admin location manager writes to `towns` table |

## Original seed vs expanded register

The earlier seed (~60 named towns in `20251228000000_full_cotswolds_geography.sql`, documented as “64” in places) was **not** GIS-verified against the National Landscape boundary. Every slug from that migration is **retained** in the expanded register (stable UUIDs via `location-id.ts`).

After expansion, run `npm run audit:geography` for current counts by tier.

**Likely remaining gaps** (add via admin or seed batches as the business grows):

- Very small hamlets and single-farm localities across all six counties/unitaries
- Full parish-level coverage inside the National Landscape (~280+ parishes — we seed named settlements, not every parish)
- Edge cases on district boundaries (e.g. North Somerset, Cotswold–Stratford fringe)
- New housing or commercial developments marketed under a locality name

## Verification disclaimer

Settlement tiers and district assignments are **indicative** (compiled from public Cotswolds tourism lists, National Landscape documentation and local authority names). They are **not** a legal boundary survey.

Before marketing “inside/outside the National Landscape”, confirm sensitive cases with [Cotswolds National Landscape](https://www.cotswolds-nl.org.uk/) or official mapping.

## Migration order (Supabase)

1. `20251227200000_initial_marketplace_schema.sql`
2. `20251228000000_full_cotswolds_geography.sql` (if fresh from earlier commit)
3. `20251228200000_geography_three_fields.sql` (`geography_tier` + `national_landscape_status` + `boundary_confidence`)

See **audit summary**: `docs/GEOGRAPHY_AUDIT.md` and **GIS**: `docs/GIS_BOUNDARY.md`.