# Production architecture proposal (design only)

**Phase:** 1 — Production Infrastructure Design  
**Status:** Proposal — **not implemented**; no external services connected  
**Baseline:** Audit `b49b839`, reconciliation `fedccb4`, defects `docs/OUTSTANDING_DEFECTS.md`  
**Verification scheme:** Frozen — behaviour and rules preserved in migration (`docs/VERIFICATION_FREEZE.md`)

**Companion documents:**

- `docs/PRODUCTION_MIGRATION_PLAN.md` — stages, testing, rollback  
- `docs/PRODUCTION_SECURITY_REQUIREMENTS.md` — RLS, storage, compliance, monitoring  

---

## 1. Executive summary

Cotswolds Connect will move from a **single-file local JSON store** to **PostgreSQL on Supabase**, **Supabase Auth**, **Supabase Storage** (public media + private verification evidence), and a **server-hosted Next.js** deployment (recommended: Vercel) with **optional Stripe** deferred until commercial checkout is approved.

The proposal **extends existing SQL** in `supabase/migrations/` rather than redesigning the application. Repository adapters already anticipate Supabase (`lib/platform/data-access/`). Geography (**370 settlements**), regional admin county scopes, founding cap (**50** / **90-day** window / **12-month** price protection), and verification redaction rules are **preserved by design**.

### Complexity overview

| Workstream | Complexity | Notes |
|------------|------------|-------|
| Geography + seed apply | **M** | Migrations exist; verify count = 370 |
| Auth + profile/role mapping | **M** | `super_admin` → DB `admin`; regional scopes |
| Core content + leads migration | **L** | One-time import from JSON |
| Verification + ownership DDL | **L** | **New migration required** (not in repo yet) |
| RLS complete coverage | **XL** | Phase 1 SQL is partial |
| Storage (public + private) | **M** | Buckets + signed URL API routes |
| Search v1 (Postgres FTS) | **M** | Parity with `test:search` behaviour |
| Email + notification delivery | **M** | Outbox + provider |
| Stripe (optional) | **S** (design) / **M** (build) | Tables stubbed; webhooks later |
| Hosting + envs | **M** | Staging + production |
| Backup / DR / monitoring | **M** | Supabase + Vercel features |

---

## 2. Design principles

1. **Behaviour parity** — Production must pass the same regression suite (journeys, security, regional, verification, founding) against staging before cutover.
2. **RLS is authoritative** — Server actions remain; Postgres policies enforce what local JSON enforced in process.
3. **No weaker security** — Public reads never include verification cases, claim evidence, or audit payloads; evidence bytes only via private storage + staff/owner paths.
4. **UK expansion** — `regions` + `towns` + optional `admin_regions` seed; no rebuild for new counties.
5. **Minimal product redesign** — Same routes, roles, and admin flows; swap persistence layer.
6. **Verification frozen** — Map `lib/verification/types.ts` to tables; do not change check rules or badge logic during infra work.

---

## 3. PostgreSQL architecture

### 3.1 Migration inventory (existing)

Apply in order on a **new** Supabase project:

| Order | File | Purpose |
|-------|------|---------|
| 1 | `20251227200000_initial_marketplace_schema.sql` | Regions, towns (early), profiles, roles, businesses, founding, acquisition, base RLS |
| 2 | `20251228000000_full_cotswolds_geography.sql` | Counties, districts, expanded `towns` |
| 3 | `20251228120000_cotswolds_settlements_expand.sql` | Settlement bulk seed |
| 4 | `20251228180000_geography_cnl_register.sql` | CNL register fields |
| 5 | `20251228200000_geography_three_fields.sql` | `geography_tier`, landscape status, founding programme text |
| 6 | `20260128120000_phase1_platform_extension.sql` | Leads, community, content, messaging, notifications, partial RLS |

**Design gap (must add before production):** A follow-up migration **`202602xx_verification_ownership_messaging.sql`** (name TBD) for:

