# Cotswolds Connect

**Local Life. Local Business.** — A scalable local community and business platform, launching in the Cotswolds.

## Status

| Stage | Focus |
|-------|--------|
| **1** | Brand, homepage, navigation, architecture (current) |
| **2** | Auth, database, business directory |
| **3** | Community, events, offers, enquiries |
| **4** | Stripe, dashboards, admin |
| **5** | Security, SEO, PWA, deployment |

See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) and [docs/ROADMAP.md](docs/ROADMAP.md).

## Run locally

```bash
git clone https://github.com/lay162/Cotswolds-Connect.git
cd Cotswolds-Connect
npm install
npm run dev -- -H 127.0.0.1 -p 3847
```

Open [http://127.0.0.1:3847](http://127.0.0.1:3847). Homepage cards marked **Demo** are not real businesses or customers.

## Stack (planned)

Next.js · TypeScript · Tailwind · shadcn/ui · Supabase · Stripe (from Stage 2 onward)