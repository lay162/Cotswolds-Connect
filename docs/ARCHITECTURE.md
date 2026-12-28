# Cotswolds Connect — Technical architecture

**Tagline:** Local Life. Local Business.  
**Launch region:** Cotswolds (extensible to UK counties).

**Product:** Commercial community marketplace — see `docs/PRODUCT_STRATEGY.md`.  
**Canonical repo:** `docs/CANONICAL_REPO.md` (GitHub `lay162/Cotswolds-Connect` only).  
**Active roadmap:** `docs/DEVELOPMENT_ROADMAP.md` (Phases 0–5; Supabase not connected yet).  
**Data layer today:** `lib/repositories/*` → local JSON in dev, bundled seed on hosted browse, Supabase adapters when env is set — `lib/platform/data-access/README.md`.  
**Schema:** `docs/DATABASE.md`, `docs/PHASE1_DATABASE_SPEC.md`, `supabase/migrations/` (review-only until you approve a project).  
**Decisions:** `docs/DECISIONS.md`.

## 1. Repository assessment

The repository contained only project metadata (`README.md`, `AGENTS.md`) before Stage 1. There was no prior application code, so we adopt the preferred stack greenfield without migration.

## 2. Recommended stack

| Layer | Choice | Rationale |
|--------|--------|-----------|
| Web app | **Next.js (App Router) + TypeScript** | SSR/SEO, API routes, PWA-ready, team scale |
| Styling | **Tailwind CSS v4 + design tokens** | Consistent brand; shadcn/ui for accessible primitives |
| Database | **PostgreSQL via Supabase** | RLS, realtime optional, backups, EU hosting options |
| Auth | **Supabase Auth** | Residents, businesses, roles; hooks for MFA later |
| Files | **Supabase Storage** | Business images, community media; signed URLs |
| Payments | **Stripe Billing** | Subscriptions, trials, invoices, webhooks (Stage 4) |
| Email / notifications | **Resend or Supabase + queue** (TBD) | Transactional; no fake lead emails in dev |
| Search (later) | Postgres FTS → **Typesense/Meilisearch** | Directory + news search at scale |
| Hosting | **Vercel** (app) + Supabase (data) | Preview envs, edge where useful |

Secrets stay in server env and Supabase/Stripe dashboards only—never `NEXT_PUBLIC_*` for keys.

## 3. Multi-region data model (overview)

Single database, region-scoped rows—no rebuild when adding counties.

```
regions (e.g. cotswolds, future: yorkshire_dales)
  └── towns / villages (slug, geo, region_id)
businesses (region_id, coverage_town_ids[], membership_tier)
residents / profiles (home_town_id, preferences)
content: news_articles, community_posts, events, offers, jobs_listings, property_listings
commercial: subscriptions, invoices, featured_placements, advertisements
leads: service_requests → lead_allocations → business_responses (audit + consent)
admin: roles, permissions, audit_logs, platform_settings (pricing, feature flags)
```

**Roles (RBAC):** `visitor`, `resident`, `business_owner`, `contributor`, `moderator`, `super_admin`, `regional_admin`.

**Local JSON (today):** County-based admin regions (`lib/admin/regions.ts`) scope `regional_admin` users via `adminRegionSlugs`. Super administrators retain national access. Public browsing and business registration stay unrestricted. Server actions enforce scope (URL/query tampering cannot widen access). Audit log and analytics respect the same scope.

**Supabase (future):** Row-level security policies enforce tenant boundaries (e.g. business owners only their `business_id`, moderators region-scoped).

## 4. Application structure

```
app/
  (marketing)/          # Public site
  (auth)/               # login, register — Stage 2
  (dashboard)/          # resident — Stage 3+
  (business)/           # business dashboard — Stage 4
  (admin)/                # admin panel — Stage 4
  api/                    # webhooks (Stripe), server actions
components/
  ui/                     # shadcn
  layout/                 # header, footer, nav
  home/                   # homepage sections
lib/
  supabase/               # clients, types — Stage 2
  stripe/                 # Stage 4
  validations/            # zod schemas
  demo/                   # labeled demo content only (Stage 1)
```

## 5. Commercial subsystems (by stage)

| Capability | Stage |
|--------------|-------|
| Brand, homepage, navigation, responsive shell | **1** (current) |
| Auth, profiles, DB schema, directory, business profiles | **2** |
| Community, events, offers, enquiry workflow | **3** |
| Stripe memberships, business dashboard, admin | **4** |
| Security hardening, a11y, SEO, PWA, deploy runbooks | **5** |

## 6. Lead generation (design — Stage 3)

1. Resident submits `service_requests` (category, town, description, contact preferences, consent).
2. Server validates + dedupes (hash of category + town + contact + 24h window).
3. Rules engine selects businesses: category match, coverage polygon/towns, membership tier (priority for Premium), exclusive vs shared flag stored on allocation.
4. `lead_allocations` + `audit_events` timestamp every state change.
5. Businesses respond via dashboard; customer tracks in resident view; admin monitors.

No synthetic leads in production or demo UI without **Demo** labeling.

## 7. Membership tiers (configurable)

Stored in `membership_plans` (admin-editable). **Prices are nullable until you validate commercially** — UI shows admin-configured amounts only. Stripe Price IDs optional until go-live; **no charges in Stage 2**.

Founding programme: `founding_programmes`, invites, applications; promotional periods on `business_memberships`; administrator approval required.

## 7b. Acquisition & SEO (Stage 2)

- Business recruitment: `/for-businesses/recruit`
- Residents: `/join` with consent versioning
- Town SEO: `/cotswolds/{townSlug}/…`
- Full Cotswolds geography: counties, districts, 64+ settlements; `launch_areas` marketing-only

## 8. Security & compliance baseline

- RLS on all user data tables; service role only on server.
- Zod validation on all mutations; CSRF via SameSite + server actions.
- Rate limiting on auth and lead submission (Upstash or middleware).
- Audit log for admin and lead state changes.
- GDPR: lawful basis recorded on enquiries; export/delete flows (Stage 4–5).
- Content Security Policy headers in `next.config`.

## 9. Stage 1 deliverables (this commit)

- [x] Architecture document (this file)
- [x] Design system (forest / ivory / gold, typography)
- [x] Logo and favicon (SVG)
- [x] Global layout with working primary navigation (11 sections)
- [x] Homepage with hero, search UI, and section placeholders fed from **labeled demo** data
- [x] Responsive mobile/desktop layouts
- [ ] Database / auth (Stage 2)

## 10. Outstanding after Stage 1

See `docs/ROADMAP.md` for the full checklist per stage.