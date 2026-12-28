# Production migration plan (design only)

**Phase:** 1 — Production Infrastructure Design  
**Status:** Design — **no execution** until approved  
**Baseline:** `fedccb4`, `docs/PRODUCTION_ARCHITECTURE_PROPOSAL.md`  
**Source data:** `data/local/store.json` exports + bundled geography in migrations

---

## 1. Objectives

1. Move runtime persistence from **local JSON** to **Supabase PostgreSQL** without weakening security or changing verification rules.  
2. Preserve **370** settlements, **roles**, **regional scopes**, **founding** entitlements, and **verification** records.  
3. Enable **staging** parity testing before production cutover.  
4. Provide **tested rollback** paths.

---

## 2. Preconditions

| Precondition | Owner |
|--------------|-------|
| `fedccb4` baseline accepted | Product |
| Architecture + security docs approved | Product / engineering |
| Decisions D1–D12 in architecture proposal resolved | Product |
| Supabase + Vercel accounts created | **After** explicit approval (not in design phase) |
| Verification scheme remains frozen | Engineering |
| Local JSON backup per `docs/LOCAL_JSON_BACKUP.md` before any trial import | Engineering |

---

## 3. Dependencies

```mermaid
flowchart TD
  A[Approve design docs] --> B[Create staging Supabase]
  B --> C[Apply SQL migrations + gap DDL]
  C --> D[Verify 370 towns]
  D --> E[Configure Auth + Storage buckets]
  E --> F[Implement repository adapters]
  F --> G[Build import script from JSON]
  G --> H[Staging import + validation]
  H --> I[Run full test matrix on staging]
  I --> J{Pass?}
  J -->|No| G
  J -->|Yes| K[Production Supabase + import]
  K --> L[DNS / env cutover]
  L --> M[Decommission JSON on public hosts]
```

| Depends on | Blocked until |
|------------|---------------|
| Gap migration (verification, claims, admin regions, audit merge) | SQL reviewed |
| Auth migration | Staging project + email provider (PROD-02) for reset flows |
| Media migration | Storage buckets + PROD-05 strategy |
| Stripe | D6 approval only |
| Playwright on staging (LOC-03) | Staging URL stable |

---

## 4. Migration stages

### Stage 0 — Design sign-off (current)

**Activities:** Approve `PRODUCTION_ARCHITECTURE_PROPOSAL.md`, this plan, `PRODUCTION_SECURITY_REQUIREMENTS.md`; record decisions.

**Deliverables:** Updated `docs/DECISIONS.md` (implementation phase).

**Acceptance:** Written approval to proceed to Stage 1.

**Complexity:** S  
**Risk:** Low

---

### Stage 1 — Schema on staging Supabase

**Activities:**

1. Create **staging** project (EU London recommended).  
2. Apply migrations `20251227200000` → `20260128120000` in order.  
3. Apply **new** migrations (not yet in repo):
   - Verification / ownership / claims DDL  
   - `admin_regions` + `admin_region_assignments`  
   - Audit log merge migration  
   - Founding enforcement functions/triggers  
   - FTS `search_documents` view  
   - Complete RLS policies  
4. Run `npm run audit:geography` against exported town list vs DB count.

**Deliverables:** Staging DB matching logical model; migration SQL committed to `supabase/migrations/`.

**Acceptance criteria:**

- Town count = **370** for `cotswolds` region.  
- All tables have RLS enabled.  
- `has_role` and scope helpers installed.  
- No duplicate conflicting `audit_log` definitions.

**Complexity:** L  
**Risks:** Duplicate `audit_log` in existing phase1 file — **must reconcile in new migration**; geography migration size / apply time.

---

### Stage 2 — Auth & identity

**Activities:**

1. Configure Supabase Auth (email/password, redirect URLs for staging).  
2. Implement profile bootstrap trigger (`on auth.users created` → `profiles` + default `resident` role).  
3. Build **import users** script:
   - Read JSON export / `legacy_user_id_map`  
   - Create auth users (service role)  
   - Insert roles + `admin_region_assignments`  
4. Map `super_admin` → `admin`, preserve regional slugs.

**Deliverables:** Staging login works for imported test users; demo strategy per D2.

**Acceptance criteria:**

