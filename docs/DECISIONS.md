# Decisions log (confirmed)

| # | Topic | Decision |
|---|--------|----------|
| 1 | **Geography** | **Full Cotswolds from day one** — seeded settlements in `lib/data/cotswolds-settlements.ts` with `national_landscape` / `wider_cotswolds` / `gateway` tiers (indicative, not GIS); no signup restrictions. `launch_areas` are marketing/reporting only (`restricts_access` must stay `false`). Admins can add/edit `towns` without developers. UK-wide `regions` model for future counties. See `docs/GEOGRAPHY.md`. |
| 2 | **Supabase** | **EU (London)** when available. Setup guide: `docs/SUPABASE_SETUP.md`. |
| 3 | **Pricing** | Admin-configurable `membership_plans` — no hard-coded prices in app code. |
| 4 | **Founding programme** | **50 businesses total** (entire programme). **90-day** recruitment window. **12-month** price protection after accepted terms. No automatic charges. |
| 5 | **Newsletter** | Store consent text/version and timestamp now; ESP integration later. |
| 6 | **Payments** | No live Stripe until Stage 4 tested and you approve. |
| 7 | **Vision** | Scalable multi-region marketplace (subscriptions, ads, leads, community, news, events, regional admins, analytics, future mobile). |

To add more villages after launch: admin location manager (Stage 4) or append to `lib/data/cotswolds-settlements.ts` and run `npm run db:seed-sql` until admin UI ships.