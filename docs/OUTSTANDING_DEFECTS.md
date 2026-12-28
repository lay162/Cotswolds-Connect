# Outstanding defects & limitations register

**Last updated:** 28 December 2026 (baseline reconciliation after audit **`b49b839`**).  
**Related:** `docs/FINAL_PLATFORM_AUDIT.md`, `docs/FEATURE_REGISTER.md`, `docs/AUDIT_BASELINE_RECONCILIATION.md`, `docs/LOCAL_JSON_BACKUP.md`.

Prioritised for **local JSON completion** vs **production launch**. Status: **Open** | **Mitigated** | **Accepted** | **Closed**.

---

## P0 — Block production public launch

| ID | Item | Status | Notes |
|----|------|--------|-------|
| PROD-01 | No production database or Supabase Auth | **Open** | **E** — spec + SQL only |
| PROD-02 | No transactional email / SMS | **Open** | **E** — enquiries and auth need delivery |
| PROD-03 | No Stripe / membership billing | **Open** | **E** |
| PROD-04 | Hosted site is browse-only without `ALLOW_LOCAL_DATABASE` | **Accepted** | Middleware blocks `/account`, `/dashboard`, `/admin` |
| PROD-05 | Durable media storage (not hotlinked Unsplash) | **Open** | **E** — optimizer SSRF blocks some hosts in restricted networks |

---

## P1 — Local stage hardening

| ID | Item | Status | Notes |
|----|------|--------|-------|
| LOC-01 | Property listing submit/moderate workflow | **Open** | **D** — read/search seed only |
| LOC-02 | Membership tier self-serve | **Open** | **D** |
| LOC-03 | Playwright (or equivalent) browser E2E in CI | **Open** | Smoke done manually / subagent |
| LOC-04 | `cacheComponents` dev warnings (`Date.now`, `searchParams`) | **Open** | Dev console noise only |
| LOC-05 | Newsletter subscriber persistence | **Open** | Audit log only (**C**) |
| LOC-06 | Formal accessibility audit (axe / keyboard on admin tables) | **Open** |

---

## P2 — Product / polish

| ID | Item | Status | Notes |
|----|------|--------|-------|
| POL-01 | Community polls / groups | **Open** | **D** |
| POL-02 | `/places` hub mostly static cards | **Accepted** | **C** |
| POL-03 | Decorative `alt=""` on listing images | **Open** | **B** a11y |
| POL-04 | Seed/sample volume vs production content | **Accepted** | Labelled `isSample` |
| POL-05 | `store.json` backup / recovery runbook | **Closed (documented)** | `docs/LOCAL_JSON_BACKUP.md` |

---

## Closed / mitigated this audit

| ID | Item | Status | Notes |
|----|------|--------|-------|
| FIX-01 | Homepage nested `<a>` hydration | **Closed** | `97f6db8` |
| FIX-02 | Header always showed Sign in when session active | **Closed** | This audit — `SiteHeaderWithSession` |
| FIX-03 | Flaky last-character session tamper test | **Closed** | Payload tamper assertion |
| FIX-04 | Legacy audit missing `regionSlug` | **Mitigated** | `3da5638` backfill |
| FIX-05 | Dev listing images via optimizer SSRF | **Mitigated** | `images.unoptimized` in development |
| FIX-06 | `test:schemas` not in CI | **Closed** | `.github/workflows/ci.yml` step “Acquisition schema validation” — see reconciliation §1 |
| FIX-07 | CI lint error (`prefer-const`) | **Closed** | `97f6db8` |

---

## Security watchlist (monitored, no change to verification scheme)

| ID | Item | Status |
|----|------|--------|
| SEC-01 | Regional scope from store entity IDs, not query params | **Mitigated** — `test:regional-security` |
| SEC-02 | Public catalog redaction | **Mitigated** — `test:verification-audit` |
| SEC-03 | Founding price protection on tier change | **Mitigated** — `test:founding-integrity` |
| SEC-04 | Moderators nationally scoped | **Accepted** |