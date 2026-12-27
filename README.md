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

### Supabase (later)

Configure `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` to switch from the local JSON store to Supabase. Repository modules include stub branches for future implementation.

## Stack

Next.js · TypeScript · Tailwind · shadcn/ui · Supabase (optional) · Stripe (planned)

See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) for system design.