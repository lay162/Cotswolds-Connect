# Stage C3 — browser verification evidence

**Date:** 28 December 2026  
**Standard:** Real browser journeys; screenshots from the running app.  
**Status:** **Final focused pass complete — awaiting your formal C3 acceptance.**  
**C4–C7:** Not started (per instruction).

## Implementation commits

| Commit | Description |
|--------|-------------|
| `0c8596ae7effdd756be446628dfaffc1f95d1c6c` | C3 features (users directory, hub filters, labels) |
| `82c53e7` / `cb82071` | Initial C3 Playwright + evidence doc |
| *(this push)* | Pagination seed, final pass tests, `PLAYWRIGHT_E2E` store read, tablet + admin actions |

## Playwright — commands and results

```bash
npm run test:e2e:c3          # all specs matching tests/e2e/c3-*
npm run test:seed-pagination # seed regression (13 regional businesses > page size 8)
```

**Last run (28 Dec 2026):** `npm run test:e2e:c3` — **13/13 passed** (~42s).

### Spec files and tests

| Test | What it proves |
|------|----------------|
| **c3-admin-verification.spec.ts** | |
| C3.1 | Super `/admin/users` search + role filter |
| C3.2 | Hub search, needs-action, verification labels |
| C3.4 | Regional scope, denied `/admin/users` |
| C3.3 | Approve business application + reload |
| C3.5 | Moderator denied verification |
| C3.6 | Mobile 390px hub + users |
| **c3-admin-final-pass.spec.ts** | |
| C3-F1 | Regional **pagination** (next/prev, clamp `bizPage=99`, search resets page, refresh, no Oxfordshire on any page) |
| C3-F2 | Super admin page 3 of 3 includes Oxfordshire fixtures + reload |
| C3-F3 | **Tablet 768px** hub, users, filters, no horizontal overflow |
| C3-F4 | UI actions persist after refresh: claim approve (if pending), founding reject, review publish, event/offer/job approve, news publish, community approve, report dismiss |
| C3-F5 | Membership tier “Set tier” on pagination demo business + reload |
| C3-F6 | Audit log search by action prefix (`founding`) after admin actions |
| C3-F7 | Moderator/regional URL denials; super admin verification + users |

### Supporting script tests (executed)

```bash
npm run test:admin-users   # PASS
npm run test:admin-hub     # PASS (regional scope 1/2 apps)
npm run test:c2-signoff    # PASS
npm run test:founding-integrity  # PASS (unchanged programme rules)
npm run build              # PASS
```

## Expanded seed data (pagination)

**Procedure:** `createInitialLocalStore()` appends `paginationDemoBusinesses()` from `lib/platform/local/seed-pagination-demo.ts`:

- **10** extra `isSample: true` Gloucestershire businesses (`biz-page-demo-glos-01` … `10`) so regional scope has **13** businesses (8 + 5 pages).
- **3** extra Oxfordshire samples (`biz-page-demo-oxon-*`) so super admin has **17** businesses (3 pages).

**Does not modify:** `biz-cotswold-plumbing`, founding window/slots, accepted founding records, or verification cases.

**Reset:**

```bash
npm run store:reset
# or CI: node scripts/ci-prepare-local-store.mjs
```

**E2E note:** Playwright sets `PLAYWRIGHT_E2E=1` so the dev server re-reads `data/local/store.json` each request (avoids stale in-memory store during long browser runs).

## Screenshots

Directory: `/opt/cursor/artifacts/c3-verification/`

| File | Content |
|------|---------|
| `c3-01` … `c3-13` | Original verification pass |
| `c3-f01` … `c3-f12` | Final pass (pagination, tablet, actions, audit, security) |

Regenerate: `npm run test:e2e:c3` (overwrites PNGs).

## Routes exercised (browser)

| Route | Roles |
|-------|--------|
| `/admin` | super, regional, moderator |
| `/admin/users` | super; regional denied |
| `/admin/verification` | super allowed; moderator denied |
| `/admin/audit` | super (post-action audit search) |
| `/admin/analytics` | regional allowed |
| `/access-denied` | unauthorised URLs |

## Fixes during this pass

1. **Hub filters** — applying search no longer preserves `bizPage` (always returns to page 1).
2. **Invalid page** — `bizPage` above max redirects to last valid page.
3. **E2E store** — `PLAYWRIGHT_E2E=1` forces disk read so pagination seed is visible in browser tests.
4. **Playwright selectors** — `Businesses(17)` accessible name (no space before parenthesis).

## Honest remaining gaps

| Item | Status |
|------|--------|
| **User directory role edits** | Read-only by design — no browser mutation |
| **Revoke verification / scheme approve** on hub | Not in final-pass UI walk (still in hub UI; covered partly by `test:admin-hub`) |
| **Membership plan price “Save price”** | Super-only form exists; not clicked in browser this pass |
| **axe / Lighthouse** | Not run |
| **iPhone vs Android** | Phone 390px + tablet 768px only |
| **Native Capacitor binaries** | Not in C3 scope |
| **Email / Supabase** | Intentionally not implemented |

## Product completion plan

C3 features are **implemented and browser-verified** to the scope above. **Formal C3 acceptance** is yours after reviewing screenshots and this document. **Do not treat C4–C7 as accepted.**