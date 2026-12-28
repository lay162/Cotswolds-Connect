# Stage C4 — business & resident experience evidence

**Date:** 28 December 2026  
**Standard:** Real browser journeys; screenshots from the running app.  
**Status:** **Targeted completion pass complete — awaiting your formal C4 acceptance.**  
**Implementation commits:** `fd5cf6542f99ab54eb5bc7729e837a3616e5a336` (initial C4), `5dcf41d23793b3e1acb6fcc6f51779beff1a6aa4` (targeted completion Playwright)  
**Prior stages:** C1–C3 formally accepted. **C5+ not started.**

## Playwright commands

```bash
npm run test:e2e:c4    # c4-resident-business.spec.ts + c4-targeted-completion.spec.ts
npm run test:e2e:c3    # C3 regression (must stay green)
```

**Last run (28 Dec 2026):**

| Suite | Result |
|-------|--------|
| `npm run test:e2e:c4` | **34/34 passed** (~59s) |
| `npm run test:e2e:c3` | **20/20 passed** (~61s) |

## Spec A — `c4-resident-business.spec.ts` (18 tests)

| Test | What it proves |
|------|----------------|
| C4.1 | Footer `Jordan · Account` when signed in |
| C4.2 | `/join` → `already-signed-in` notice |
| C4.3 | Empty messages inbox |
| C4.4–C4.5 | Service enquiry validation + persistence on **Account → Enquiries** |
| C4.6 | Profile save + restore demo display name |
| C4.7–C4.9 | Community post, review submit, duplicate review error |
| C4.10 | Message business → inbox thread after reload |
| C4.11 / C4.16 | Resident/business denied `/admin` |
| C4.12 | Business tagline + `profileSaved` + public profile |
| C4.13 | Event pending after reload |
| C4.14 | Review response pending moderation |
| C4.15 | Business leads inbox |
| C4.17 | Mobile 390px |
| C4.18 | Password change + restore demo password |

## Spec B — `c4-targeted-completion.spec.ts` (16 tests)

| Test | What it proves |
|------|----------------|
| **Registration & claiming** | |
| C4-C01 | Resident `/join` validation |
| C4-C02 | Full registration → `/account` + reload |
| C4-C03 | Claim **Campden** (unclaimed) → success; **admin #claims** shows pending + evidence after reload |
| C4-C04 | Duplicate pending claim rejected (Burford seed) |
| C4-C04b | Resident `/dashboard/claims` → redirected to `/account` (business-only dashboard route) |
| C4-C05 | Owned listing blocked; linked owner cannot claim another |
| C4-C06 | Business **register interest** on `/for-businesses/recruit` + founding programme copy (50 / 90d / 12m) |
| **Discovery** | |
| C4-C07 | Search: keywords + settlement + category → open business profile |
| C4-C08 | Search on **390px**, no horizontal overflow |
| **Business content** | |
| C4-C09 | **Offer** pending on dashboard; **not** on public `/offers` (no approval bypass) |
| C4-C10 | **Job** pending on dashboard after reload |
| C4-C11 | **News** `/news/submit` → pending in **News moderation** admin after reload |
| **Property** | |
| C4-C12 | `/property` browse only — **no submit** control (LOC-01 not implemented) |
| **Newsletter & founding** | |
| C4-C13 | Homepage newsletter validation + subscribe success (audit log only) |
| C4-C14 | Founding application submit (pending admin review; programme rules unchanged) |
| **Password recovery** | |
| C4-C15 | `/forgot-password` — explicit **no email**; request message + security copy |

## Programme integrity (script regression)

```bash
npm run test:founding-integrity   # PASS — 50 / 90d / 12m rules unchanged
npm run test:verification-audit   # PASS — frozen scheme
npm run test:regional-security    # PASS
npm run audit:geography           # PASS — 370 settlements
npm run test:journeys             # PASS
npm run test:auth-security        # PASS
```

## Implementation notes (C4)

1. **`saveBusinessProfileAction`** — Gallery/logo/cover patch only when provided; `profileSaved` banner (initial C4).
2. **Targeted pass** — Playwright only; no verification scheme, regional permission, or founding entitlement code changes.

## Screenshots

Directory: `/opt/cursor/artifacts/c4-verification/`

| Prefix | Content |
|--------|---------|
| `c4-01` … `c4-18` | Initial C4 pass |
| `c4-c01` … `c4-c15`, `c4-c04b` | Targeted completion pass |

Regenerate: `npm run test:e2e:c4`.

## External dependencies (unchanged)

| Dependency | Behaviour in local product |
|------------|----------------------------|
| **Transactional email** | Password reset records intent only (`C4-C15`); no reset link sent |
| **Newsletter ESP** | Subscribe writes **audit** entry only (`C4-C13`); no list provider |
| **Supabase / Stripe** | Not connected |

## Honest limitations & gaps

| Item | Status |
|------|--------|
| **Resident claim status UI** | Claims submit successfully; **`/dashboard/claims` is business-owner-only** — residents redirected to `/account` (`C4-C04b`). Persistence verified via **admin claims** queue (`C4-C03`). |
| **Property listing submit** | **Not built** (LOC-01) — browse/empty state only (`C4-C12`) |
| **Dashboard reviews empty state** | Component exists; seeded plumbing has published reviews — empty UI not exercised |
| **Newsletter double opt-in / ESP** | Not in scope locally |

## C3 formal acceptance (record)

`docs/C3_VERIFICATION_EVIDENCE.md` — **20/20** `test:e2e:c3`; read-only user directory; hub verify/revoke and private evidence download remain accepted limitations.

**Do not treat C5–C7 as accepted until separately evidenced.**