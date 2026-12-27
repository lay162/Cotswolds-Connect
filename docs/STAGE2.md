# Stage 2 — progress

## Completed in this phase

### Strategy & schema
- [x] `docs/PRODUCT_STRATEGY.md` — marketplace positioning, acquisition, founding, SEO, launch
- [x] `docs/DATABASE.md` + `supabase/migrations/20251227200000_initial_marketplace_schema.sql`
- [x] `docs/DECISIONS.md` — defaults awaiting your approval

### Acquisition surfaces
- [x] `/for-businesses/recruit` — benefits, plan comparison (DB-driven), interest, callback, founding apply
- [x] `/join` — resident town, interests, newsletter consent versioning
- [x] No automatic charges; preview mode without Supabase env

### Local SEO
- [x] `/cotswolds/[townSlug]` hub + `/businesses|events|news|services`
- [x] `generateMetadata` + static params from town catalog
- [x] Empty states (no fake listings)

### Platform code
- [x] Supabase server client + catalog fallback
- [x] Zod validations + server actions
- [x] `npm run test:schemas`

## Geography update (confirmed)

- [x] Full Cotswolds — no registration restrictions
- [x] Expanded settlements (`cotswolds-settlements.ts`) + `geography_tier` + SQL migration (`db:seed-sql`)
- [x] Counties / districts / settlement types for UK scale

## Next steps (remaining Stage 2)

- [ ] Supabase Step 1 — see `docs/SUPABASE_SETUP.md`
- [ ] Run migrations 1 + 2 in Supabase SQL editor
- [ ] Supabase Auth (magic link / email) + `profiles` sync trigger
- [ ] Business registration → `businesses` draft + `business_owners`
- [ ] Directory search UI reading approved businesses
- [ ] Admin seed script for plan prices when you approve amounts

## How to apply the database

1. Create Supabase project (EU recommended — see `DECISIONS.md`).
2. Run SQL from `supabase/migrations/20251227200000_initial_marketplace_schema.sql`.
3. Set `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` in hosting secrets / local `.env`.