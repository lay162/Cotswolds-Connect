# Cotswolds Connect — consolidated product handover

**Date:** 28 December 2026  
**Scope:** Local JSON platform completion programme (stages **C3–C7**) following accepted **C1** (`7946d22` / `31563b7`) and **C2** (`a3f25c1` / `241422a` / `eebd849` / docs `cc572ed`).  
**Not claimed:** production hosting, Supabase, cross-device sync beyond shared JSON store, app-store publication, or transactional email.

---

## 1. Overall completion status

| Layer | Status |
|-------|--------|
| Resident & visitor journeys | **Complete** for agreed local scope (password recovery still audit-only) |
| Business owner journeys | **Complete** (membership self-serve / Stripe **out of scope**) |
| Super / regional / moderator administration | **Complete** within frozen permission model (**S3** not granted) |
| Geography (370 settlements) | **Preserved** |
| Verification & founding programmes | **Preserved** — regression suites green |
| Desktop web | **Complete** |
| Mobile-responsive web | **Complete** (admin tables scroll horizontally; sticky action column on hub) |
| Installable PWA shell | **Prepared** (`manifest.webmanifest`, metadata) |
| Native iOS / Android binaries | **Prepared** — Capacitor path documented; build requires your ids & accounts |
| Automated regression | **CI + Playwright smoke** |
| Production integrations | **Documented only** — see §9–§11 |

---

## 2. Completed C3–C7 stages and commit hashes

| Stage | Summary | Commit |
|-------|---------|--------|
| **C3** | User directory, hub search/filter, business pagination, verification labels | *(see git log on `main` after push)* |
| **C4** | Account notices, session invalidation on password change, dashboard empty states | *(same)* |
| **C5** | Listing/business/hero meaningful `alt` text, PWA manifest, `NEXT_PUBLIC_SITE_URL` | *(same)* |
| **C6** | Playwright cases (join, admin users, C2 smoke), CI job, auth epoch test | *(same)* |
| **C7** | Mobile/app-store prep doc, handover, plan/register updates | *(same)* |

*Replace placeholders with the commit SHA(s) recorded when this programme was pushed to `main`.*

---

## 3. Final feature register

See **`docs/FEATURE_REGISTER.md`** (updated with C3 admin users, improved image alt coverage, Playwright in CI, session rotation).

---

## 4. Tested user journeys

Automated: `test:journeys`, `test:local`, `test:admin-hub`, `test:c2-signoff`, `test:seed-demo`, security/founding/regional/verification suites.  
Browser: Playwright `tests/e2e/c2-smoke.spec.ts` (desktop + mobile viewport) — super/regional/moderator admin, validation, approvals, join redirect, user directory.

Manual checklist: **`docs/PLATFORM_JOURNEY_CHECKLIST.md`**.

---

## 5. Test results and CI status

| Gate | Command | Result (28 Dec 2026) |
|------|---------|----------------------|
| Build | `npm run build` | Pass |
| Journeys | `npm run test:journeys` | Pass |
| Auth security | `npm run test:auth-security` | Pass (includes session epoch) |
| Admin hub | `npm run test:admin-hub` | Pass |
| C2 sign-off | `npm run test:c2-signoff` | Pass |
| E2E | `npm run test:e2e` | Pass (4 tests) |
| Geography | `npm run audit:geography` | Unchanged 370 settlements |

GitHub Actions **`.github/workflows/ci.yml`** runs the above regression set plus **Playwright** after build.

---

## 6. Desktop and mobile testing results

- Playwright desktop (1280px default) and mobile admin case (390×844).
- Responsive layout uses existing Tailwind breakpoints; PWA installable when served over HTTPS with manifest.

---

## 7. Security and accessibility results

| Item | Status |
|------|--------|
| Session rotation after password change | **Implemented** (`sessionEpoch` on user + cookie) |
| Regional data isolation | **Enforced** — `test:regional-security` |
| Moderator verification evidence | **Denied** (unchanged — `docs/MODERATOR_VERIFICATION_S3.md`) |
| Meaningful image alt on major listing surfaces | **Improved** (hero, directory, business profile, news/events) |
| Formal axe/Lighthouse gate | **Not added** — optional follow-up |
| Genuine email password recovery | **Blocked** on external mail (documented) |

