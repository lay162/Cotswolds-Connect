# Cotswolds Connect — development roadmap

**Canonical repo:** [lay162/Cotswolds-Connect](https://github.com/lay162/Cotswolds-Connect)  
**Single app:** one responsive Next.js site (desktop, tablet, mobile).  
**Database:** not connected yet — all work below prepares integration without live Supabase.

> **Current platform audit & priorities:** see `docs/PLATFORM_FUNCTIONALITY_AUDIT.md` and `docs/PLATFORM_ROADMAP_PRIORITISED.md`.  
> **Verification scheme:** frozen — `docs/VERIFICATION_FREEZE.md`.

Legend: ✅ Done · 🟡 Partial · ⬜ Not started · 🔒 Blocked on Supabase/Auth

---

## Phase 0 — Secure and organise

| Task | Status |
|------|--------|
| GitHub `main` canonical | ✅ `docs/CANONICAL_REPO.md` |
| CI: build, lint, geography, local tests | ✅ `.github/workflows/ci.yml` |
| Local JSON preserved | ✅ `usesLocalDatabase()` unchanged |
| Deployment / rollback docs | ✅ `docs/DEPLOYMENT.md` |
| Environment variables | ✅ `docs/ENVIRONMENT.md` |
| Publish sync script (no second codebase) | ✅ `scripts/sync-publish-copy.sh` |
| Safe branch workflow | ✅ `cursor/phase0-foundation-1fe7` → merge when green |

---

## Phase 1 — Production infrastructure design (no live DB)

| Task | Status |
|------|--------|
| Data access conventions | ✅ `lib/platform/data-access/README.md` |
| Local → SQL migration map | ✅ `docs/LOCAL_JSON_MIGRATION.md` |
| Full schema + RLS specification | ✅ `docs/PHASE1_DATABASE_SPEC.md` |
| SQL migration files for review | ✅ `supabase/migrations/` |
| Production architecture proposal | ✅ `docs/PRODUCTION_ARCHITECTURE_PROPOSAL.md` |
| Production migration plan | ✅ `docs/PRODUCTION_MIGRATION_PLAN.md` |
| Production security requirements | ✅ `docs/PRODUCTION_SECURITY_REQUIREMENTS.md` |
| Gap migration (verification, RLS complete, audit merge) | ⬜ **After design approval** |
| Run migrations on Supabase | ⬜ **Waiting for explicit connect approval** |

---

## Phase 2 — Platform functionality

| Area | Local dev | Hosted | Supabase-ready |
|------|-----------|--------|----------------|
| Resident registration (`/join`) | 🟡 | 🔒 | acquisition tables exist |
| Accounts / profiles | 🟡 | 🔒 | 🔒 Auth |
| Business recruitment | 🟡 | partial | partial |
| Directory `/business` | ✅ | ✅ bundled sample | 🔒 repo adapter |
| Town `/cotswolds/*` hubs | ✅ | ✅ fallback | partial businesses |
| Leads enquiry + inbox | ✅ | 🔒 | 🔒 |
| Lead status updates | ✅ (UI added) | 🔒 | 🔒 |
| Community posts + mod | ✅ | 🔒 | 🔒 |
| Comments | ✅ create (local) | 🔒 | spec |
| Reactions / reports | ✅ (local) | browse-only | spec |
| News / events / offers / jobs / property | 🟡 list/detail | empty | 🔒 |
| Admin / moderator | ✅ | disabled (security) | 🔒 |
| Founding programme (50 / 90d) | 🟡 | 🔒 | SQL exists |
| Messaging | ⬜ | ⬜ | spec |
| Notifications | ⬜ | ⬜ | spec |
| Reviews | ⬜ | ⬜ | spec |
| Polls & interest groups | ⬜ | ⬜ | spec |
| Featured advertising | ⬜ | ⬜ | spec |
| Advanced search | ⬜ | ⬜ | spec |
| Business analytics | ⬜ | ⬜ | spec |
| Regional admin | ⬜ role only | ⬜ | spec |
| Fraud / spam | ⬜ | ⬜ | spec |

---

## Phase 3 — UX & geography

| Task | Status |
|------|--------|
| 370 settlements in data + SQL | ✅ |
| 287 indexable town hubs | ✅ |
| Town events/news wired to repos | ✅ (this phase) |
| Full settlement search/filter UI | 🟡 |
| Accessibility pass | ⬜ |
| Journey QA checklist | ⬜ `docs/QA_JOURNEYS.md` (TBD) |

---

## Phase 4 — Backend integration (no registration yet)

| Task | Status |
|------|--------|
| Repository Supabase adapters | 🟡 catalog only |
| Auth integration points | 🟡 documented |
| Storage integration points | ⬜ spec |
| Stripe architecture (test-only) | ⬜ spec in PHASE1 |
| Switch flag without rewrite | 🟡 adapter pattern started |

---

## Phase 5 — Pre-deployment

| Task | Status |
|------|--------|
| CI green on `main` | ✅ after merge |
| E2E tests (Playwright) | ⬜ |
| Security review (hosted) | 🟡 learnings applied |
| Staging Supabase | ⬜ not created |
| Backup / recovery runbook | 🟡 in DEPLOYMENT.md |
| Known limitations doc | ✅ `docs/FEATURE_REGISTER.md` |

---

## Implementation order (next commits)

1. Complete Phase 0 merge to `main`.
2. Implement Supabase adapters per entity (Phase 4) **only in code**, test with local JSON still default.
3. ~~Comments create, reactions UI, community reports~~ (done — see FEATURE_REGISTER).
4. ~~Global search~~ `/search` shipped; refine ranking later.
5. Playwright smoke tests.
6. **Stop before** creating Supabase project until Phase 5 checklist + your approval.