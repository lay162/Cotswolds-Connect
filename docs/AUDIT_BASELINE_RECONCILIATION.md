# Audit baseline reconciliation

**Purpose:** Agreed documentation baseline after comprehensive audit **`b49b839`**, before production infrastructure design.  
**Date:** 28 December 2026  
**Scope:** Documentation accuracy only — **no** new features, **no** external services, **verification scheme frozen**.

**Authoritative audit:** `docs/FINAL_PLATFORM_AUDIT.md`  
**Defect register:** `docs/OUTSTANDING_DEFECTS.md`  
**Local data ops:** `docs/LOCAL_JSON_BACKUP.md`

---

## 1. `test:schemas` and GitHub Actions CI

### Finding

**`npm run test:schemas` is included in CI.** There is no remaining “manual only” gap in the workflow.

| Source | Claim | Verified |
|--------|--------|----------|
| `.github/workflows/ci.yml` | Step **“Acquisition schema validation”** runs `npm run test:schemas` | **Yes** (lines 33–34) |
| `docs/FEATURE_REGISTER.md` | Previously said “manual / add to CI” under test list | **Stale** — corrected in this reconciliation |
| `docs/FINAL_PLATFORM_AUDIT.md` | “`test:schemas` in CI” | **Accurate** |
| `docs/OUTSTANDING_DEFECTS.md` FIX-06 | Closed — added to workflow | **Accurate** |

### CI job order (canonical)

1. `npm ci`
2. `npm run audit:geography`
3. `npm run lint` (0 errors required)
4. **`npm run test:schemas`**
5. `node scripts/ci-prepare-local-store.mjs`
6. `test:local` … `test:verification-audit` (full matrix — see `ci.yml`)
7. `npm run build`

**Note:** Schema validation runs **before** local store preparation because it validates acquisition/schema primitives, not `store.json` contents.

---

## 2. Closed / mitigated defects — verification

Each item was re-checked in the repository at reconciliation time (no code changes required).

| ID | Status | Verification |
|----|--------|----------------|
| **FIX-01** | **Closed** | `ContentCard` uses a single `LinkButton` in the card footer — no outer `<Link>` wrapping cards (`components/home/home-sections.tsx`). |
| **FIX-02** | **Closed** | `SiteHeaderWithSession` passes `sessionUser` from `getCurrentUser()` (`app/(site)/layout.tsx`); `SiteHeader` shows Account when `sessionUser` is set (`components/layout/site-header.tsx`). |
| **FIX-03** | **Closed** | Tamper test mutates payload base64, keeps original signature (`scripts/test-auth-security.ts` lines 42–45). |
| **FIX-04** | **Mitigated** | `backfillAuditLogRegionSlugs` on load/update/reset (`lib/platform/local/store.ts`); covered by `test:regional-security`. Historical rows without resolvable geo may still lack `regionSlug` — accepted. |
| **FIX-05** | **Mitigated** | `images.unoptimized: process.env.NODE_ENV === "development"` (`next.config.ts`). Production builds still use the optimizer — **PROD-05** remains. |
| **FIX-06** | **Closed** | `.github/workflows/ci.yml` step present (see §1). |
| **FIX-07** | **Closed** | `npm run lint` — **0 errors** (warnings only) at reconciliation. |

---

## 3. Outstanding LOC and POL — confirmed status

Re-verified against routes, actions, and tests (unchanged since `b49b839`).

### P1 — Local stage (`LOC-*`)

| ID | Documented status | Confirmed | Evidence |
|----|-------------------|-----------|----------|
| **LOC-01** | Open — property submit/moderate **D** | **Open** | Read routes only (`app/(site)/property/*`); no `submitProperty*` in `app/actions/*` (jobs/news/offers/events have submit actions). |
| **LOC-02** | Open — membership self-serve **D** | **Open** | Tier changes via admin (`app/actions/admin.ts`, `membershipCode` on admin business row); no business self-serve checkout or upgrade flow. |
| **LOC-03** | Open — browser E2E in CI | **Open** | No Playwright (or equivalent) in `.github/workflows/ci.yml`. |
| **LOC-04** | Open — `cacheComponents` dev warnings | **Open** | Dev-only noise; no functional block in tests/build. |
| **LOC-05** | Open — newsletter persistence | **Open** | Local mode: `subscribeNewsletter` → `logAudit` only (`app/actions/newsletter.ts`); not a subscriber table in JSON store. |
| **LOC-06** | Open — formal a11y audit | **Open** | No axe/Lighthouse gate in CI; spot-check **B** in platform audit. |

### P2 — Polish (`POL-*`)

| ID | Documented status | Confirmed | Evidence |
|----|-------------------|-----------|----------|
| **POL-01** | Open — polls/groups **D** | **Open** | No community poll/group routes or repos. |
| **POL-02** | Accepted — static `/places` cards | **Accepted** | Intentional thin hub (**C**). |
| **POL-03** | Open — decorative `alt=""` | **Open** | Listing imagery pattern unchanged. |
| **POL-04** | Accepted — sample volume | **Accepted** | `isSample` badges in UI. |
| **POL-05** | Open — backup runbook | **Closed (documented)** | Requirements in `docs/LOCAL_JSON_BACKUP.md` (this reconciliation). |

---

## 4. Launch essential vs optional

**Intended launch** (from `docs/PRODUCT_STRATEGY.md`): full Cotswolds geography, resident + business acquisition, founding programme (manual payments), marketplace listings (business directory, jobs, offers, events, news, community), moderation and regional admin, frozen verification scheme.

