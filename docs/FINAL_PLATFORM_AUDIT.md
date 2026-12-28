# Final platform audit — local JSON stage

**Date:** 28 December 2026  
**Baseline commits audited:** `700ec49`, `b882689` (P3); audit fixes on `main` after this document.  
**Auditor approach:** Full automated regression suite, CI review, code inspection, dev-server smoke test (desktop + mobile widths). No new features, no external services connected.  
**Verification scheme:** frozen — audit only (`docs/VERIFICATION_FREEZE.md`).

## Executive summary

Cotswolds Connect is **functionally complete as a local JSON application** for the scope delivered through P0–P3: residents, businesses, founding programme, messaging, notifications, jobs/offers/events/news/property **reading**, community, reviews, global search, regional admin, audit log, and analytics all work under `npm run dev` with persistence in `data/local/store.json`.

The product is **not** production-complete: hosted builds without `ALLOW_LOCAL_DATABASE` remain **browse-only**; Supabase auth, email/SMS, Stripe, property submission, membership self-serve, and several marketing integrations are explicitly **out of scope** for this stage.

**Recommendation:** Proceed to **production infrastructure planning** (database, auth, email, payments, hosting runbooks) while treating this repo as the **canonical behaviour reference** for migration. Do not point public production traffic at local JSON.

---

## Classification legend

| Code | Meaning |
|------|---------|
| **A** | Fully implemented; core journey works locally; covered by automated tests and/or verified smoke |
| **B** | Implemented but needs more test, polish, or environment-specific validation |
| **C** | Demonstration / seed / thin slice (works but not a full product workflow) |
| **D** | Not implemented |
| **E** | Requires external infrastructure (Supabase, Stripe, email, blob storage, etc.) |

---

## 1. Public pages and navigation — **A** (images **B**)

| Check | Result |
|-------|--------|
| Primary nav (`lib/navigation.ts`) matches live routes | **A** — 14 destinations + legal footer |
| Town hubs ×370 (`audit:geography`) | **A** — 370 unique slugs |
| Redirects `/businesses` → `/business`, `/events` → `/whats-on` | **A** |
| Dev smoke (home, search, business, community, property, join, login) | **A** — no 404s or blank shells |
| Remote images (`next/image` + Unsplash seed URLs) | **B** — Optimizer returns 400 when upstream hostname resolves to **private IPs** (Next 16 SSRF guard in this cloud environment). Config allowlist is correct; use self-hosted or storage CDN in production |

**Defect fixed during audit:** Nested `<a>` on homepage featured businesses (hydration error) — `components/home/home-sections.tsx`.

---

## 2. Resident registration, login, account, enquiries — **A**

| Journey | Result |
|---------|--------|
| `/join` → scrypt hash + `users` row | **A** — `test:journeys`, `test:auth-security` |
| `/login` session cookie + middleware on `/account` | **A** |
| Profile edit `/account` | **A** |
| Service enquiry `/services/request` + matching | **A** — `test:local`, journeys |
| `/account/enquiries` resident-only | **A** — ownership tests |
| Newsletter form | **C** — persists **audit log only**; no list storage (**E** for real email) |

---

## 3. Business registration, claiming, ownership, dashboards — **A**

| Journey | Result |
|---------|--------|
| Apply / founding recruit forms | **A** |
| Claim + approve/reject | **A** — `test:ownership-security` |
| Dashboard profile, leads, offers, events, jobs, messages, reviews, verification intake | **A** — journeys |
| Cross-user profile edit blocked | **A** |
| Membership self-serve upgrade | **D** — admin assign tier only |

---

## 4. Business verification (frozen) — **A**

| Check | Result |
|-------|--------|
| Scheme engine + badges separate from legacy `verified` | **A** — `test:verification-scheme` |
| Public catalog strips cases, evidence, hashes | **A** — `test:verification-audit` (23/23) |
| Admin grant/revoke via dashboard only | **A** |
| No scheme changes in this audit | **OK** |

---

## 5. Founding programme — **A**

| Check | Result |
|-------|--------|
| Apply, accept/reject, 50 slots, 90-day window | **A** — `test:founding-integrity` |
| Price protection retained on membership tier change | **A** — `test:search`, founding tests |
| Badge + business record consistency | **A** |
| Regional admin scoped on founding decisions | **A** — `test:regional-admin` |

---

## 6. Messaging and notifications — **A**