---

## 8. Remaining known defects / limitations

| ID | Severity | Notes |
|----|----------|-------|
| Email password reset | Medium | Audit log only — `docs/LOCAL_PASSWORD_RECOVERY.md` |
| `/contact` placeholders | Low | Marked placeholder; needs legal entity details |
| Property submit | Low | Accepted deferral LOC-01 |
| Newsletter persistence | Low | Audit only LOC-05 |
| Cross-device sync | N/A | Single local `store.json` — not multi-device until Supabase |
| Push notifications | N/A | Requires FCM/APNs + backend |

---

## 9. Supabase integration checklist

Use existing **`docs/PHASE1_DATABASE_SPEC.md`**, **`docs/PRODUCTION_MIGRATION_PLAN.md`**, **`docs/PRODUCTION_SECURITY_REQUIREMENTS.md`**.

| Area | Requirement |
|------|-------------|
| Tables | Mirror repository entities; preserve verification + founding fields |
| Auth | Replace local scrypt + cookie with Supabase Auth; preserve `sessionEpoch` or equivalent |
| RLS | Regional boundaries, business ownership, moderator evidence rules (including **no S3** until approved) |
| Storage | Verification evidence files (currently metadata-only locally) |
| Audit | Retain `auditLog` semantics |
| Migration | Export `store.json`; validate 370 settlements; founding entitlements |
| Cutover | Dual-write period, journey regression, geography audit |

---

## 10. Domain and deployment checklist

| Item | Action |
|------|--------|
| `NEXT_PUBLIC_SITE_URL` | Set to production origin |
| `SESSION_SIGNING_SECRET` | ≥32 chars in production |
| DNS | A/AAAA or CNAME to host |
| HTTPS | Required for PWA + secure cookies |
| Canonical URLs | Already driven by `metadataBase` |
| Redirects | apex ↔ www policy |

See **`docs/DEPLOYMENT.md`** if present; else **`docs/DEVELOPMENT_ROADMAP.md`**.

---

## 11. Image and branding asset checklist

| Asset | Status |
|-------|--------|
| Seed images under `public/images/seed/` | Development placeholders |
| Hero / category / town photography | **You supply** licensed Cotswolds imagery |
| App icon 1024×1024 | **You supply** |
| Splash screens | **You supply** per `docs/MOBILE_APP_PREPARATION.md` |
| Store screenshots | Capture from staged build after branding |

---

## 12. Apple App Store preparation checklist

See **`docs/MOBILE_APP_PREPARATION.md`**.

| You supply |
|------------|
| Apple Developer Program enrolment |
| Confirmed bundle identifier |
| Privacy policy URL |
| App Review demo account credentials |
| Export compliance answers |
| Signing certificates & provisioning profiles |

---

## 13. Google Play preparation checklist

| You supply |
|------------|
| Play Console account |
| Application id (package name) |
| Data safety form (aligned with privacy policy) |
| Signing key (upload key + app signing) |
| Content rating questionnaire |

---

## 14. Actions required from you

1. Approve **Supabase** project and migration cutover plan.  
2. Provide **production domain** and TLS.  
3. Replace **contact** and legal entity placeholders.  
4. Supply **brand photography** and app icons.  
5. Enrol **Apple / Google** developer accounts when ready to ship native wrappers.  
6. Approve **transactional email** provider for password recovery and notifications.  
7. Explicit decision on **S3** moderator verification access (if ever).  
8. Confirm **organisation details** for store listings and privacy declarations.

---

## 15. Completed work vs external-only work

| Completed locally | Requires external approval |
|-------------------|----------------------------|
| Full admin/resident/business workflows on JSON store | Hosted database & auth |
| Session management & security tests | Email/SMS delivery |
| PWA manifest & mobile-responsive UI | CDN media, owned photography |
| Capacitor-oriented architecture doc | Store submission & signing |
| CI + Playwright smoke | Production deploy, domain, monitoring |

---

**End of handover.** Resume infrastructure using paused production docs when you direct the next phase.