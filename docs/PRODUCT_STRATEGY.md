# Product strategy — community marketplace

Cotswolds Connect is a **commercially viable local community marketplace**, not a static directory.

## Geography

- **Full Cotswolds coverage from launch** — residents and businesses may register from any seeded town or village; no staged unlock by area.
- Relational model: `regions` → `counties` → `districts` → `towns` (settlements with `settlement_type`, optional `local_area`).
- **UK expansion:** new commercial regions = new `regions` row + admin-managed locations (same schema).
- **`launch_areas`:** optional marketing/reporting cohorts only — **never** restrict registration, listings, or access (`restricts_access = false`).

## Acquisition funnels

### Businesses (`/for-businesses/recruit`)

Interest, callback, founding application, plan comparison from database, multi-location coverage at registration (Stage 2+).

### Residents (`/join`)

Any Cotswolds location; interests; newsletter consent with version + timestamp.

## Founding business programme

- Cap: **50 total** across the programme.
- **90-day** recruitment window (`recruitment_starts_at` / `recruitment_ends_at`).
- **12-month** preferential pricing after explicit acceptance of terms (`price_protection_months`).
- Admin invite/approve; **no automatic payments**.

## Local SEO

`/cotswolds/{slug}` + `/businesses|events|news|services` — generated for every seeded location (64+). Admins can add settlements without code deploy once admin UI is live.

## Business value

Entitlements on `membership_plans.features`; real metrics only when tracking exists (Stage 4+).

## Administration

Plans, pricing, locations, categories, founding, ads, featured placements — admin panel (Stage 4 UI), schema ready now.

## Commercial validation

Nullable prices until you set them; Stripe only Stage 4 after testing.