- Business verification cases, checks, documents, appeals (mirror `lib/verification/types.ts`)
- Business claims (`businessClaims` in JSON)
- `admin_region_assignments` (county-scoped regional admin — see §4)
- Consolidated **`audit_log`** (resolve duplicate table definitions between initial and phase1 migrations)
- Complete RLS for all phase1 tables
- Founding enforcement triggers (§6)
- `search_documents` materialized view + indexes (§9)

**Design gap:** `docs/DATABASE.md` references `business_verifications`; DDL must align with frozen verification **case/check** model, not a single boolean.

### 3.2 Entity model (logical)

```mermaid
erDiagram
  regions ||--o{ counties : contains
  counties ||--o{ districts : optional
  regions ||--o{ towns : contains
  profiles ||--o{ user_roles : has
  profiles ||--o{ admin_region_assignments : scopes
  businesses ||--o{ business_owners : owned_by
  businesses ||--o{ business_memberships : tier
  founding_programmes ||--o{ founding_applications : receives
  businesses ||--o| business_verification_cases : one_active
  business_verification_cases ||--o{ verification_checks : has
  business_verification_cases ||--o{ verification_documents : metadata
  businesses ||--o{ business_claims : claims
  service_requests ||--o{ lead_assignments : allocates
  conversations ||--o{ messages : contains
  profiles ||--o{ notifications : receives
```

### 3.3 Geography (370 settlements)

- **Source of truth in repo:** `lib/data/cotswolds-settlements.ts` + `npm run audit:geography` (370 unique slugs).
- **Database:** `towns` rows keyed by `(region_id, slug)` where `regions.slug = 'cotswolds'`.
- **Acceptance:** `select count(*) from towns where region_id = (select id from regions where slug = 'cotswolds')` → **370** after migrations.
- **Town admin notes:** JSON `townOverrides` → `towns.admin_notes` (or `town_overrides` table) with `updated_by`, `updated_at`.
- **Regional admin scope:** County derived from `towns.county_id` → matches `lib/admin/regions.ts` (`cotswolds-{county}` slugs).

### 3.4 Core tables (by domain)

| Domain | Tables | Notes |
|--------|--------|-------|
| Geography | `regions`, `counties`, `districts`, `towns`, `launch_areas`, `launch_area_towns` | `restricts_access` always false |
| Identity | `auth.users`, `profiles`, `user_roles`, **`admin_region_assignments`** | Elevated roles service-role only |
| Directory | `businesses`, `business_owners`, `business_categories`, `business_town_coverage`, `categories` | `status = approved` public |
| Membership | `membership_plans`, `business_memberships`, `founding_programmes`, `founding_applications`, `founding_invites` | Price protection on business row |
| Acquisition | `business_interest_submissions`, `business_callback_requests`, `resident_signups`, `newsletter_consents` | Consent versioning preserved |
| Leads | `service_requests`, `lead_assignments`, `lead_status_events` (add if not in phase1) | Match `lib/repositories/leads` |
| Content | `news_articles`, `events`, `offers`, `job_listings`, `property_listings` | `content_moderation_status`, `is_sample` |
| Community | `community_posts`, `community_comments`, `post_reactions`, `content_reports` | Optional future: polls/groups tables exist but UI optional |
| Trust | `business_reviews`, `review_responses` | Unique (business_id, author_id) |
| Verification | **`business_verification_cases`**, **`verification_checks`**, **`verification_documents`**, **`verification_appeals`** | No public SELECT on evidence |
| Ownership | **`business_claims`** | Evidence refs private bucket |
| Messaging | `conversations`, `conversation_participants`, `messages` | Participant-gated |
| Notifications | `notifications`, `notification_preferences`, **`notification_outbox`** (proposed) | Email fan-out |
| Commercial (future) | `stripe_customers`, `stripe_subscriptions` (extend phase1) | Nullable until Stripe |
| Admin | `audit_log`, `platform_settings`, `featured_placements` | Append-only audit |
| Analytics | `business_profile_views`, `search_queries` (optional) | Regional scope in app layer + RLS |

