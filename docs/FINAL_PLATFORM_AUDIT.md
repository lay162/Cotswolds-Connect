# Final platform audit — local JSON stage (comprehensive)

**Audit date:** 28 December 2026 (reopened full pass)  
**Audit baseline commit:** `b49b839` (accepted for production infrastructure planning)  
**Documentation reconciliation:** `docs/AUDIT_BASELINE_RECONCILIATION.md` (post-`b49b839`, on `main`)  
**Milestones accepted:** P0–P3 including `700ec49`, `b882689`, P3 follow-up `3da5638`  
**Verification:** **FROZEN** — audit only (`docs/VERIFICATION_FREEZE.md`)  
**Defect register:** `docs/OUTSTANDING_DEFECTS.md`

### Method

| Layer | What we did |
|-------|-------------|
| Automated | Full CI-equivalent suite + `audit:geography` (370 settlements) + production `build` |
| Code | Repository permissions, `readPublicCatalog`, regional scope guards, single `logAudit` path |
| Browser | Headless Chrome smoke: public routes (1280px + 390px), resident/regional auth journeys, admin sub-routes |
| Docs cross-check | Compared claims to runnable journeys — not feature-register-only |

No Supabase, Stripe, deploy, or verification scheme changes.

---

## Executive summary

Cotswolds Connect **meets the agreed local JSON product scope** (P0–P3): end-to-end journeys work under `npm run dev` with `data/local/store.json`, with strong automated regression and verified browser smoke on primary flows.

**Passing tests alone does not mean production readiness.** Public production still needs database auth, email, payments (if commercial), durable media, property workflow (if retained), and operational runbooks.

| Question | Answer |
|----------|--------|
| Local JSON stage complete? | **Yes** for defined scope |
| Safe to plan production infrastructure? | **Yes** — use this repo as behaviour reference |
| Safe for public production on JSON file? | **No** |
| Safe to claim “production-ready”? | **No** |

---

## Classification legend

| Code | Meaning |
|------|---------|
| **A** | Journey works locally; tested (automated and/or browser) |
| **B** | Works with gaps, polish, or environment caveats |
| **C** | Demo/seed/thin slice |
| **D** | Not implemented |
| **E** | External infrastructure required |

---

## 1. Public pages and navigation — **A**

- **Nav:** 14 `primaryNav` entries + legal footer; redirects `/businesses`, `/sign-in` → `/login`.
- **370 towns:** `npm run audit:geography` — 370 settlements, unique slugs; sample hub `/cotswolds/stow-on-the-wold` **PASS** (browser).
- **Smoke:** Home, search, business, community, jobs, offers, events, news, property, places, food-drink, for-businesses — **200**, no blank shells.
- **Images:** **B** — `next/image` + Unsplash blocked when server optimizer SSRF-guards resolve CDN to private IPs; **mitigated in dev** via `images.unoptimized` in development. Production must use owned/storage URLs (**E** partial).

---

## 2. Residents: registration, login, account, enquiries — **A**

- **Browser:** Login `resident@demo…` → `/account`; messages, enquiries, notifications sub-routes load.
- **Automated:** `test:journeys`, `test:auth-security` (HMAC session, scrypt, rate limit, profile isolation).
- **Newsletter:** **C** — audit log only (**E** for mail provider).

---

## 3. Businesses: apply, claim, dashboard — **A**

- **Automated:** `test:journeys`, `test:ownership-security` — claim, profile guard, no legacy verify bypass.
- **Dashboard** routes exist; middleware enforces session in dev.
- **Membership self-serve:** **D**.

---

## 4. Business verification (frozen) — **A**

- **23/23** `test:verification-audit`; scheme tests pass.
- Public catalog strips cases, hashes, founding applications.
- No scheme code changes in this audit.

---

## 5. Founding programme — **A**

- `test:founding-integrity` — slots, window, price protection, badge consistency.
- Regional scope on admin founding actions.

---

## 6. Messaging and notifications — **A**

- Journeys cover threads + replies; `test:notification-preferences`.
- `/account/notifications` prefs + mark read (browser **PASS**).
- Email/SMS **D/E**.

---

## 7. Jobs, offers, events, news, property — **B**

- Submit, moderate, list, detail — **A** for jobs/offers/events/news (journeys + repos).
- **Property submit:** **D**; browse/search **C** (seed).
- Expired/closed excluded from search locally — `test:search`.
- Much content **C** (`isSample`).

---

## 8. Community — **A**

