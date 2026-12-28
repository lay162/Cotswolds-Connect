# Stage C3 — browser verification evidence

**Date:** 28 December 2026  
**Standard:** Real browser journeys; screenshots from the running app.  
**Status:** **Formally accepted and closed (28 Dec 2026).** Do not reopen C3 or change accepted behaviour without a new approval.  
**C4+:** Proceed under the C3–C7 programme separately.

## Implementation commits

| Commit | Description |
|--------|-------------|
| `0c8596ae7effdd756be446628dfaffc1f95d1c6c` | C3 features (users directory, hub filters, labels) |
| `82c53e7` / `cb82071` | Initial C3 Playwright + evidence doc |
| `3a631e65b1ff97754747f8e064aa73e8fff38c16` | Pagination seed, final pass tests, `PLAYWRIGHT_E2E` store read, tablet + admin actions |
| `46a1e6e504367264923f8c1af9e27ac4ef0de4a0` | Verification-admin scope enforcement, plan-price UI feedback, Oxfordshire sample case, `c3-verification-pricing.spec.ts` |
| `5310cccbebae05f7bd762c79cbe0654131ee64f0` | Evidence doc commit hash line |

**Formal acceptance (record):** `0c8596a` (C3 features), `3a631e6` (pagination/final pass), `46a1e6e` + `5310ccc` (verification/pricing targeted pass). **Playwright:** `npm run test:e2e:c3` — **20/20 passed** (28 Dec 2026).

## Playwright — commands and results

```bash
npm run test:e2e:c3          # all specs matching tests/e2e/c3-*
npm run test:seed-pagination # seed regression (13 regional businesses > page size 8)
```

**Last run (28 Dec 2026):** `npm run test:e2e:c3` — **20/20 passed** (~56s).

### Spec files and tests

| Test | What it proves |
|------|----------------|
| **c3-admin-verification.spec.ts** | |
| C3.1 | Super `/admin/users` search + role filter |
| C3.2 | Hub search, needs-action, verification labels |
| C3.4 | Regional scope, denied `/admin/users` |
| C3.3 | Approve business application + reload |
| C3.5 | Moderator denied verification (no hub link; `/admin/verification` → access denied) |
| C3.6 | Mobile 390px hub + users |
| **c3-admin-final-pass.spec.ts** | |
| C3-F1 | Regional **pagination** (next/prev, clamp `bizPage=99`, search resets page, refresh, no Oxfordshire on any page) |
| C3-F2 | Super admin page 3 of 3 includes Oxfordshire fixtures + reload |
| C3-F3 | **Tablet 768px** hub, users, filters, no horizontal overflow |
| C3-F4 | UI actions persist after refresh: claim approve (if pending), founding reject, review publish, event/offer/job approve, news publish, community approve, report dismiss |
| C3-F5 | Membership tier “Set tier” on pagination demo business + reload |
| C3-F6 | Audit log search by action prefix (`founding`) after admin actions |
| C3-F7 | Moderator/regional URL denials; super admin verification + users |
| **c3-verification-pricing.spec.ts** *(targeted C3 acceptance pass)* | |
| C3-V1 | Super opens verification dashboard, reviews Lark’s insurance (`admin_review_required`), **Override insurance** → `auto_verified`, **full reload** |
| C3-V2 | Audit log search `verification_admin_override` after override |
| C3-V3 | Regional admin **Override insurance** on Gloucestershire **Cotswold Plumbing** seed case + reload |
| C3-V4 | Regional admin **denied** overriding Oxfordshire **Burford Craft Supplies** case → `/access-denied?reason=verification_scope`; super confirms case unchanged |
| C3-V5 | Moderator **denied** `/admin/verification` (screenshot) |
| C3-P1 | Super **Membership plans**: current price displayed; save dev test **123 pence** → success banner + **£1** after reload; **invalid −5** → error banner, price unchanged; **restore 0** + reload |
| C3-P2 | Audit log search `plan_price_updated` |