### 3.5 Proposed verification DDL (summary)

Map 1:1 from `lib/verification/types.ts` (rules unchanged):

```sql
-- Illustrative — implement in dedicated migration after approval
create table public.business_verification_cases (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses (id) on delete cascade,
  status text not null, -- mirrors case workflow in app
  business_structure text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (business_id) -- one active case per business; history via audit
);

create table public.verification_checks (
  case_id uuid not null references public.business_verification_cases (id) on delete cascade,
  check_id text not null, -- VerificationCheckId enum
  outcome text not null,
  confidence numeric not null,
  payload jsonb not null default '{}', -- check record minus secrets
  primary key (case_id, check_id)
);

create table public.verification_documents (
  id uuid primary key default gen_random_uuid(),
  case_id uuid not null references public.business_verification_cases (id) on delete cascade,
  document_type text not null,
  storage_ref text not null, -- bucket path, never URL
  content_hash text not null,
  redacted_summary text not null,
  uploaded_by uuid not null references auth.users (id),
  uploaded_at timestamptz not null default now()
);

create table public.business_claims (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses (id),
  submitter_id uuid not null references auth.users (id),
  status text not null,
  evidence_summary text,
  storage_refs text[] default '{}', -- private bucket objects
  reviewed_by uuid references auth.users (id),
  created_at timestamptz not null default now()
);
```

Public API/catalog queries **exclude** these tables entirely (equivalent to `sanitizeForPublicCatalog`).

### 3.6 Founding & price protection (database)

Align with `lib/founding/constants.ts` and `lib/founding/programme.ts`:

| Rule | Local today | Production enforcement |
|------|-------------|------------------------|
| Max slots | 50 | `founding_programmes.max_members = 50` + trigger on accept: `count(*) where status in ('approved','accepted') < max` |
| Recruitment window | 90 days | `recruitment_starts_at`, `recruitment_ends_at` on programme |
| Price protection | 12 months from acceptance | `businesses.founding_price_protected_until` or `business_memberships.promotional_until` set in **security definer** accept function |
| Duplicate email | Reject second accept | Unique partial index on accepted founding per email |
| No auto-charge | Admin-only accept | No Stripe webhook required for founding |

Extend `businesses` (or membership row) with columns already on JSON businesses: `founding_member`, `founding_accepted_at`, `founding_price_protected_until`, `founding_application_id`.

### 3.7 `audit_log` consolidation

- Unify schema: `actor_user_id`, `action`, `entity_type`, `entity_id` (text for non-uuid ids), `detail`, **`region_slug`** (optional, for regional audit UI), `payload_hash`, `created_at`.
- **Append-only** for authenticated users; INSERT via service role or `log_audit()` security definer.
- Mirror `logAudit` redaction server-side before insert.

---

## 4. Supabase authentication & account migration

### 4.1 Auth model

| Capability | Recommendation |
|------------|----------------|
| Primary login | Email + password (parity with `/login` today) |
| Email verification | Required before posting/messaging in production |
| Password reset | Supabase magic link / reset email (**PROD-02**) |
| MFA | Optional post-launch |
| Session | Supabase SSR cookies (`@supabase/ssr`); retire local HMAC cookies when `NEXT_PUBLIC_SUPABASE_URL` set |
| Service role | Server-only: migrations, webhooks, outbox worker, signed evidence URLs |

### 4.2 Role mapping (local JSON → Postgres)

| Local `PlatformUser.role` | Supabase |
|---------------------------|----------|
| `resident` | `user_roles.resident` (default on signup) |
| `business_owner` | `user_roles.business_owner` + `business_owners` row |
| `contributor` | `user_roles.contributor` (optional grant) |
| `moderator` | `user_roles.moderator` — **national** scope (no county filter), matches `canModerate` |
| `regional_admin` | `user_roles.regional_admin` + rows in **`admin_region_assignments(admin_region_slug)`** e.g. `cotswolds-gloucestershire` |
| `super_admin` | `user_roles.admin` — national; maps `isSuperAdmin()` |