- Regional admin sees only Gloucestershire (or assigned) data on staging.  
- Moderator national scope unchanged.  
- `test:auth-security` adapted or replaced with Supabase integration tests for session boundaries.

**Complexity:** M  
**Risks:** Password hash migration infeasible — use D3 reset/invite.

---

### Stage 3 — One-time data import (JSON → Postgres)

**Mapping:** `docs/LOCAL_JSON_MIGRATION.md` plus extensions:

| JSON key | Target | Notes |
|----------|--------|-------|
| `users` | `auth.users`, `profiles`, `user_roles`, `admin_region_assignments` | See Stage 2 |
| `membershipPlans` | `membership_plans` | Merge on `code` |
| `categories` | `categories` | Slug merge |
| `businesses` | `businesses`, coverage, categories, memberships | Map `townSlug` → `town_id` |
| `leads` | `service_requests`, `lead_assignments` | |
| `news`…`properties` | respective `*_listings` / articles | Preserve `isSample` |
| `communityPosts` etc. | community tables | |
| `messageThreads`/`messages` | conversations | Participant reconstruction |
| `notifications` | `notifications` | |
| `reviews` | `business_reviews`, `review_responses` | |
| `verificationCases` | verification tables | **No public exposure** |
| `businessClaims` | `business_claims` | Evidence → private bucket upload pass |
| `foundingApplications` | `founding_applications` + business founding fields | Recalculate slots |
| `auditLog` | `audit_log` | Map `regionSlug` |
| `townOverrides` | `towns.admin_notes` or override table | |

**Script:** `scripts/migrate-local-store-to-sql.ts` (to implement in Phase 2 — **not in design phase**).

**Idempotency:** Import run uses deterministic UUIDv5 from legacy string ids where possible; re-run safe with upsert.

**Acceptance criteria:**

- Row counts match export ± expected transforms.  
- `foundingSlotsUsed` equivalent ≤ 50.  
- Sample rows flagged `is_sample = true`.  
- Spot-check 10 businesses: slug, town, owner link, verification case count.

**Complexity:** XL  
**Risks:** Thread/message graph errors; orphaned FKs; evidence files missing if only URLs in JSON.

---

### Stage 4 — Storage & media pass

**Activities:**

1. Create buckets `public-media`, `private-verification`.  
2. Import job uploads binaries for claims/documents where local had refs; replace Unsplash with hosted objects for production paths.  
3. Update DB `storage_ref` fields.

**Acceptance:** No production page depends on hotlinked Unsplash; `next/image` domains configured.

**Complexity:** M–L (volume-dependent)  
**Risks:** Missing files in dev export — document placeholders.

---

### Stage 5 — Application cutover (adapters)

**Activities:**

1. Set `NEXT_PUBLIC_SUPABASE_URL` + anon key on staging Vercel.  
2. Flip repository implementations from JSON to Supabase (`lib/repositories/*`, `lib/platform/runtime.ts`).  
3. Remove middleware browse-only block for staging when DB connected (**PROD-04**).  
4. Email outbox worker for leads (minimal templates).

**Acceptance:** Full CI-equivalent suite green against **staging** (see §6).  
Manual journey checklist: `docs/PLATFORM_JOURNEY_CHECKLIST.md`.

**Complexity:** L  
**Risks:** Behaviour drift — mitigate with journey tests.

---

### Stage 6 — Production promotion

**Activities:**

1. Clone schema to production Supabase (migrations only, no staging PII).  
2. Production import from **approved** snapshot (or fresh seed + manual admin if greenfield launch).  
3. Production Vercel env; custom domain.  
4. Disable JSON write paths on public hosts.  
5. Monitor audit + error rates 72h.

**Acceptance:** Launch essential PROD items from `OUTSTANDING_DEFECTS.md` closed.

**Complexity:** M  
**Risks:** Wrong env keys — use checklist.

---

### Stage 7 — Post-cutover

- Archive final JSON export in secure storage (not Git).  
- Document runbooks: backup restore drill, role grant procedure, founding accept procedure.  
- Optional: LOC-03 Playwright in CI against staging.

---

## 5. Migration testing strategy

### 5.1 Automated (required before prod)

Run on **staging** with Supabase env:

