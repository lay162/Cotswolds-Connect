# Product completion plan

**Date:** 28 December 2026  
**Priority:** Complete and validate the **local JSON platform** for all user types before any production infrastructure work.  
**Infrastructure:** **PAUSED** — see `docs/DEVELOPMENT_ROADMAP.md` (Phase 1 design retained in repo, not active).  
**Baselines:** `b49b839` audit, `fedccb4` reconciliation, `a719f0b` provisional `DECISIONS.md` (not approved).  
**Verification:** Frozen — `docs/VERIFICATION_FREEZE.md`.

**Stage C1 accepted (formal):** `7946d22` (implementation), `31563b7` (password-recovery documentation clarification).

**Stage C2 accepted (formal, closed):**

| Role | Commit |
|------|--------|
| Implementation | `a3f25c10d7896be6ca834b836100d02146eb5436` |
| Sign-off (counts, seed reset, Playwright smoke) | `241422abd89500f66bf5566dd9124e2416e7d2e4` |
| Sign-off (gitignore / final hygiene) | `eebd84968f3c8985f9c3d9c455b4655ea7a449cd` |

**Outstanding limitations & carry-forward (retained after C2 — no automatic C3):**

| Item | Notes |
|------|--------|
| **Meaningful image `alt` text** | Improved on primary surfaces; spot-check remaining decorative images |
| **Placeholder support contact** | Replace `/contact` placeholders before public launch |
| **Genuine password recovery** | Transactional email / tokens (PROD-02, D4) — not local JSON alone |
| **Playwright in CI** | ✅ Added to `ci.yml` |
| **Empty-state browser testing** | Dedicated Playwright case after drained store (separate from populated smoke) |
| **Full browser publishing journeys** | News/event/offer/job publish in browser; repo paths covered by `test:admin-hub` |
| **S3 moderator verification access** | Separate approval decision — see `docs/MODERATOR_VERIFICATION_S3.md`; permissions unchanged |

**Frozen / unchanged by C2:** Business Verification Scheme rules, founding programme entitlements (50 / 90d / 12m), role permission matrix, 370 settlements.

---

## 1. Current platform completion assessment

### 1.1 Where we are vs original product objectives

| Objective (from `PRODUCT_STRATEGY`, `DEVELOPMENT_ROADMAP`, P0–P3) | Assessment |
|----------------------------------------------------------------------|------------|
| Full Cotswolds geography (370 settlements) | **Complete** — data + `audit:geography` + town hubs |
| Resident acquisition (`/join`) + local accounts | **Largely complete** — signup, profile edit; **no password recovery** |
| Business directory, town SEO, content browse | **Largely complete** — sample-labelled listings; **image URLs often broken** (seed Unsplash 404s) |
| Enquiries / leads + business inbox | **Complete** — tested E2E browser + `test:journeys` |
| Messaging resident ↔ business | **Complete** — repo + browser message send |
| Community, jobs, offers, events, news (submit + mod) | **Complete** in automated journeys; **browser: form validation UX weak** |
| Reviews + business responses + moderation | **Complete** in `test:journeys`; browser did not submit full review |
| Global search | **Complete** — `test:search` + browser |
| Notifications + preferences | **Complete** — `test:notification-preferences`; UI local-dev only gate on nav link pattern |
| Founding programme (50 / 90d / 12m protection) | **Complete** — `test:founding-integrity` |
| Regional admin + audit + analytics | **Largely complete** — automated regional tests; **regional business list may match super when all demos in one county** |
| Super admin hub | **Largely complete** — **moderation queues often empty in seed** so approve/reject not browser-exercised |
| Moderator national moderation | **Hub accessible** — **verification dashboard route blocked** for moderator role |
| Verification scheme (frozen) | **Rules complete** — **`/dashboard/verification` nested-form hydration error**; raw check keys in UI |
| Property submit | **Not built** (accepted deferral LOC-01) |
| Membership self-serve / Stripe | **Not built** (by design locally) |
| Newsletter persistence | **Partial** — audit log only (LOC-05) |
| Email / SMS | **Not in scope** for local JSON (blocked on infra, not product completion) |
| Hosted browse-only without local DB | **By design** — not a local product gap |

