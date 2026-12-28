# Cotswolds Connect — development roadmap

**Canonical repo:** [lay162/Cotswolds-Connect](https://github.com/lay162/Cotswolds-Connect)  
**Single app:** one responsive Next.js site (desktop, tablet, mobile).  
**Runtime:** **local JSON** (`data/local/store.json`) for all active development — **no Supabase connection**.

> **Current priority (Dec 2026):** **Product completion** — `docs/PRODUCT_COMPLETION_PLAN.md`  
> **Production infrastructure:** **PAUSED** — design docs kept for future work (`docs/PRODUCTION_*.md`, `docs/DECISIONS.md` provisional). Do not create Supabase projects or paid services until product sign-off in completion plan §9.  
> **Verification scheme:** frozen — `docs/VERIFICATION_FREEZE.md`

Legend: ✅ Done · 🟡 Partial · ⬜ Not started · ⏸ Paused · 🔒 Blocked on external infra

---

## Phase 0 — Secure and organise ✅

| Task | Status |
|------|--------|
| GitHub `main` canonical | ✅ `docs/CANONICAL_REPO.md` |
| CI: build, lint, geography, local tests | ✅ `.github/workflows/ci.yml` |
| Local JSON preserved | ✅ `usesLocalDatabase()` unchanged |
| Deployment / rollback docs | ✅ `docs/DEPLOYMENT.md` |
| Environment variables | ✅ `docs/ENVIRONMENT.md` |
| Audit baseline | ✅ `FINAL_PLATFORM_AUDIT`, `AUDIT_BASELINE_RECONCILIATION` |

---

## Phase 1 — Production infrastructure design ⏸ PAUSED

Design complete and stored; **not implementing** until `PRODUCT_COMPLETION_PLAN.md` §9 gate.

| Task | Status |
|------|--------|
| Architecture / migration / security proposals | ✅ `docs/PRODUCTION_ARCHITECTURE_PROPOSAL.md`, etc. |
| Provisional decisions (not approved) | ✅ `docs/DECISIONS.md` |
| Decision review guide | ✅ `docs/PRODUCTION_DECISION_REVIEW.md` |
| Supabase project / migration / paid services | ⏸ **Paused** |

---

## Phase 2 — Platform functionality (local JSON) 🟡 ACTIVE FOCUS

Aligns with P0–P3 milestones plus completion plan stages **C1–C7**.

| Area | Local dev | Notes |
|------|-----------|--------|
| Resident registration (`/join`) | 🟡 | No password recovery (C1) |
| Login / sessions | 🟡 | `test:auth-security`; recovery missing |
| Accounts / profiles | 🟡 | No password change |
| Business recruitment / founding | ✅ | Integrity tests |
| Directory `/business`, town hubs | 🟡 | Broken seed images (C1) |
| Leads + inbox | ✅ | Journeys + browser |
| Community + moderation | ✅ | Validation UX (C2) |
| News / events / offers / jobs | ✅ | Journeys |
| Property | 🟡 read only | Submit deferred (LOC-01) |
| Messaging + notifications | ✅ | |
| Reviews + responses | ✅ | |
| Global search | ✅ | `test:search` |
| Admin / super admin hub | 🟡 | Moderation UI rarely exercised with seed |
| Regional admin + audit + analytics | ✅ | Automated regional tests |
| Moderator | 🟡 | Verification admin route gap (C2) |
| Verification (frozen) | 🟡 | Dashboard hydration defect (C1) |
| Membership self-serve | ⬜ | Admin assign only (LOC-02) |
| Newsletter persistence | 🟡 | Audit only (LOC-05) |
| Polls & groups | ⬜ | POL-01 |

---

## Phase 3 — UX, QA & journeys 🟡 ACTIVE

| Task | Status |
|------|--------|
| 370 settlements | ✅ |
| Town hubs wired to repos | ✅ |
| Journey checklist | 🟡 `docs/PLATFORM_JOURNEY_CHECKLIST.md` — execute in C3 |
| Browser/E2E confidence | 🟡 First audit in `PRODUCT_COMPLETION_PLAN.md` |
| Playwright in CI | ⬜ LOC-03 (Stage C6) |
| Accessibility pass | ⬜ LOC-06 (Stage C6) |
| Product completion plan | ✅ `docs/PRODUCT_COMPLETION_PLAN.md` |

---

## Phase 4 — Backend integration ⏸ PAUSED

Repository adapters and SQL remain **future work** after product sign-off. Local JSON stays default.

| Task | Status |
|------|--------|
| SQL migrations in repo | ✅ review only |
| Supabase adapters in app | ⬜ |
| Connect Supabase | ⏸ |

---

## Phase 5 — Pre-deployment ⏸ PAUSED

Blocked until product completion + explicit infra approval.

| Task | Status |
|------|--------|
| Staging Supabase | ⏸ |
| Production cutover | ⏸ |
| E2E on staging | ⏸ |

---

## Implementation order (now)

1. **You approve** `PRODUCT_COMPLETION_PLAN.md` stages (start with **C1**).  
2. Implement one stage at a time on `main`; update FEATURE_REGISTER and checklist.  
3. Do **not** start Supabase, migration scripts against live DB, or paid ESP/Stripe.  
4. When §9 completion gate is met, resume Phase 1 implementation per `DECISIONS.md` approvals.

**Historical / stale:** `docs/PLATFORM_FUNCTIONALITY_AUDIT.md` predates P3 — prefer FEATURE_REGISTER + PRODUCT_COMPLETION_PLAN.