| Check | Result |
|-------|--------|
| Resident message business + threads | **A** — journeys |
| Business reply in dashboard | **A** |
| In-app notifications + prefs + mark read | **A** — `test:notification-preferences` |
| Email / SMS | **D** / **E** |

---

## 7. Jobs, offers, events, news, property — **B** (property submit **D**)

| Area | Result |
|------|--------|
| Public list/detail + moderation | **A** — jobs/offers/events/news |
| Business submit + admin/moderator approve | **A** |
| Expired offers / closed jobs hidden from search & listings (local) | **A** — `test:search` |
| Property browse + search | **C** — **seed listings only** |
| Property business submit | **D** |
| Much seed content labelled `isSample` | **C** — intentional demo |

---

## 8. Community — **A**

| Check | Result |
|-------|--------|
| Posts, comments, reactions, reports, moderation | **A** — journeys + admin actions |
| Regional scope on moderate/resolve | **A** — scope guards |
| Polls / groups | **D** |

---

## 9. Reviews and business responses — **A**

| Check | Result |
|-------|--------|
| Submit + moderation + published read | **A** |
| Owner response + moderator publish | **A** — journeys |
| Regional scope | **A** |

---

## 10. Global search and public filtering — **A**

| Check | Result |
|-------|--------|
| Grouped categories incl. jobs, offers, property | **A** — `test:search` |
| Pending / expired / closed excluded locally | **A** |
| Fuzzy / prefix match | **A** |

---

## 11. Regional administrator permissions — **A**

| Check | Result |
|-------|--------|
| County `adminRegionSlugs` + super assignment UI | **A** |
| Hub lists + mutations scoped | **A** |
| Cannot self-assign; regional cannot call assign API | **A** — `test:regional-admin` |
| Public users unaffected | **A** |

---

## 12. Super admin and moderator — **A** / **B**

| Role | Result |
|------|--------|
| `super_admin` national access | **A** |
| `regional_admin` county scope + moderation | **A** |
| `moderator` national moderation (not county-scoped) | **B** — by design; differs from regional_admin |
| Plan price edit | **A** — super only |

---

## 13. Audit log and sanitisation — **A** / **B**

| Check | Result |
|-------|--------|
| `/admin/audit` search/filter | **A** |
| Append-only; single `logAudit` path with redaction | **A** |
| Regional filter on `regionSlug` | **A** — backfill when entity geography is known (`audit-region-backfill`); national rows unchanged |
| Membership change before/after snapshots | **A** — tier assign |

---

## 14. Analytics and regional scoping — **A**

| Check | Result |
|-------|--------|
| `/admin/analytics` from live store | **A** — `test:regional-admin` |
| Date range filters | **A** |
| No PII in aggregates | **A** |

---

## 15. Geography (370 settlements) — **A**

| Check | Result |
|-------|--------|
| `npm run audit:geography` | **A** — 370 settlements, unique slugs |
| County / district model + admin regions | **A** |
| UK expansion via `ADMIN_REGIONS` + bundled settlements | **A** |

---

## 16. Mobile, tablet, desktop — **B**

| Check | Result |
|-------|--------|
| Responsive layout, mobile nav sheet | **A** — smoke at 390px / 1280px |
| No horizontal overflow on tested pages | **A** |
| Formal responsive / visual regression suite | **D** |
| Remote images in cards | **B** — see §1 |

---

## 17. Authentication, session, access control — **A**

| Check | Result |
|-------|--------|
| scrypt passwords, httpOnly cookie | **A** — `test:auth-security` |
| Middleware on `/account`, `/dashboard`, `/admin` | **A** |
| Hosted prod without local DB → privileged routes redirect | **A** — by design |
| Server action origin checks (mutations) | **A** |
| Supabase production auth | **E** |

---

## 18. Local JSON integrity — **B**

| Check | Result |
|-------|--------|
| Repository pattern + `usesLocalDatabase()` | **A** |
| `readPublicCatalog()` sanitisation | **A** |
| No JSON schema test in CI | **B** — `test:schemas` exists but not in workflow |
| Backup / recovery runbook | **D** — manual `store.json` copy |

---

## 19. Errors, empty states, navigation — **B**

| Check | Result |
|-------|--------|
| `EmptyState` on several list pages | **A** |
| `notFound()` on missing slugs | **A** |
| Dev-only Next warnings (`Date.now`, `searchParams` + cache components) | **B** — no user-facing break in smoke |
| Places hub | **C** — static cards pointing at `/places` |