### 1.2 Honest completion summary

| Layer | Estimate | Notes |
|-------|----------|-------|
| **Core workflows (repository + journey tests)** | **~85–90%** of agreed P0–P3 scope | Strong automated regression |
| **Operational completeness (admin/mod/regional day-to-day)** | **~75%** | UI exists; empty queues; permission gaps for moderator verification |
| **Resident/business UX polish** | **~65%** | Validation copy, password/account lifecycle, images, footer session |
| **UI/UX consistency & accessibility** | **~55%** | No formal a11y pass; mobile admin tables; dev overlay noise |
| **“Complete product” for all intended users** | **Not yet** — this plan closes the gap | Infra pause does not block most items below |

**Do not treat “route exists” or “A in FEATURE_REGISTER” as user-ready without journey proof.**

---

## 2. User journey results (browser + automated)

**Automated:** `npm run test:journeys` — **PASS** (28 Dec 2026).  
**Browser:** Headless Chrome @ `http://127.0.0.1:3847` (desktop 1280px + mobile 390px). Full report from audit agent; key outcomes below.

### 2.1 Residents & visitors

| Journey step | Auto | Browser | Notes |
|--------------|------|---------|-------|
| Register `/join` | ✅ | Viewed | No “already signed in” guidance when logged in |
| Login `/login` | ✅ | ✅ | **No forgot-password / recovery** (FAIL) |
| Account profile update | ✅ | ✅ | **No in-app password change** |
| Search / town hub / directory | ✅ | ✅ | Empty search state OK |
| Service enquiry | ✅ | ✅ | Generic validation errors (PARTIAL) |
| Messages / enquiries / notifications | ✅ | ✅ | |
| Community post submit | ✅ | PARTIAL | Generic validation; valid post not submitted in browser |
| Review submit | ✅ | PARTIAL | Generic validation only |
| Newsletter | — | Not exercised | Homepage form; audit-only persistence |

**Caveat:** Seed `resident@demo…` was observed as **business_owner** after parallel store writes during audit — use fresh `ci-prepare-local-store` before QA; do not rely on a mutated `store.json`.

### 2.2 Businesses

| Journey step | Auto | Browser | Notes |
|--------------|------|---------|-------|
| Dashboard + leads/messages | ✅ | ✅ | Lead detail shows PII to owner |
| Offers / events / jobs / news | ✅ | Viewed | Submit flows not exercised in browser |
| Review responses | ✅ | Viewed | |
| Verification intake UI | ✅ | PARTIAL | Nested `<form>` hydration on `/dashboard/verification` |
| Claim listing | ✅ | ✅ | Already-claimed state OK |
| Access `/admin` as business | — | PARTIAL | Redirect to login (should be 403-style UX) |

### 2.3 Super administrators

| Journey step | Auto | Browser | Notes |
|--------------|------|---------|-------|
| Admin hub sections | ✅ | ✅ | Counts vs lists sometimes inconsistent (claims heading) |
| Audit / analytics / regions / geography / verification | ✅ | ✅ | 370 settlements confirmed in geography UI |
| Moderation approve/reject | ✅ | UNTESTED UI | All queues **(0)** in seed during browser pass |
| Founding accept/reject | ✅ | UNTESTED UI | |
| Tier / verification revoke | ✅ | UNTESTED UI | |

### 2.4 Regional administrators

| Journey step | Auto | Browser | Notes |
|--------------|------|---------|-------|
| Scoped hub vs super | ✅ | PARTIAL | News/audit counts differ; businesses may show all county demos |
| `/admin/regions` | ✅ | ✅ | Redirect to `/admin` (correct) |
| Audit / analytics | ✅ | ✅ | |
| Cross-region write attempt | ✅ | Covered by `test:regional-security` |

### 2.5 Moderators

