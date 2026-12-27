# Decisions log (confirmed)

| # | Topic | Decision |
|---|--------|----------|
| 1 | **Geography** | **Full Cotswolds from day one** — three fields: `geography_tier` (coverage), `national_landscape_status` (within/outside/adjacent/uncertain), `boundary_confidence` (`confirmed` only via Natural England GIS — see `docs/GIS_BOUNDARY.md`). No signup restrictions; `launch_areas` marketing-only. UK-wide `regions` model. See `docs/GEOGRAPHY_AUDIT.md`. |
| 2 | **Supabase** | **EU (London)** when available. Setup guide: `docs/SUPABASE_SETUP.md`. |
| 3 | **Pricing** | Admin-configurable `membership_plans` — no hard-coded prices in app code. |
| 4 | **Founding programme** | **50 businesses total** (entire programme). **90-day** recruitment window. **12-month** price protection after accepted terms. No automatic charges. |
| 5 | **Newsletter** | Store consent text/version and timestamp now; ESP integration later. |
| 6 | **Payments** | No live Stripe until Stage 4 tested and you approve. |
| 7 | **Vision** | Scalable multi-region marketplace (subscriptions, ads, leads, community, news, events, regional admins, analytics, future mobile). |

To add more villages after launch: admin location manager (Stage 4) or append to `lib/data/cotswolds-settlements.ts` and run `npm run db:seed-sql` until admin UI ships.