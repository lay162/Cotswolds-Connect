# Stage C4 — business & resident experience evidence

**Date:** 28 December 2026  
**Standard:** Real browser journeys; screenshots from the running app.  
**Status:** **Complete — awaiting your review before C5.**  
**Implementation commit:** `fd5cf6542f99ab54eb5bc7729e837a3616e5a336`  
**Prior stages:** C1–C3 formally accepted. C5+ not started.

## Scope (programme)

| # | Item | Evidence |
|---|------|----------|
| C4.1 | Footer **session-aware** (account link when signed in) | C4.1 Playwright + screenshot |
| C4.2 | **Session rotation** after password change (`sessionEpoch`) | C4.18 browser round-trip + `npm run test:auth-security` |
| C4.3 | **Join** signed-in notice (`/account?notice=already-signed-in`) | C4.2 |
| C4.4 | Resident & business **form journeys**, persistence, roles, validation, responsive | C4.4–C4.17 |
| C4.5 | Dashboard **profile save** feedback + public listing persistence | C4.12 + fix in `saveBusinessProfileAction` |

**Out of scope (unchanged):** Supabase, email delivery, Stripe, deploy, app stores, 370 settlements, verification scheme rules, founding entitlements, C3 admin capabilities.

## Playwright

```bash
npm run test:e2e:c4    # tests/e2e/c4-resident-business.spec.ts
```

**Last run (28 Dec 2026):** **18/18 passed** (~34s).

| Test | What it proves |
|------|----------------|
| C4.1 | Footer shows `Jordan · Account` when resident signed in |
| C4.2 | `/join` → `/account?notice=already-signed-in` + status banner |
| C4.3 | Resident messages inbox empty copy (`No conversations yet.`) |
| C4.4 | Service request **validation** (field-level, not generic only) |
| C4.5 | Service enquiry **success** → **Account → Enquiries** after reload |
| C4.6 | Account **profile save** + reload; name restored after test |
| C4.7 | **Community post** submitted for moderation (success message) |
| C4.8 | **Review** submitted on Lark's Coffee House |
| C4.9 | **Duplicate review** error on Burford (existing seed review) |
| C4.10 | **Message business** → thread in `/account/messages` after reload |
| C4.11 | Resident `/admin` → access denied |
| C4.12 | Business **tagline save** → `profileSaved` banner + public profile text after reload |
| C4.13 | Business **event** save → pending list persists after reload |
| C4.14 | Business **review response** pending moderation (submit if form open, else seed pending state persists) |
| C4.15 | Business **leads inbox** shows C4 enquiry |
| C4.16 | Business owner `/admin` → access denied |
| C4.17 | **390px** service request + account; no horizontal overflow |
| C4.18 | **Password change** success message; sign-in with new password; **restore demo password** |

### Supporting script tests (executed)

```bash
npm run test:journeys           # PASS
npm run test:auth-security      # PASS (sessionEpoch)
npm run test:founding-integrity # PASS
npm run test:verification-audit # PASS
```

**Regression:** `npm run test:e2e:c3` — re-run after C4 code changes (C3 acceptance preserved).

## Implementation notes

1. **`saveBusinessProfileAction`** — Only patch gallery/logo/cover when values are present (seed gallery uses `/images/` paths; HTTP-only filter had been clearing galleries on save). Redirect to `/dashboard?profileSaved=1` with success banner.
2. **No changes** to verification rules, regional boundaries, moderator permissions, or founding programme logic.

## Screenshots

Directory: `/opt/cursor/artifacts/c4-verification/`

| Files | Content |
|-------|---------|
| `c4-01` … `c4-18` | One PNG per test (full-page) |

Regenerate: `npm run test:e2e:c4`.

## Honest limitations

| Item | Notes |
|------|--------|
| **Dashboard reviews empty state** | `EmptyState` implemented; seed business (plumbing) has a published review — empty UI not shown in browser this pass |
| **Offers / jobs / news business submit** | Same action patterns as events; not duplicated in C4 Playwright (covered by `test:journeys` / admin moderation in C2–C3) |
| **Newsletter homepage form** | LOC-05 — audit-only persistence; not in C4 browser pass |
| **Genuine email password reset** | Still design-only (`/forgot-password` audited locally) |
| **Property submit** | LOC-01 deferred |
| **axe / Lighthouse** | C6 scope |

## C3 formal acceptance (record)

Documented in `docs/C3_VERIFICATION_EVIDENCE.md`: commits `0c8596a`, `3a631e6`, `46a1e6e`, `5310ccc`; **20/20** `test:e2e:c3`; hub verify/revoke and private evidence download remain **accepted limitations**; user directory **read-only by design**.