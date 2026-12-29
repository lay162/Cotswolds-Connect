# Stage C7 — polish, journeys & release preparation evidence

**Date:** 29 December 2026  
**Status:** **Journey verification complete — formal owner acceptance pending.**  
**No Supabase, no Capacitor, no new product scope** beyond honest journey proof and registers.

## Scope

| Item | Evidence |
|------|----------|
| Cross-role **browser journeys** | `tests/e2e/c7-role-journeys.spec.ts` |
| **Outstanding requirements** register | `docs/OUTSTANDING_REQUIREMENTS_REGISTER.md` |
| Consolidated handover (existing) | `docs/PRODUCT_HANDOVER.md` |
| Property submit | **Deferred** LOC-01 — C7-R6 |
| Contact / newsletter / Stripe | Documented external/deferred in register |

## Playwright

```bash
npm run test:e2e:c7
```

**Last run (29 Dec 2026):** **9/9 passed** (~17s).

| Test | Proves |
|------|--------|
| C7-R1 | Search, service enquiry submit, persistence on `/account/enquiries` |
| C7-R2 | Business dashboard, lead inbox, `/admin` denied |
| C7-R3 | Moderator hub; verification admin blocked |
| C7-R4 | Regional scoped hub |
| C7-R5 | Super admin users, verification, audit routes |
| C7-R6 | Property browse-only; forgot-password form (no email) |
| C7-R7 | Sign out clears session |
| C7-R8 | Regional denied `/admin/users` |
| C7-R9 | Mobile resident menu |

## Regression

Full C3–C6 Playwright suites green with this commit; `npm run test:journeys` and CI script matrix unchanged in intent.

## Limitations

- C7 does not duplicate every C4 case; combines smoke + gap closure.
- “Polish” does not mean production legal copy or account deletion (Phase A).