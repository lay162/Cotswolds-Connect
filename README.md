# Cotswolds Connect

**Local Life. Local Business.** — A local community and business platform for the Cotswolds.

## Run locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Local database mode

When Supabase environment variables are not set, the app persists data in `data/local/store.json` (gitignored). The file is created automatically from seed data on first run.

Sample listings are marked **Sample** in the UI. Seed users use `@demo.cotswoldsconnect.local` addresses for **local development sign-in only** (no password — cookie session).

| Email | Role |
|-------|------|
| `admin@demo.cotswoldsconnect.local` | Super admin |
| `moderator@demo.cotswoldsconnect.local` | Moderator |
| `resident@demo.cotswoldsconnect.local` | Resident |
| `business@demo.cotswoldsconnect.local` | Business owner (Cotswold Plumbing) |

Sign out from **Account** to switch users. `/admin` and `/dashboard` require sign-in.

### Scripts

| Command | Purpose |
|---------|---------|
| `npm run dev` | Next.js dev server (port 3000) |
| `npm run build` | Production build |
| `npm run test:local` | Local store + lead matching smoke tests |
| `npm run test:schemas` | Validate JSON schemas |

### Canonical repository & roadmap

- **Only development repo:** [github.com/lay162/Cotswolds-Connect](https://github.com/lay162/Cotswolds-Connect) — see `docs/CANONICAL_REPO.md`.
- **Roadmap & phases:** `docs/DEVELOPMENT_ROADMAP.md`
- **Supabase:** schema prepared in `docs/PHASE1_DATABASE_SPEC.md` — **not connected yet** (no account required for local dev).

### CI

GitHub Actions runs build, lint, geography audit, and local workflow tests on every push to `main` and `cursor/**` branches.

### Supabase (later — not required now)

When you create a project, apply migrations in order listed in `docs/SUPABASE_SETUP.md`. Until then, `npm run dev` uses the local JSON store.

## Stack

Next.js · TypeScript · Tailwind · shadcn/ui · Supabase (optional) · Stripe (planned)

See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) for system design.