**Seed table `admin_regions`:** Copy slugs from `ADMIN_REGIONS` in `lib/admin/regions.ts` for referential integrity.

### 4.3 Account migration strategy

1. **Import map table** `legacy_user_id_map (legacy_id text, auth_user_id uuid, email text)` for traceability.
2. For each local `users[]` entry:
   - `auth.admin.createUser({ email, email_confirm: true })` or invite flow for demo domains.
   - Insert `profiles` with `display_name`, `home_town_id` resolved from `homeTownSlug`.
   - Insert `user_roles` and `admin_region_assignments` as appropriate.
   - **Passwords:** Do not import scrypt hashes into Supabase; force password reset or use one-time invite links (**decision required** — see §16).
3. Demo accounts (`*.local`): **Exclude from production** or recreate in staging only (**decision required**).
4. Link `business_owners` via `legacy_user_id` → `profile_id`.

### 4.4 JWT claims vs RLS

Prefer **join-based RLS** (`user_roles`, `business_owners`) over stuffing roles into JWT, to match instant revocation when admin removes a role.

---

## 5. Row Level Security (summary)

Full policy catalogue: **`docs/PRODUCTION_SECURITY_REQUIREMENTS.md`**.

### 5.1 Helper functions (security definer)

| Function | Purpose |
|----------|---------|
| `has_role(app_role)` | Exists in initial migration |
| `is_business_owner(business_id)` | `business_owners` check |
| `admin_county_scope()` | Set of county slugs for current regional admin |
| `content_in_regional_scope(region_id, town_id)` | Town’s county ∈ scope |
| `can_moderate_nationally()` | moderator OR admin |
| `log_audit(...)` | Append-only audit with redaction |

### 5.2 Policy patterns by actor

| Actor | Read | Write |
|-------|------|-------|
| **Anonymous** | Approved/published content; directory; geography; plans | Acquisition inserts only (interest, callback, founding apply, resident signup) |
| **Resident** | Own profile, requests, messages, notifications | Own profile; create pending content; enquiries |
| **Business owner** | Own businesses, leads assigned, dashboard messages | Own business profile fields allowed by entitlement; respond to reviews/leads |
| **Moderator** | National moderation queues | Approve/reject content nationally |
| **Regional admin** | Scoped businesses/content/audit/analytics by **county** | Moderate/approve within scope; geography notes |
| **Admin** | All | All via elevated policies + server actions |
| **Service role** | Bypass RLS | Migrations, Stripe webhooks, email outbox |

**Regional bypass:** Policies must use **entity town/county from row**, never trust `region_slug` query params (parity with `test:regional-security`).

---

## 6. Business verification & ownership (workflows preserved)

| Workflow | Local implementation | Production |
|----------|---------------------|------------|
| Verification intake | Server actions + `verificationCases[]` | Insert case + checks; documents → private storage |
| Per-check outcomes | Frozen rules engine | Same code; persist check rows |
| Appeals | `verificationAppeals` | `verification_appeals` table |
| Public directory | `sanitizeForPublicCatalog` strips cases | No policy grants SELECT on cases to `anon` |
| Business claim | `businessClaims` + evidence URLs | `business_claims.storage_refs` + signed download route |
| Profile edit guard | `userOwnsBusiness()` | RLS UPDATE on `businesses` + app check |
| Ownership link | Admin approves claim | Same; `business_owners` insert via definer function |

**Regression gate:** `test:verification-audit`, `test:verification-scheme`, `test:ownership-security` on staging.

---

## 7. Messaging, enquiries & notifications

| Feature | Tables | Delivery |
|---------|--------|----------|
| Service enquiries | `service_requests`, `lead_assignments` | Email to assigned businesses (PROD-02) |
| Resident ↔ business messages | `conversations`, `messages` | In-app; optional email digest |
| In-app notifications | `notifications` | Created by triggers or server actions |
| Preferences | `notification_preferences` | Respect flags before email |
| Newsletter | `newsletter_consents` | Marketing email provider lists |

