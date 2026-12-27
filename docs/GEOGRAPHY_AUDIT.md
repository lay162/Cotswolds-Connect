# Geography audit (final review)

Generated: 2026-12-27 — `npm run geography:audit-report`

## Settlement counts

| Metric | Count |
|--------|------:|
| **Total settlements in register** | 367 |
| Original SQL seed town slugs (Dec 2025) | 60 |
| Original slugs missing after expansion | 0 |
| **CNL parish / meeting entries (official list)** | 289 |
| Register slugs that match a CNL parish slug | 289 |
| Geography tier: `national_landscape` | 346 |
| Geography tier: `wider_cotswolds` | 12 |
| Geography tier: `gateway` | 9 |
| NL status: `within_cnl_parish` | 289 |
| NL status: `outside_cnl` | 9 |
| NL status: `wider_region` | 12 |
| NL status: `likely_within` | 22 |
| NL status: `uncertain` | 35 |

**Additional vs original seed:** 307 new slugs (curated hamlets + 0 CNL parishes added via generated register).

## Verification (honest)

| Category | Count | Meaning |
|----------|------:|---------|
| **Parish-register verified** | 289 | Slug/name aligned with [CNL Parish Council Groups](https://www.cotswolds-nl.org.uk/about-cotswolds-nl/governance-documents-and-reports/parish-council-groups/) — **not** parcel-level GIS |
| **Likely within NL** | 22 | Named hamlet/locality; parish parent not asserted |
| **Wider commercial** | 12 | Outside parish list; still selectable |
| **Gateway / outside** | 9 | Major hubs |
| **Uncertain** | 35 | Do not use for in/out marketing without CNL mapping |

**None** of the original 60 seed slugs were removed.

## Sources used

1. [Cotswolds National Landscape — Parish Council Groups](https://www.cotswolds-nl.org.uk/about-cotswolds-nl/governance-documents-and-reports/parish-council-groups/) (283 civil parishes/meetings; dataset holds 289 entries — reconcile if CNL updates the page).
2. [CNL “Your guide to the AONB”](https://www.cotswolds-nl.org.uk/wp/wp-content/uploads/2024/11/Your-guide-to-the-Cotswolds-Area-of-Outstanding-Natural-Beauty.pdf) — settlement context.
3. UK local authority names (district/county slugs) — **best effort**; auto-generated parish rows flag `admin_notes` to verify.
4. Curated tourism/business places (e.g. Lacock, Shipston-on-Stour, Carterton) where commercially relevant but not a CNL parish name.

## Remaining gaps

- Sub-parish hamlets and modern locality marketing names not in the parish list.
- County/district for some **CNL group 1** edge parishes (multi-county) — verify before reporting analytics by district.
- **GIS**: membership of a **specific property** inside/outside the designated landscape requires CNL / local authority mapping.
- North-east fringe (e.g. some Cherwell/Oxfordshire places) may need admin additions as you onboard businesses.

## Platform rules (confirmed in code/docs)

- No pilot restrictions; all `towns` are selectable in acquisition forms.
- `launch_areas.restricts_access` must remain `false`.
- New settlements: add `towns` rows (admin or `npm run db:seed-sql`) — no schema change.
- UK expansion: new `regions` + counties/districts/towns — same tables.

## SEO

- Location routes are **on demand** (no mass static pre-render).
- Hub pages: `noindex` for minor hamlets until promoted; gateways/towns/villages on CNL parish list indexable per `lib/seo/location-pages.ts`.
- Section pages (businesses/events/news/services): `noindex` until published content exists.

## SQL migration

Apply `20251228180000_geography_cnl_register.sql` after earlier geography migrations.