| Journey step | Auto | Browser | Notes |
|--------------|------|---------|-------|
| Admin hub moderation | ✅ | ✅ | |
| `/admin/verification` | — | **FAIL** | Redirect to login — `canAccessAdmin` excludes `moderator` |
| `/admin/analytics`, `/admin/regions` | — | Redirect | Expected for role |
| Verification document access (design intent) | — | **Gap** | Provisional **S3** expects national moderator read; UI/route does not allow |

---

## 3. UI/UX findings

| ID | Severity | Finding | Evidence |
|----|----------|---------|----------|
| UX-01 | **High** | No password recovery or in-app password change | `/login`, account forms |
| UX-02 | **High** | Broken listing images (seed Unsplash URLs 404) | Home, directory, news, property, events |
| UX-03 | **Medium** | Generic server validation (“Check the form fields.”) | Services, community, messages, reviews |
| UX-04 | **Medium** | Footer still shows “Sign in” when session active | vs header fix (FIX-02) |
| UX-05 | **Medium** | Forbidden routes send signed-in users to **login** not “access denied” | `/admin` as business; `/admin/verification` as moderator |
| UX-06 | **Medium** | Moderator sees Verification nav links that fail | Admin subnav |
| UX-07 | **Medium** | `/dashboard/verification` nested forms + hydration error | Browser console |
| UX-08 | **Low** | Raw verification check keys in dashboard copy | `business_existence: auto_verified` |
| UX-09 | **Low** | Admin hub shows internal ids / role labels in UI | `usr-business`, `(super_admin)` |
| UX-10 | **Low** | Admin tables: Actions column clipped on mobile | Horizontal scroll within table |
| UX-11 | **Low** | `/join` when already authenticated — no redirect or CTA | |
| UX-12 | **Info** | Next.js dev warnings (`Date.now`, `searchParams`) | LOC-04; pollutes “1 Issue” badge |
| UX-13 | **Info** | Legal pages placeholder copy | Expected until content pass |

**Screenshots (audit):** `/opt/cursor/artifacts/audit2-*.png` (login recovery, images, verification hydration, moderator redirect, mobile admin, validation).

---

## 4. Feature-by-feature status

Status key: **WORK** = fully working (tested) · **PART** = partial · **MISS** = missing · **BRK** = broken/defect · **UX** = needs UX · **INFRA** = blocked on production infra only

| Feature | Status | Routes / tests | Notes |
|---------|--------|----------------|-------|
| Geography 370 | WORK | `audit:geography`, `/admin/geography` | |
| Primary nav & hubs | WORK/PART | all `primaryNav` | Images BRK |
| Resident join | WORK | `/join`, journeys | UX-11 |
| Resident login | PART | `/login`, `test:auth-security` | UX-01 |
| Password recovery | MISS | — | Required for real product |
| Account profile | WORK | `/account`, journeys | No password change |
| Account messages/enquiries/notifications | WORK | `/account/*`, journeys | |
| Search | WORK | `/search`, `test:search` | |
| Service enquiries | WORK | `/services/request`, journeys | UX-03 |
| Messaging | WORK | profiles + dashboard, journeys | |
| Reviews | WORK | journeys | Browser PART |
| Community post/comment/react/report | WORK | journeys | UX-03 |
| Polls / groups | MISS | — | POL-01 |
| Jobs submit/mod | WORK | journeys, `/dashboard/jobs` | |
| Offers/events/news submit/mod | WORK | journeys | |
| Property browse | PART | `/property` | Seed only |
| Property submit | MISS | LOC-01 | |
| Business apply/claim | WORK | journeys | |
| Business dashboard | WORK/PART | `/dashboard/*` | UX-07 verification |
| Verification scheme | WORK/PART | `test:verification-*`, dashboards | UX-07, UX-08; frozen |
| Founding | WORK | journeys, recruit | UI untested empty queues |
| Membership self-serve | MISS | LOC-02 | Admin assign only |
| Newsletter | PART | homepage, `newsletter.ts` | LOC-05 |
| In-app notifications | WORK | `test:notification-preferences` | |
| Email delivery | INFRA | — | Not local product blocker per your directive |
| Super admin hub | WORK/PART | `/admin` | UX-09; moderation UI untested |
| Regional admin scope | WORK | `test:regional-*` | |
| Moderator moderation | WORK | `/admin`, journeys | |
| Moderator verification access | BRK/GAP | `/admin/verification` | vs intended S3 |
| Audit log UI | WORK | `/admin/audit` | |
| Analytics UI | WORK | `/admin/analytics` | Regional only |
| Regional assignments | WORK | `/admin/regions` | Super only |
| CI regression suite | WORK | `.github/workflows/ci.yml` | Not browser E2E |
| Playwright E2E | MISS | LOC-03 | |

