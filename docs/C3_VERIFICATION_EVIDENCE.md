# Stage C3 — browser verification evidence

**Date:** 28 December 2026  
**Standard:** Real browser journeys only (no documentation-only sign-off).  
**Implementation baseline:** `0c8596ae7effdd756be446628dfaffc1f95d1c6c` (admin users, hub filters, labels).

## Status summary

| Area | Status |
|------|--------|
| Super-admin user directory | **Fully implemented and browser-tested** |
| Hub search + needs-action filter | **Browser-tested** |
| Hub business pagination (prev/next) | **Implemented** — not browser-tested (seed has ≤8 businesses) |
| Human verification status labels | **Browser-tested** in hub table |
| Regional scope + denied `/admin/users` | **Browser-tested** |
| Moderator hub + denied `/admin/verification` | **Browser-tested** |
| Admin approve application (UI persist) | **Browser-tested** (reload retains lower count) |
| Mobile 390×844 admin hub + users | **Browser-tested** (screenshots) |

**C3 is not signed off by you yet** — this file is evidence for your review.  
**C4–C7** remain **implemented but not verified** to this standard (see `docs/PRODUCT_HANDOVER.md`).

---

## Playwright: command and result

```bash
npm run test:e2e:c3
```

**Last run (28 Dec 2026):** **6/6 passed** (~19s, fresh seed via Playwright `webServer`).

| Test | Journey |
|------|---------|
| C3.1 | Super admin → `/admin/users` → search email → role filter business owner |
| C3.2 | Super admin → hub search “Cotswold Plumbing” → needs-action-only URL |
| C3.4 | Regional admin → Oxfordshire names absent → `/admin/users` → access denied |
| C3.3 | Super admin → approve first business application → reload → count unchanged |
| C3.5 | Moderator → no Verification nav → `/admin/verification` denied |
| C3.6 | Mobile viewport → hub filters + users directory |

Spec: `tests/e2e/c3-admin-verification.spec.ts`

---

## Screenshots (running application)

Captured automatically under `/opt/cursor/artifacts/c3-verification/`:

| File | What it shows |
|------|----------------|
| `c3-01-users-directory-full.png` | `/admin/users` full directory |
| `c3-02-users-search-filtered.png` | User search by email |
| `c3-03-users-role-business-owner.png` | Role filter business owner |
| `c3-04-admin-hub-default.png` | Super admin hub + attention summary |
| `c3-05-hub-search-business.png` | Hub search scoped to plumbing business |
| `c3-06-hub-needs-action-only.png` | Needs-action-only filter |
| `c3-07-application-approved-persists.png` | After approve + reload |
| `c3-08-regional-gloucestershire-scope.png` | Regional scoped hub |
| `c3-09-regional-denied-users.png` | Regional denied user directory |
| `c3-10-moderator-hub.png` | Moderator hub |
| `c3-11-moderator-denied-verification.png` | Moderator denied verification |
| `c3-12-mobile-admin-hub.png` | Mobile admin hub |
| `c3-13-mobile-users-directory.png` | Mobile users directory |

---

## Supporting non-browser tests

```bash
npm run test:admin-users    # PASS — listUsersForAdmin strips password hashes
npm run test:admin-hub      # PASS — regional scope + queues
npm run test:c2-signoff     # PASS — attention counts vs actionable rows
```

---

## Routes verified in browser

| Route | Roles exercised |
|-------|-----------------|
| `/admin` | super_admin, regional_admin, moderator |
| `/admin/users` | super_admin only |
| `/admin/verification` | super_admin (allowed), moderator (denied) |
| `/access-denied` | regional on users URL |

---

## Known C3 gaps (honest)

1. **Business pagination UI** — code exists (`bizPage`, prev/next) but Playwright does not exercise it until seed has >8 scoped businesses or a dedicated fixture.  
2. **Tablet viewport** — not yet in C3 suite (desktop + 390px mobile only).  
3. **Every admin queue action** (founding accept, tier change, revoke) — covered by `test:admin-hub` / C2 smoke, not all re-run in C3-only spec this pass.

---

## Commit for verification artefacts

Record the git commit that adds this spec + screenshots workflow when pushed (see `git log` on `main` after merge).