- Posts, comments, reactions, reports, moderation — journeys + admin actions.
- Regional guards on moderate/resolve.

---

## 9. Reviews and responses — **A**

- Submit, moderate, owner response publish — journeys.

---

## 10. Global search and filtering — **A**

- Grouped categories; fuzzy/prefix; active-only — `test:search`.
- Browser: `/search?q=plumb` → results **PASS**.

---

## 11. Regional administrators — **A**

- County regions; assignment super-only; hub/audit/analytics scoped.
- `test:regional-admin`, `test:regional-security`.
- **Browser:** Riley Regional → `/admin`, `/admin/audit`, `/admin/analytics` **PASS**; `/admin/regions` → redirect **PASS** (super only).

---

## 12. Super admin and moderator — **A** / **B**

- Super: national admin, regions UI, plan prices.
- Moderator: **national** moderation (`canModerate`) — **B** (intentional; differs from regional_admin).

---

## 13. Audit log and sanitisation — **A**

- `/admin/audit` search; append-only; redaction in `logAudit`.
- Historical `regionSlug` backfill when entity geo known (`3da5638`).
- Forged `regionSlug` query ignored — `test:regional-security`.

---

## 14. Analytics — **A**

- `/admin/analytics` from live store; regional scoping; browser **PASS** for regional user.
- Forged region keys do not widen scope — tested.

---

## 15. Geography — **A**

- 370 settlements; counties/districts; `ADMIN_REGIONS` for UK expansion without rebuild.

---

## 16. Responsive UX — **B**

- **Browser:** 390px — no horizontal overflow; mobile menu **PASS**.
- **Fixed this audit:** Header showed “Sign in” while logged in — now reflects session (`SiteHeaderWithSession`).
- No visual regression CI.

---

## 17. Auth, sessions, access control — **A**

- Middleware on privileged prefixes; hosted build redirects without local DB.
- Session tamper test hardened (payload + sig mismatch).
- Server-action origin checks on mutations.

---

## 18. Local JSON integrity — **B**

- Repository layer + migrations in `readLocalStore` / backfill.
- `test:schemas` in CI (this audit).
- No automated backup/restore test.

---

## 19. Errors, empty states, navigation — **B**

- `notFound()` on bad slugs; `EmptyState` on several lists.
- `/places` static **C** cards.
- Dev-only Next cache warnings — **B**.

---

## 20. Accessibility and performance — **B**

- Landmarks, sr-only menu label — spot check **B**.
- Build ~1497 routes — **A** for static generation; no Lighthouse gate.

---

## Duplication and consistency

| Area | Finding |
|------|---------|
| Audit | Single `logAudit` path |
| Regional RBAC | `session.ts` roles + `lib/admin/access` + `scope-guard` |
| Geography | Bundled `COTSWOLDS_LOCATIONS` for sync; async `listTowns()` for future Supabase |
| Permissions | Regional scope always from store lookups — not URL params |

---

## CI / test matrix (this audit)

All **PASS:** `audit:geography`, `lint` (0 errors), `test:schemas`, `test:local`, `test:journeys`, `test:auth-security`, `test:ownership-security`, `test:founding-integrity`, `test:search`, `test:notification-preferences`, `test:regional-admin`, `test:regional-security`, `test:verification-audit`, `test:verification-scheme`, `npm run build`.

---

## Defect fixes during reopened audit

| Fix | Impact |
|-----|--------|
| Header session-aware links | UX / trust when signed in |
| Session tamper test (payload) | Stable security regression |
| `images.unoptimized` in dev | Listing images in local dev |
| `test:schemas` in CI | Schema drift guard |
| See `docs/OUTSTANDING_DEFECTS.md` | Full register |

---

## Local completion vs production readiness

| Dimension | Local JSON | Production |
|-----------|------------|------------|
| Data | `store.json` | PostgreSQL + RLS |
| Auth | Demo + local signup | Hosted IdP |
| Writes on Vercel-like host | Disabled by default | Required |
| Email / payments | Absent | Required for launch positioning |
| Media | Hotlink/seed | Storage + CDN |
| Audit | In-file cap 2000 | Durable store + retention |
| E2E browser CI | Manual/smoke | Recommended |

---

## Honest readiness statement

**You should move forward with production infrastructure planning.** The local application implements the agreed milestones with verified journeys and regression tests. **You should not** launch public production on the JSON file or treat green CI as launch approval — address **P0** items in `docs/OUTSTANDING_DEFECTS.md` and migrate behaviour to hosted data services with a clear media and email strategy.