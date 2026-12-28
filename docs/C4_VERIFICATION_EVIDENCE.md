# Stage C4 — business & resident experience evidence

**Date:** 28 December 2026  
**Standard:** Real browser journeys; screenshots from the running app.  
**Status:** **Formally accepted and closed (28 Dec 2026).** Do not reopen C4 without new approval.  
**Owner acceptance:** Recorded from the owner message that opened with **“C4 FORMAL ACCEPTANCE”** (28 Dec 2026), authorising closure before C5 — not inferred from this evidence file alone.  
**Implementation commits:** `fd5cf6542f99ab54eb5bc7729e837a3616e5a336` (initial C4), `5dcf41d23793b3e1acb6fcc6f51779beff1a6aa4` (targeted completion Playwright), `073ec8b5cdc79c55b986d63fcf0e5896d2d8d118` (evidence hash)  
**Prior stages:** C1–C3 formally accepted. **C5+ proceed separately.**

## Formal acceptance record

| Check | Result |
|-------|--------|
| `npm run test:e2e:c4` | **34/34 passed** |
| `npm run test:e2e:c3` (regression) | **20/20 passed** |
| `npm run test:founding-integrity` | PASS |
| `npm run test:verification-audit` | PASS |
| `npm run test:regional-security` | PASS |
| `npm run audit:geography` | PASS (**370** settlements) |
| C1–C3 functionality | Unchanged; not reopened |

## Playwright commands

```bash
npm run test:e2e:c4    # c4-resident-business.spec.ts + c4-targeted-completion.spec.ts
```

## Coverage summary (34 tests — all passed)

| Area | Tests |
|------|--------|
| **Core resident/business UX** | C4.1–C4.18 (`c4-resident-business.spec.ts`) — footer, join notice, enquiries, profile, community, reviews, messages, admin denials, business profile/event/reviews/leads, mobile service form, password change |
| **Registration & claiming** | C4-C01–C4-C05, C4-C04b — `/join`, Campden claim + admin persistence, duplicate claim, permissions, business interest |
| **Discovery & search** | C4-C07, C4-C08 |
| **Business submissions** | C4-C09 offers, C4-C10 jobs, C4-C11 news (pending; no public bypass) |
| **Property** | **No submit workflow** — C4-C12 browse only (LOC-01) |
| **Newsletter** | C4-C13 — validation + success; **audit only** |
| **Membership & founding** | C4-C06, C4-C14 — programme copy (50 / 90d / 12m); applications pending admin |
| **Password recovery** | C4-C15 — no automated email; honest security copy |

## Accepted limitations (retained at closure)

| Item | Status |
|------|--------|
| **Property listing submit** | **Not implemented** |
| **Resident claim-status UI** | No resident-facing claims list — `/dashboard/claims` is business-dashboard only (`C4-C04b`); status via admin queue |
| **External email** | Password reset and newsletter — no transactional provider |
| **Supabase / Stripe** | Not connected |

## External dependencies (unchanged)

Transactional **email**, **newsletter ESP**, **Supabase**, **Stripe** — paused per programme.

## Screenshots

`/opt/cursor/artifacts/c4-verification/` — `c4-01` … `c4-18`, `c4-c01` … `c4-c15`, `c4-c04b`.

## C3 cross-reference

See `docs/C3_VERIFICATION_EVIDENCE.md` — formal C3 closure; hub verify/revoke and private evidence download remain accepted C3 limitations.