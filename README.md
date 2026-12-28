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

Sample listings are marked **Sample** in the UI.

**Residents** can register at `/join` (creates a real local JSON user with a hashed password). **Sign in** at `/login` with email and password.

Demo seed accounts (local development only) share the password `CotswoldsDemo123!`:

| Email | Role |
|-------|------|
| `admin@demo.cotswoldsconnect.local` | Super admin |
| `regional@demo.cotswoldsconnect.local` | Regional admin (Gloucestershire) |
| `moderator@demo.cotswoldsconnect.local` | Moderator |
| `resident@demo.cotswoldsconnect.local` | Resident |
| `business@demo.cotswoldsconnect.local` | Business owner (Cotswold Plumbing) |

Sign out from **Account** to switch users. `/account`, `/admin`, and `/dashboard` require sign-in. Logged-in residents can **message businesses** from public profiles and read replies under **Account → Messages**.

### Scripts

| Command | Purpose |
|---------|---------|
| `npm run dev` | Next.js dev server (port 3000) |
| `npm run build` | Production build |
| `npm run test:local` | Local store + lead matching smoke tests |
| `npm run test:schemas` | Validate JSON schemas |
| `npm run store:reset` | Restore demonstration queues in `data/local/store.json` |
| `npm run test:c2-signoff` | C2 attention, regional, moderator checks |
| `npm run test:e2e` | Playwright browser smoke (starts dev server on port 3851) |

### Canonical repository & roadmap

- **Only development repo:** [github.com/lay162/Cotswolds-Connect](https://github.com/lay162/Cotswolds-Connect) — see `docs/CANONICAL_REPO.md`.
- **Roadmap & phases:** `docs/DEVELOPMENT_ROADMAP.md`
- **Supabase:** schema prepared in `docs/PHASE1_DATABASE_SPEC.md` — **not connected yet** (no account required for local dev).

### CI

GitHub Actions on `main` and `cursor/**`: geography audit, lint, `test:schemas`, seeded local store, workflow/security/regional/verification tests, and production build (see `.github/workflows/ci.yml`).

### Supabase (later — not required now)

When you create a project, apply migrations in order listed in `docs/SUPABASE_SETUP.md`. Until then, `npm run dev` uses the local JSON store.

## Stack

Next.js · TypeScript · Tailwind · shadcn/ui · Supabase (optional) · Stripe (planned)

See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) for system design.