---

## 20. Accessibility and performance — **B**

| Check | Result |
|-------|--------|
| Semantic landmarks, `sr-only` menu label | **B** — spot check; no axe CI |
| Some decorative images `alt=""` | **B** |
| Production build ~1497 static/ppr pages | **A** — `npm run build` |
| No Lighthouse / Core Web Vitals gate | **D** |

---

## Duplication and consistency review

| Topic | Finding |
|-------|---------|
| Audit logging | **Single** `logAudit` in `store.ts` (sanitise + region) — no duplicate writers |
| Admin RBAC | `session.ts` role helpers + `lib/admin/access.ts` scope — intentional split |
| Geography sources | Bundled `COTSWOLDS_LOCATIONS` for sync checks; async `listTowns()` for Supabase-ready reads — document when wiring **E** |
| Stale doc | `docs/PLATFORM_FUNCTIONALITY_AUDIT.md` predates P1–P3 — superseded by this file + `FEATURE_REGISTER.md` |

---

## Automated test & CI summary (28 Dec 2026)

All run locally after audit prep:

| Command | Result |
|---------|--------|
| `audit:geography` | PASS (370) |
| `lint` | PASS (0 errors; warnings only) |
| `test:local`, `test:journeys`, `test:auth-security`, `test:ownership-security` | PASS |
| `test:founding-integrity`, `test:search`, `test:notification-preferences`, `test:regional-admin` | PASS |
| `test:verification-audit`, `test:verification-scheme` | PASS |
| `npm run build` | PASS |

**CI gap:** `npm run test:schemas` not in `.github/workflows/ci.yml`.

---

## Prioritised outstanding defects & limitations

### P0 (before public production)

1. **Persistence & auth (E):** Supabase (or equivalent) + session strategy for multi-instance hosting.
2. **Email / notifications (E):** Transactional email for enquiries, auth, moderation (in-app alone is insufficient for production).
3. **Payments (E):** Stripe + membership billing if commercial tiers go live.
4. **Media (E/B):** Host business images on durable storage; avoid third-party hotlinks blocked by SSRF/CDN policy.
5. **Hosted write path:** Production today is browse-only unless `ALLOW_LOCAL_DATABASE=true` — not a public launch mode.

### P1 (local-stage hardening)

1. Add **`test:schemas`** to CI.
2. ~~**Legacy audit rows** without `regionSlug`~~ — addressed via reliable backfill (national/store rows remain without region).
3. **Property listing workflow** — submit/moderate (currently **D**).
4. **Browser E2E** (Playwright) for critical journeys — smoke was manual/subagent.
5. Resolve **cacheComponents** dev warnings on `/` and `/search` (quality, not functional blockers).

### P2 (product gaps)

1. Membership self-serve (**D**).
2. Community polls/groups (**D**).
3. Newsletter subscriber store + consent export (**E**).
4. Accessibility audit (axe) + keyboard pass on admin tables.

---

## Local-stage complete vs production requirements

| Dimension | Local JSON stage | Production infrastructure stage |
|-----------|------------------|----------------------------------|
| Data | `store.json` + seed | PostgreSQL + RLS + migrations |
| Auth | Demo + local sign-up | Supabase Auth, MFA roadmap |
| Privileged routes | Dev only | Role claims in JWT + server checks |
| Email/SMS | None | Resend/Postmark + templates |
| Payments | None | Stripe Billing |
| Files | URLs / metadata | Storage + signed URLs |
| Search | In-process JSON | FTS or dedicated engine at scale |
| Audit | In-file array (cap 2000) | Append-only DB + retention policy |
| SLAs / monitoring | None | Observability + alerts |

---

## Honest readiness statement

**Yes — for its defined local JSON stage:** the platform implements the agreed P0–P3 capabilities with strong automated regression coverage and coherent regional admin, audit, and analytics.

**No — for public production launch:** you still need external infrastructure, media strategy, property workflows (if retained), email, and operational runbooks. Planning that migration is the correct next step; this codebase is a suitable **functional specification and test harness**, not the production runtime as-is.

---

## Audit follow-up commits

Minor defect fixes committed with this audit (lint CI error, homepage nested links, README already on `b882689`). See git history on `main` after merge.