### Supporting script tests (executed)

```bash
npm run test:admin-users
npm run test:admin-hub
npm run test:c2-signoff
npm run test:founding-integrity
npm run test:verification-audit   # 23/23
npm run test:regional-security    # PASS
npm run build
```

## Targeted pass — what changed (no scheme / founding rule changes)

1. **Regional scope on verification overrides** — `adminSetCheckOutcome` calls `assertCanAccessVerificationCase`; Oxfordshire sample case `vcase-seed-burford-oxon` on `biz-burford-demo` (isolated demo business).
2. **Gloucestershire regional exercise case** — `vcase-seed-plumbing` insurance check set to `admin_review_required` (sample only).
3. **Membership plan price UX** — `updatePlanPriceAction` redirects with query flags; hub shows **role=alert** / **role=status** messages (invalid pence vs saved).
4. **Playwright** — `tests/e2e/c3-verification-pricing.spec.ts`; restores Free tier to **0 pence** after test.

**Not changed:** verification decision rules, evidence requirements, moderator permissions, founding entitlements, 12-month price protection, 370 settlements.

## Persistence and audit (browser-verified this pass)

| Action | Persistence | Audit action |
|--------|-------------|--------------|
| Super insurance override (Lark’s) | Reload shows `auto_verified` on insurance | `verification_admin_override` (filtered on `/admin/audit`) |
| Regional insurance override (Plumbing) | Reload shows `auto_verified` | Same (log present in store; not re-filtered in a dedicated test) |
| Regional blocked on Burford | Reload as super — still `admin_review_required` | No override logged |
| Plan price 123 pence → restore 0 | Reload shows **Current: £0** | `plan_price_updated` (C3-P2) |
| Invalid plan price | Error banner; reload still **£1** before restore step | No price change / no new successful audit for invalid submit |

## Expanded seed data (pagination)

**Procedure:** `createInitialLocalStore()` appends `paginationDemoBusinesses()` from `lib/platform/local/seed-pagination-demo.ts`:

- **10** extra `isSample: true` Gloucestershire businesses (`biz-page-demo-glos-01` … `10`) so regional scope has **13** businesses (8 + 5 pages).
- **3** extra Oxfordshire samples (`biz-page-demo-oxon-*`) so super admin has **17** businesses (3 pages).

**Does not modify:** founding window/slots, accepted founding records.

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
| `c3-v01` … `c3-v06` | Verification admin targeted pass |
| `c3-p01` … `c3-p04` | Membership plan pricing + audit |

Regenerate: `npm run test:e2e:c3` (overwrites PNGs).

## Routes exercised (browser)

| Route | Roles |
|-------|--------|
| `/admin` | super (incl. membership plan pricing), regional, moderator |
| `/admin/users` | super; regional denied |
| `/admin/verification` | super + regional (override within scope); moderator denied |
| `/admin/audit` | super (`verification_admin_override`, `plan_price_updated`, `founding`) |
| `/admin/analytics` | regional allowed |
| `/access-denied` | unauthorised URLs (`verification_admin`, `verification_scope`, …) |

## Accepted limitations (intentional — retained at closure)

| Item | Status |
|------|--------|
| **User directory role edits** | **Read-only by design** — super search/filter only; no in-app role mutation |
| **Hub “Verify business” / “Revoke verification”** | Separate hub scheme buttons — **not browser-clicked** in C3 Playwright (check-level override exercised on `/admin/verification` instead) |
| **Private evidence file download** | **No browser download journey** in local dev; moderators denied verification admin (C3.5, C3-V5); super sees redacted document metadata only |
| **axe / Lighthouse** | Not run |
| **iPhone vs Android** | Phone 390px + tablet 768px only |
| **Native Capacitor binaries** | Not in C3 scope |
| **Email / Supabase** | Intentionally not implemented |

## Product completion plan

**Stage C3 is formally accepted and closed.** Evidence commits and **20/20** Playwright are recorded above. C4–C7 proceed only with their own evidence passes.