---

## 5. Security & permission issues affecting real users

| ID | Issue | Severity | Tests |
|----|-------|----------|-------|
| SEC-UI-01 | Signed-in users denied admin sent to **login** (session confusion) | Medium | Manual |
| SEC-UI-02 | Moderator cannot open verification admin UI (may or may not match policy; conflicts with provisional **S3**) | Medium | Browser FAIL |
| SEC-UI-03 | Moderator/regional see controls (tier, revoke) — **server enforcement not browser-verified** | Medium | Need action-level tests |
| SEC-* | Core bypass / scope / catalog redaction | Low (mitigated) | `test:regional-security`, `test:verification-audit`, `test:ownership-security` |

**No weakening proposed** — fixes should preserve or strengthen controls.

---

## 6. Mobile & accessibility

| Area | Finding |
|------|---------|
| Mobile layout | No page-level horizontal overflow at 390px in browser audit |
| Mobile nav | Usable; dev badge overlaps footer links slightly |
| Admin tables | Horizontal scroll; actions may be off-screen (UX-10) |
| Accessibility | No axe/Lighthouse gate (LOC-06); decorative `alt=""` (POL-03) |
| Focus/keyboard | Not systematically tested this pass |
| Colour/contrast | Not formally measured |

---

## 7. Missing functionality (product, not infra)

| Item | Register / LOC | Priority tier |
|------|----------------|---------------|
| Password recovery / reset flow (local) | Missing | **P0 product** |
| In-account password change | Missing | **P0 product** |
| Field-level form validation messages | UX-03 | **P1** |
| Fix broken seed images or replace assets | UX-02 | **P1** |
| Moderator verification access (if policy = S3) | Gap | **P1** |
| Footer session-aware links | UX-04 | **P2** |
| Access-denied page vs login redirect | UX-05 | **P1** |
| Verification dashboard markup (nested forms) | UX-07 | **P1** |
| Human-readable verification labels | UX-08 | **P2** |
| Playwright smoke journeys | LOC-03 | **P2** |
| Property submit | LOC-01 | **P3 optional** |
| Membership self-serve | LOC-02 | **P3 optional** |
| Newsletter DB persistence | LOC-05 | **P3** (local store field or defer) |
| Polls/groups | POL-01 | **P4** |

---

## 8. Prioritised implementation stages

Order matches your required priority stack.

### Stage C1 — Broken functionality & critical journeys ✅ Complete (Dec 2026)

| # | Work | Status | Tests |
|---|------|--------|-------|
| C1.1 | **Password recovery** — `/forgot-password` + audit log; **no email delivery** (see `docs/LOCAL_PASSWORD_RECOVERY.md`) | ✅ | `test:auth-security`; browser |
| C1.2 | **Change password** on `/account` (all roles, local dev) | ✅ | `test:auth-security`; browser |
| C1.3 | **`/dashboard/verification`** — separate document form; check labels | ✅ | Browser; `test:verification-*` |
| C1.4 | **Bundled seed images** under `public/images/seed/` | ✅ | Browser |
| C1.5 | **`/access-denied`** for authenticated unauthorised access | ✅ | Browser |

**Remaining after C1:** unauthenticated reset still **requires future email** (PROD-02 / D4); moderator **verification document** access unchanged (**S3** separate — see `docs/MODERATOR_VERIFICATION_S3.md`).

### Stage C2 — Admin / regional / moderator operational ✅ Accepted & closed (Dec 2026)

