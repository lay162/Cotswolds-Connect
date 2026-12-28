# Feature register

**Verification:** **FROZEN** — see `docs/VERIFICATION_FREEZE.md`.  
**Final audit (local JSON):** `docs/FINAL_PLATFORM_AUDIT.md` (comprehensive, 28 Dec 2026, baseline **`b49b839`**)  
**Baseline reconciliation:** `docs/AUDIT_BASELINE_RECONCILIATION.md` — agreed before infra design  
**Active priority:** `docs/PRODUCT_COMPLETION_PLAN.md` (product-first; infra paused)  
**Phase 1 (design only, paused):** `docs/PRODUCTION_ARCHITECTURE_PROPOSAL.md`, `docs/PRODUCTION_MIGRATION_PLAN.md`, `docs/PRODUCTION_SECURITY_REQUIREMENTS.md`  
**Outstanding defects:** `docs/OUTSTANDING_DEFECTS.md`  
**Local JSON backup:** `docs/LOCAL_JSON_BACKUP.md`  
**Prior audit (historical):** `docs/PLATFORM_FUNCTIONALITY_AUDIT.md` (pre–P3; may be stale)  
**Prioritised roadmap:** `docs/PLATFORM_ROADMAP_PRIORITISED.md`  
**Manual QA journeys:** `docs/PLATFORM_JOURNEY_CHECKLIST.md`

**Formal acceptance:** C1 `7946d22b881ab1547bcb2bbb809197eecfe9d0aa` + `31563b7e807b72a1cf7861db68cf22c0fdbcdc74`; C2 `a3f25c10d7896be6ca834b836100d02146eb5436` + sign-off `241422abd89500f66bf5566dd9124e2416e7d2e4` / `eebd84968f3c8985f9c3d9c455b4655ea7a449cd`. **C2 closed** — see `docs/PRODUCT_COMPLETION_PLAN.md` carry-forward table.

**Status codes:** `A` Fully local + tested · `B` Partial · `C` UI/demo/seed · `D` Not started · `E` External/infra

---

## Foundation

| Feature | Code | Notes |
|---------|------|-------|
| Geography (370 settlements) | **A** | CI `audit:geography` |
| CI pipelines | **A** | build, lint, schemas, journeys, seed-demo, c2-signoff, admin-hub, regional + security, verification |
| Playwright smoke | **A** | `npm run test:e2e`; included in CI |
| Local JSON store + repositories | **A** | `usesLocalDatabase()` |
| Hosted browse-only catalog | **A** | Bundled seed; privileged routes disabled in prod build |
| JSON schema validation script | **A** | `test:schemas` in CI |
| Supabase / production auth | **E** | Spec + SQL only |
| Stripe / payments | **E** | |

## Trust (frozen)

| Feature | Code | Notes |
|---------|------|-------|
| Automated verification scheme | **A** | Do not extend |
| Companies House API client | **A** | Key optional |
| Verification evidence files | **E** | Metadata only |

## Residents & visitors

| Feature | Code | Notes |
|---------|------|-------|
| Directory, towns, content browse | **A** | Sample listings labelled `isSample` |
| Service enquiries (leads) | **A** | `test:local`, journeys |
| Global search | **A** | `/search`; `test:search` |
| Join / resident signup | **A** | `users` row + session; journeys |
| Login (local) | **A** | scrypt + signed cookie |
| Change password (signed in) | **A** | `/account`; session epoch invalidates other browsers; `test:auth-security` |
| Forgot password (signed out) | **B** | `/forgot-password` logs request; **no email** until infra |
| Access denied page | **A** | `/access-denied` for signed-in users without role |
| Account profile, messages, enquiries, notifications | **A** | |
| Reviews submit/read | **A** | |
| Newsletter signup | **C** | Audit log only; no mail (**E**) |
| Site header session state | **A** | Account link when signed in (local dev) |
| Listing / hero images (local seed) | **A** | `public/images/seed/`; prod: owned media (**E**) |
| Image `alt` text (accessibility) | **B** | Meaningful alt on listings, hero, profiles; not exhaustive axe pass |
| Support contact (`/contact`) | **B** | Placeholder details — replace before launch |

## Businesses

| Feature | Code | Notes |
|---------|------|-------|
| Apply / claim / dashboard | **A** | |
| Leads inbox | **A** | |
| Offers & events | **A** | |
| News submit (owner/contrib) | **A** | |
| Messaging replies | **A** | |
| Review responses UI | **A** | `/dashboard/reviews` |
| Jobs submit / moderate | **A** | |
| Property submit | **D** | Read/search seed only |
| Membership self-serve | **D** | Admin assign tier only |

## Founding

| Feature | Code | Notes |
|---------|------|-------|
| Apply form | **A** | |
| Admin decision + slots + price protection | **A** | `test:founding-integrity` |

## Community

| Feature | Code | Notes |
|---------|------|-------|
| Posts, comments, reactions, reports | **A** | |
| Polls / groups | **D** | |

## Admin & moderator

| Feature | Code | Notes |
|---------|------|-------|
| Admin + moderation hub | **A** | Attention summary; demo pending queues; `test:admin-hub` |
| Form field validation copy | **A** | Zod field messages on key journeys |
| Join redirect when signed in | **A** | `/join` → `/account` |
| Moderator verification documents | **B** | **S3 separate decision** — `docs/MODERATOR_VERIFICATION_S3.md`; access denied by design |
| Local demo store reset | **A** | `npm run store:reset`; `docs/LOCAL_DEV_SEED.md` |
| Verification dashboard | **A** | Frozen |
| Lead reassignment | **A** | |
| Membership tier assign | **A** | |
| Job / offer / event / news moderation | **A** | |
| Review response moderation | **A** | |
| Founding workflow | **A** | |
| Regional admin (county regions) | **A** | `test:regional-admin` |
| Audit log search UI | **A** | `/admin/audit`; historical `regionSlug` backfill when entity geo is known |
| Platform analytics | **A** | `/admin/analytics` |
| Regional admin assignment | **A** | Super: `/admin/regions` |
| Super admin user directory | **A** | `/admin/users`; hub search/filter; `test:admin-users` |
| PWA / mobile web shell | **B** | Manifest + docs; Capacitor ids pending |

## Notifications & email

| Feature | Code | Notes |
|---------|------|-------|
| In-app notifications | **A** | Prefs on `/account/notifications` |
| Email / SMS | **E** | Not in local JSON stage |

---

## Automated tests (regression)

- `npm run test:local`
- `npm run test:journeys`
- `npm run test:auth-security`
- `npm run test:founding-integrity`
- `npm run test:search`
- `npm run test:notification-preferences`
- `npm run test:regional-admin`
- `npm run test:regional-security`
- `npm run test:ownership-security`
- `npm run test:verification-audit` (verification only)
- `npm run test:verification-scheme`
- `npm run test:admin-hub`
- `npm run test:seed-demo`
- `npm run test:c2-signoff`
- `npm run test:e2e` (Playwright; CI after build)
- `npm run test:admin-users`
- `npm run test:schemas` (CI: “Acquisition schema validation” in `.github/workflows/ci.yml`, before store prepare)
- `npm run build`