| Suite | Purpose |
|-------|---------|
| `npm run audit:geography` | Compare slug set DB vs TS source |
| `npm run test:journeys` | End-to-end workflows |
| `npm run test:ownership-security` | Claims / profile guards |
| `npm run test:regional-admin` + `test:regional-security` | Scope |
| `npm run test:verification-audit` + `test:verification-scheme` | Frozen scheme |
| `npm run test:founding-integrity` | Cap + price protection |
| `npm run test:search` | Search parity |
| `npm run test:notification-preferences` | Prefs |
| `npm run build` | SSR/build |

**Gap:** CI today uses JSON — add **staging workflow** (manual dispatch) post-implementation.

### 5.2 Manual / exploratory

- Resident signup → enquiry → business lead inbox  
- Regional admin audit search (scoped)  
- Verification admin: document metadata visible, bytes via signed URL only  
- Founding accept at slot 49/50 and rejection at 51  

### 5.3 Data validation scripts (to implement)

- `scripts/validate-migration.ts`: FK integrity, orphan checks, founding count, 370 towns, role assignments.  
- Compare public catalog row counts to JSON `readPublicCatalog` snapshot hash.

---

## 6. Rollback procedures

| Scenario | Rollback |
|----------|----------|
| **Pre-cutover staging failure** | Drop staging DB; fix migrations; re-import |
| **Post-cutover app regression** | Vercel rollback to previous deployment; DB unchanged |
| **Bad production import** | Restore Supabase **PITR** to pre-import timestamp; revert app deploy |
| **Partial data corruption** | Stop writes; restore logical dump; replay import Stage 3 with fixed script |
| **Emergency read-only** | Feature flag `READ_ONLY_MODE` (implement in Phase 2) + maintenance page |

**Requirements:**

- Tag Git `pre-migration-YYYY-MM-DD` before production cutover.  
- Record Supabase project ref + backup id before import.  
- Keep last known-good JSON export until 30 days post-cutover.

**Acceptance:** Successful **staging** restore drill documented once before production.

---

## 7. Disaster recovery

| Event | Response |
|-------|----------|
| Supabase region outage | Status page; read-only if replica available; communicate ETA |
| Accidental bucket delete | Restore from provider backup; re-link refs from DB metadata |
| Auth provider issue | Cached sessions until TTL; no local JSON fallback in prod |
| Stripe webhook failure (future) | Replay from Stripe dashboard; reconcile `business_memberships` |

**Drills (annual):** PITR restore to scratch project; verify town count + sample login.

---

## 8. Risks register

| ID | Risk | Likelihood | Impact | Mitigation |
|----|------|------------|--------|------------|
| R1 | Incomplete RLS | M | H | Security requirements checklist + penetration test |
| R2 | Verification evidence leak | L | H | No anon policies on private bucket; audit tests |
| R3 | Regional scope bypass | L | H | `test:regional-security` on staging |
| R4 | Founding over-cap | L | M | DB trigger + founding-integrity tests |
| R5 | Migration id mismatch | M | M | UUID map table; validation script |
| R6 | Email not delivered | M | M | Outbox retries; monitoring |
| R7 | Search regression | M | L | FTS tests from `test:search` |
| R8 | Duplicate audit_log migration | M | H | Stage 1 reconcile before any apply |

---

## 9. Complexity & timeline characterisation

This plan avoids calendar estimates. Effort concentration:

- **Highest:** Stage 3 import + Stage 5 adapter parity (XL).  
- **Medium:** Stages 1–2, 4, 6 (L/M).  
- **Ongoing:** Monitoring, DR drills (S per quarter).

---

## 10. Acceptance criteria (migration complete)

- [ ] Production uses Supabase; public hosts do not write JSON  
- [ ] 370 towns present and addressable in SEO routes  
- [ ] All regression suites pass on staging; production smoke after cutover  
- [ ] Verification evidence not accessible anonymously  
- [ ] Founding rules enforced in DB  
- [ ] PROD-01, 02, 04, 05 closed per `OUTSTANDING_DEFECTS.md`  
- [ ] Rollback drill successful on staging  
- [ ] Runbooks published in `docs/DEPLOYMENT.md` (implementation update)

---

## 11. Approvals required to start Stage 1 implementation

1. Signed-off architecture + security docs  
2. Recorded decisions D1–D12  
3. Explicit approval to **create Supabase staging project** (no production yet)  
4. Budget approval for Supabase plan (PITR) and email provider  