Legend: **Essential** = required for that launch positioning. **Infra** = handled in production infrastructure phase, not local JSON. **Optional** = can ship after public launch or stay accepted as-is.

### P0 — Production blockers

| ID | Essential for launch? | Notes |
|----|------------------------|-------|
| **PROD-01** | **Essential (Infra)** | PostgreSQL + Supabase Auth (or equivalent) — no public writable JSON. |
| **PROD-02** | **Essential (Infra)** | Transactional email at minimum (auth, enquiries, notifications users expect). SMS optional. |
| **PROD-03** | **Conditional** | **Essential** if launch includes self-serve paid membership checkout. **Optional** if founding/onboarding stays admin-managed and prices are “contact us” until Stripe go-live (`PRODUCT_STRATEGY` Stage 4). |
| **PROD-04** | **Essential (Infra)** | Enable authenticated routes on hosted env with real DB (replaces browse-only default). |
| **PROD-05** | **Essential (Infra)** | Owned or bucket-hosted media URLs; do not rely on hotlinked third-party CDNs in production `next/image`. |

### LOC / POL — local stage gaps

| ID | Essential for launch? | Notes |
|----|------------------------|-------|
| **LOC-01** | **Optional** | Property **browse** works; submit workflow only if property is a launch marketing pillar (not stated as day-one in strategy). |
| **LOC-02** | **Conditional** | **Essential** only with self-serve paid tiers at launch; otherwise admin assignment is enough. |
| **LOC-03** | **Recommended** | Not a launch functional blocker; strongly advised **during** infra migration to catch UI regressions. |
| **LOC-04** | **Optional** | Developer experience only. |
| **LOC-05** | **Infra (with PROD-01)** | Real newsletter list belongs in DB (`newsletter_consents` in acquisition path), not local audit log — not a separate JSON feature. |
| **LOC-06** | **Recommended** | Fix WCAG **blockers** before launch; full audit optional. |
| **POL-01** | **Optional** | Not in agreed P0–P3 scope. |
| **POL-02** | **Optional** | Accepted thin slice. |
| **POL-03** | **Recommended** | Improve listing `alt` text before launch for a11y polish, not a functional blocker. |
| **POL-04** | **Optional** | Replaced by real content at launch. |
| **POL-05** | **Essential (process)** | Documented — operators must back up before risky work until DB migration. |

---

## 5. Recommended order — remaining local-stage gaps

Complete **before or in parallel with** infrastructure design where noted. Do **not** treat this as a substitute for **PROD-01–05**.

| Order | Item | Rationale |
|-------|------|-----------|
| **1** | **POL-05** — backup/runbook | **Done** — `docs/LOCAL_JSON_BACKUP.md`. Protects dev/QA data during migration spike. |
| **2** | **LOC-03** — minimal Playwright smoke in CI | Locks public home, login, one admin route, one business journey; cheap guard during refactors. |
| **3** | **LOC-06** — axe (or similar) on public + account | Address critical violations only; documents known gaps. |
| **4** | **POL-03** — listing `alt` pass | Low-risk a11y win. |
| **5** | **LOC-01** | **Only if** launch scope adds property submissions. |
| **6** | **LOC-02** | **Only if** launch scope adds self-serve membership purchase/upgrade. |
| **7** | **LOC-04** | When touching Next cache/`searchParams` anyway. |

**Infrastructure work (separate track, not “local gaps”):** PROD-01 → PROD-02 + PROD-05 in parallel → PROD-04 cutover → PROD-03 when commercial checkout is required → retire writable JSON on any public host.

---

## 6. Local JSON backup and recovery

**Canonical requirements:** `docs/LOCAL_JSON_BACKUP.md`

Summary for baseline agreement:

- **Single source of truth locally:** `data/local/store.json` (gitignored).
- **Recovery from empty/missing file:** First dev run or `node scripts/ci-prepare-local-store.mjs` regenerates from `createInitialLocalStore()` seed — **loses custom local data**.
- **Backup obligation:** Copy `store.json` before schema experiments, bulk admin actions, or migration script trials.
- **CI:** Ephemeral regenerated store each run — not a backup of developer machines.
- **Production:** Must **not** use writable `store.json`; migration export is a one-time bridge (`docs/LOCAL_JSON_MIGRATION.md`).

---

## 7. Agreement statement

With this reconciliation committed on `main`:

1. **`b49b839`** comprehensive platform audit remains the behavioural baseline.  
2. **CI documentation** matches `.github/workflows/ci.yml`, including **`test:schemas`**.  
3. **Closed defects FIX-01–FIX-07** are verified as documented (mitigations remain mitigations).  
4. **LOC/POL** statuses match the codebase; **POL-05** is closed as **documented process**.  
5. **Launch essentials** are **PROD-01, 02, 04, 05** plus **conditional PROD-03 / LOC-02**; remaining LOC/POL items are optional or infra-bound unless explicitly added to launch scope.  
6. **Business Verification Scheme** stays frozen — no scheme changes in this reconciliation.

**Next step (approved):** Production infrastructure design — see:

- `docs/PRODUCTION_ARCHITECTURE_PROPOSAL.md`
- `docs/PRODUCTION_MIGRATION_PLAN.md`
- `docs/PRODUCTION_SECURITY_REQUIREMENTS.md`

No service connection until implementation stages are explicitly approved.