**Proposed `notification_outbox`:** `id`, `user_id`, `channel`, `template`, `payload jsonb`, `status`, `idempotency_key`, `created_at` — processed by edge cron/worker with service role.

---

## 8. Storage architecture

### 8.1 Buckets

| Bucket | Access | Contents |
|--------|--------|----------|
| `public-media` | Public read (CDN) | Business logos/gallery, approved community images, news hero images |
| `private-verification` | **No public policy** | Verification documents, claim evidence |
| `private-exports` (optional) | Admin service role only | GDPR export ZIPs |

### 8.2 Rules

- Store **object path** in DB (`storage_ref`), not full URL in client-visible fields.
- Next.js `next/image` allowlist: Supabase project domain + your CDN — **PROD-05**.
- Virus scan hook (optional): queue on upload before marking document `available` (**decision**).
- Max upload size aligned with Supabase limits; server-side MIME allowlist.

### 8.3 Migration of existing URLs

- Seed `is_sample` rows: bulk re-host or replace with placeholder assets during import.
- Unsplash URLs in seed: replace on import — do not depend on hotlinks in production.

---

## 9. Search architecture

### Phase A — Launch (recommended)

- **Postgres FTS:** `search_documents` materialized view unioning approved businesses, news, events, offers, jobs, community posts (same categories as `test:search`).
- Columns: `entity_type`, `entity_id`, `region_id`, `town_id`, `title`, `body`, `tsvector`, `active` (respect `expires_at` / status).
- Refresh: `CONCURRENTLY` on schedule or after moderation approve.
- Query API: server route using `websearch_to_tsquery` + town/region filters; ranking weights match current grouped search UX.

### Phase B — Scale (optional)

- **Typesense or Meilisearch** replica fed by outbox/CDC when query latency or fuzzy requirements exceed FTS.

**Acceptance:** Staging search passes `npm run test:search` adapted to HTTP or repository integration tests.

---

## 10. Email & notification delivery

| Event | Channel | Priority |
|-------|---------|----------|
| Signup / verify email | Auth + Resend (or similar) | P0 |
| Password reset | Auth | P0 |
| New lead assigned | Email + in-app | P0 |
| Message received | In-app; email optional | P1 |
| Moderation outcome | In-app | P2 |
| Newsletter | Marketing provider list from `newsletter_consents` | P2 |

**Design:** Provider SDK in server-only module; templates in repo; secrets in Vercel + Supabase vault. No email in dev without explicit `EMAIL_DELIVERY_MODE=log|send`.

---

## 11. Stripe (optional commercial component)

**Deferred by default** per baseline (PROD-03 conditional).

| Piece | Design |
|-------|--------|
| Data | `stripe_customers`, `stripe_subscriptions`, `membership_plans.stripe_price_id_*` |
| Checkout | Stripe Checkout or Billing Portal — hosted |
| Webhooks | `api/webhooks/stripe` with service role verification |
| Entitlements | Webhook updates `business_memberships.status`; **founding price protection** must block price increase in app layer before Stripe price swap |
| Test mode | Staging project only until finance sign-off |

No Stripe keys in repo; no webhook endpoint enabled until approval.

---

## 12. Hosting, staging & production

| Environment | App | Database | Purpose |
|-------------|-----|----------|---------|
| **Local dev** | `npm run dev` | JSON **or** staging Supabase (developer choice) | Feature work |
| **CI** | GitHub Actions | Ephemeral seed (`ci-prepare-local-store`) | Regression |
| **Staging** | Vercel preview or fixed `staging.*` | Supabase staging (EU) | Migration tests, Playwright |
| **Production** | Vercel production | Supabase production (EU) | Public launch |

**Configuration:**

- `ALLOW_LOCAL_DATABASE` **unset** on staging/production.
- Supabase URL/anon key in env; **service role** only on server.
- Separate Stripe webhook secrets per env.

**Browse-only hosted mode** (today): replaced by real auth + DB on staging/prod (**PROD-04**).

---

## 13. Backups, recovery & disaster planning