| # | Work | Status | Tests |
|---|------|--------|-------|
| C2.1 | **Demo queues in seed** — claims, founding, moderation, verification human-assist (sample-labelled) | ✅ | `test:admin-hub`, browser |
| C2.2 | **Field-level validation** — Zod → per-field messages (services, community, reviews, messages, acquisition, jobs, offers, events, news) | ✅ | Manual + actions |
| C2.3 | **Admin hub UX** — attention summary, role copy, moderator-only vs staff sections, verification nav hidden for moderators | ✅ | Browser |
| C2.4 | **Regional scope** — Oxfordshire vs Gloucestershire demo rows; hub filtering unchanged | ✅ | `test:admin-hub`, `test:regional-security` |
| C2.5 | **End-to-end admin workflows** — approve/reject/publish paths + audit | ✅ | `test:admin-hub`, `test:journeys` |
| C2.6 | **Join when signed in** — redirect to `/account` | ✅ | Manual |
| C2.7 | **S3 not implemented** — document required changes only | ✅ | `docs/MODERATOR_VERIFICATION_S3.md` |

**C2 sign-off verification (Dec 2026):** Shared `computeAttentionCounts` / section headers use the same pending + `info_requested` rules; `npm run store:reset` + `docs/LOCAL_DEV_SEED.md`; `test:seed-demo`, `test:c2-signoff`, `test:e2e` (Playwright).

**Master completion programme** authorised after `cc572ed`.  

**Stage C3 accepted & closed (28 Dec 2026):** `docs/C3_VERIFICATION_EVIDENCE.md` — implementation/evidence commits `0c8596a`, `3a631e6`, `46a1e6e`, `5310ccc`; `npm run test:e2e:c3` **20/20**; accepted limitations: hub verify/revoke not browser-clicked, private evidence download, read-only user directory.

**Stage C4 accepted & closed (28 Dec 2026):** `docs/C4_VERIFICATION_EVIDENCE.md` — `npm run test:e2e:c4` **34/34**; property submit absent; resident claim-status UI absent; external deps documented.

**Stage C5–C7 (local JSON):** Evidence in `docs/C5_*`, `C6_*`, `C7_*` and `docs/MASTER_C1_C7_EVIDENCE.md` — Playwright **12+15+9** on top of C3/C4; **formal owner acceptance pending** for C5–C7.  
**Post-C7:** App Store programme Phases A–D documented only — `docs/APP_STORE_READINESS.md`.

### Remaining work register (consolidated)

| Area | Status | Stage |
|------|--------|-------|
| Super admin user directory, hub search/filter/pagination | ✅ | C3 |
| Moderator UI aligned with server (no verification) | ✅ | C3/C6 |
| Resident/business journeys, account notices, dashboard empty states | ✅ Browser (C4 evidence) | C4 |
| Mobile responsive, alt text, PWA manifest | ✅ | C5 |
| Playwright breadth + CI | ✅ | C6 |
| Session rotation, mobile/app handover | ✅ | C4/C7 |
| Supabase, domain, email, stores, assets | HANDOVER ONLY | `docs/PRODUCT_HANDOVER.md` |

### Stage C3 — Administration & operational management ✅ Accepted & closed (Dec 2026)

| # | Work | Status | Tests |
|---|------|--------|-------|
| C3.0 | Hub **counts** = actionable rows (accepted C2) | ✅ | `test:c2-signoff` |
| C3.1 | **User directory** `/admin/users` (super, read-only) | ✅ | `test:admin-users`, Playwright |
| C3.2 | Hub **search**, needs-action filter, business pagination | ✅ | Manual + Playwright |
| C3.3 | Human **verification status** labels on hub | ✅ | `formatVerificationStatus` |
| C3.4 | Regional / moderator guidance | ✅ | `AdminHubAttention` (C2) + hub filters |
| C3.5 | **S3** verification evidence for moderators | — | Not approved |

### Stage C4 — Business & resident experience ✅ Accepted & closed (Dec 2026)

