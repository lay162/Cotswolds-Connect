# Supabase setup (step by step)

Complete **one step**, then tell me in chat before moving on.

---

## Step 1 — Create the project (EU London)

1. Sign in at [https://supabase.com/dashboard](https://supabase.com/dashboard).
2. Click **New project**.
3. Choose your **organisation** (or create one).
4. **Name:** e.g. `cotswolds-connect`.
5. **Database password:** generate a strong password and **save it in your password manager** (you need it for direct DB access; the app uses API keys, not this password).
6. **Region:** select **West EU (London)** or the closest **EU** option shown.
7. Click **Create new project** and wait until the dashboard shows the project as **healthy** (usually 1–2 minutes).

When that is done, reply **“Step 1 done”** and we will do **Step 2** (copying the API URL and anon key into a safe place — never post the service role key in chat).

## Later steps (after Step 2)

Run SQL migrations in order in the Supabase SQL editor:

1. `supabase/migrations/20251227200000_initial_marketplace_schema.sql`
2. `supabase/migrations/20251228000000_full_cotswolds_geography.sql`
3. `supabase/migrations/20251228180000_geography_cnl_register.sql` (full register + `geography_tier` + `national_landscape_status`)

Details: `docs/GEOGRAPHY.md`, `docs/DATABASE.md`.