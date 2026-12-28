# Supabase setup (when you are ready)

**You do not need a Supabase account for local development.** The app runs fully on the JSON store with `npm run dev`.

When you choose to create a project:

---

## Step 1 — Create the project (EU London)

1. Sign in at [https://supabase.com/dashboard](https://supabase.com/dashboard).
2. **New project** → organisation, name `cotswolds-connect`, strong DB password (password manager), **West EU (London)**.
3. Wait until healthy.

## Step 2 — API keys (never commit)

Add to your local `.env.local` (not committed):

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`

**Service role key:** server-only scripts; never in the browser or chat.

## Step 3 — Migrations (order)

Run in SQL editor or `supabase db push`:

1. `20251227200000_initial_marketplace_schema.sql`
2. `20251228000000_full_cotswolds_geography.sql`
3. `20251228120000_cotswolds_settlements_expand.sql`
4. `20251228180000_geography_cnl_register.sql`
5. `20251228200000_geography_three_fields.sql` (370 settlements)
6. `20260128120000_phase1_platform_extension.sql` — **review first**; community, leads, messaging, reviews, etc.

## Step 4 — Staging only

Apply to a **staging** project first. Do not point the public Grok Build app at production DB until Phase 5 sign-off in `docs/DEVELOPMENT_ROADMAP.md`.

## References

- `docs/PHASE1_DATABASE_SPEC.md` — tables, RLS, roles
- `docs/LOCAL_JSON_MIGRATION.md` — importing local dev data
- `docs/DATABASE.md` — core ER (geography + businesses)