| # | Work | Status | Tests |
|---|------|---------------------|-------|
| C4.1 | Footer **session-aware** (mirror header) | ✅ | C4.1 Playwright |
| C4.2 | **Session rotation** after password change | ✅ | C4.18 + `test:auth-security` |
| C4.3 | **Join** signed-in notice on `/account` | ✅ | C4.2 |
| C4.4 | Resident/business journeys, validation, persistence, roles, mobile | ✅ | `npm run test:e2e:c4` (**18/18**) |
| C4.5 | Business profile save UX + gallery patch fix | ✅ | C4.12 |

### Stage C5 — UI/UX, responsive & mobile shell (Dec 2026) — evidence complete, awaiting acceptance

| # | Work | Status | Tests |
|---|------|---------------------|-------|
| C5.1 | Admin tables mobile — horizontal scroll + sticky actions | ✅ | C5.9 Playwright 390px |
| C5.2 | Meaningful **image alt** on listings (C1 baseline) | ✅ | Unchanged |
| C5.3 | **PWA manifest** + Apple web app metadata | ✅ | C5.1 |
| C5.4 | Mobile / Capacitor architecture + sync honesty | ✅ | `docs/MOBILE_APP_PREPARATION.md` |
| C5.5 | Skip to main + responsive roles (desktop/tablet/phone) | ✅ | `npm run test:e2e:c5` **12/12** |

### Stage C6 — Accessibility & QA (Dec 2026) — evidence complete, acceptance pending

| # | Work | Status | Tests |
|---|------|---------------------|-------|
| C6.1 | **axe** serious/critical gate | ✅ | `test:e2e:c6` |
| C6.2 | Keyboard / links / validation UX | ✅ | `c6-keyboard-ux.spec.ts` |
| C6.3 | Lighthouse script | ✅ | `npm run lighthouse:c6` |
| C6.4 | Admin a11y label/contrast fixes | ✅ | C6 axe admin |

### Stage C7 — Polish & journeys (Dec 2026) — evidence complete, acceptance pending

| # | Work | Status |
|---|------|--------|
| C7.1 | Property submit (LOC-01) | **Deferred** — browse-only verified |
| C7.2 | Role journey Playwright | ✅ `test:e2e:c7` |
| C7.3 | Outstanding register | ✅ `OUTSTANDING_REQUIREMENTS_REGISTER.md` |
| C7.4 | Handover / external deps | ✅ `PRODUCT_HANDOVER.md` |

**Blocked on production infrastructure (explicitly out of scope for this plan):** Supabase, paid email, Stripe, durable media CDN, public hosted writes (PROD-*).

---

## 9. Stage completion acceptance (overall product)

The platform is **ready to resume infrastructure planning** only when:

1. **C1–C3** complete with tests green and journey checklist signed off.  
2. No **BRK** items in §4 remain for core personas.  
3. **Frozen verification** regression suites still pass.  
4. **370** settlements unchanged.  
5. You approve moving focus back to `docs/PRODUCTION_*` and `DECISIONS.md` staging gates.

---

## 10. Tests required to prove completion

| Gate | Command / activity |
|------|-------------------|
| Regression | Full CI matrix (`ci.yml` equivalent locally) |
| Journeys | `npm run test:journeys` + extended cases for password flows |
| Security | `test:auth-security`, `test:ownership-security`, `test:regional-security`, `test:verification-*`, `test:founding-integrity` |
| Geography | `npm run audit:geography` |
| Manual | `docs/PLATFORM_JOURNEY_CHECKLIST.md` all sections |
| Browser | Playwright or structured manual script per Stage C6 |

---

## 11. References

- `docs/DEVELOPMENT_ROADMAP.md` — product-first priority; infra paused  
- `docs/FEATURE_REGISTER.md` — update after implementation stages  
- `docs/FINAL_PLATFORM_AUDIT.md` — Dec 2026 baseline (grades optimistic vs this UX pass)  
- `docs/OUTSTANDING_DEFECTS.md` — PROD-* deferred; LOC/POL drive stages  
- `docs/PLATFORM_JOURNEY_CHECKLIST.md` — execution checklist for C3  
- Production design (paused): `docs/PRODUCTION_ARCHITECTURE_PROPOSAL.md`, `DECISIONS.md`