| Asset | Mechanism |
|-------|-----------|
| Postgres | Supabase PITR (paid) + weekly logical dump to secure storage |
| Storage | Supabase bucket replication / periodic export (provider-dependent) |
| Secrets | Provider vault; rotation runbook |
| Application | Git tags on `main`; Vercel instant rollback |

**RPO/RTO targets:** Propose **RPO ≤ 24h** (logical backup) and **RPO ≤ minutes** with PITR when enabled; **RTO ≤ 4h** for DB restore drill (**approval** on SLA).

Detail: `PRODUCTION_MIGRATION_PLAN.md` § DR.

---

## 14. Monitoring, logging & security operations

| Layer | Tooling (proposed) |
|-------|-------------------|
| App errors | Vercel logs + Sentry (optional) |
| DB | Supabase dashboard + slow queries |
| Auth anomalies | Supabase auth logs |
| Audit | `audit_log` retained; export for compliance |
| Uptime | External ping on `/` + critical API |
| Security | CSP (existing direction), rate limits on auth/leads (Upstash or middleware) |

See `PRODUCTION_SECURITY_REQUIREMENTS.md` for control matrix.

---

## 15. Data protection, retention & deletion

| Data class | Retention (proposal) | Deletion |
|------------|---------------------|----------|
| Profiles | Account lifetime + 30d after delete request | Cascade messages where legal |
| Verification evidence | Case lifetime + 6y financial/regulatory buffer (**legal review**) | Secure delete storage objects |
| Audit log | 2y online, archive longer | Immutable except legal hold |
| Newsletter consents | Until withdraw + proof kept | Suppression list |
| Service requests | 24m operational | Anonymise contact fields |
| Web/server logs | 90d | Auto-expire |

**GDPR:** Export (profile + messages + requests); erase with exceptions for ledger/audit (**decision** on legal basis fields — already on `newsletter_consents`).

---

## 16. Decisions requiring your approval (before implementation)

**Full review (plain English, costs, schedule):** `docs/PRODUCTION_DECISION_REVIEW.md`

| # | Decision | Options | Default recommendation |
|---|----------|---------|------------------------|
| D1 | Supabase region | EU West (London) vs other | **London** |
| D2 | Production demo accounts | Exclude vs password-locked staging-only | **Exclude from prod** |
| D3 | Password migration | Force reset vs invites | **Force reset** for any imported real users |
| D4 | Email provider | Resend, Postmark, SES | **Resend** (simple DX) |
| D5 | Search at launch | Postgres FTS only vs + Meilisearch | **FTS only** |
| D6 | Stripe at launch | On vs admin-only billing first | **Admin-only** (aligns baseline) |
| D7 | Property submit at launch | Defer vs build LOC-01 | **Defer** (baseline optional) |
| D8 | PITR / plan tier | Supabase Pro for PITR | **Pro for production** |
| D9 | Virus scan on uploads | On vs phase 2 | **Phase 2** with MIME/size gate at launch |
| D10 | Founding window clock | Import local `foundingWindowEndsAt` vs reset | **Import** if still recruiting |
| D11 | `audit_log` retention years | 2 vs 7 | **Legal review** |
| D12 | Custom domain & CSP | Single domain production | Approve domain list |

---

## 17. Acceptance criteria (architecture phase complete)

- [ ] You approve this proposal and security requirements doc  
- [ ] Decisions D1–D12 recorded in `docs/DECISIONS.md` (implementation phase)  
- [ ] Migration plan stages accepted  
- [ ] Verification DDL reviewed against freeze policy  
- [ ] No implementation until explicit “connect Supabase” approval  

---

## 18. References

- `docs/PHASE1_DATABASE_SPEC.md`  
- `docs/ARCHITECTURE.md`  
- `docs/LOCAL_JSON_MIGRATION.md`  
- `docs/REGIONAL_ADMIN.md`  
- `docs/BUSINESS_OWNERSHIP.md`  
- `lib/platform/data-access/public-read.ts` (public redaction contract)  