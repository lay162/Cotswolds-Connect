# Feature register

**Verification:** **FROZEN** — see `docs/VERIFICATION_FREEZE.md`.  
**Platform audit:** `docs/PLATFORM_FUNCTIONALITY_AUDIT.md`  
**Prioritised roadmap:** `docs/PLATFORM_ROADMAP_PRIORITISED.md`  
**Manual QA journeys:** `docs/PLATFORM_JOURNEY_CHECKLIST.md`

**Status codes:** `A` Fully local + tested · `B` Partial · `C` UI/demo/seed · `D` Not started · `E` External/infra

---

## Foundation

| Feature | Code | Notes |
|---------|------|-------|
| Geography (370 settlements) | **A** | CI `audit:geography` |
| CI pipelines | **A** | build, lint, journeys, search, notification prefs, verification audit |
| Local JSON store + repositories | **A** | `usesLocalDatabase()` |
| Hosted browse-only catalog | **A** | Bundled seed; no writes |
| Supabase / production auth | **E** | Spec only |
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
| Directory, towns, content browse | **A/C** | Sample businesses labelled |
| Service enquiries (leads) | **A** | `test:local`, journeys |
| Global search | **A** | `/search`; grouped categories; `test:search` |
| Join / resident signup | **A** | Creates `users` row + session; `test:journeys` |
| Login (local) | **A** | scrypt password + signed cookie |
| Account profile edit | **A** | Residents: `/account` |
| Message business UI | **A** | `/business/[slug]`; resident inbox `/account/messages` |
| Account messages | **A** | Resident threads + replies |
| My enquiries | **A** | `/account/enquiries`; owner-only |
| Reviews submit/read | **A** | |

## Businesses

| Feature | Code | Notes |
|---------|------|-------|
| Apply / claim / dashboard | **A** | |
| Leads inbox | **A** | |
| Offers & events | **A** | |
| News submit (owner/contrib) | **A** | |
| Messaging replies | **A** | Dashboard + account inboxes |
| Review responses UI | **A** | `/dashboard/reviews`; moderated |
| Jobs submit / moderate | **A** | `/dashboard/jobs`; admin approve |
| Property submit | **D** | Read seed only |
| Membership self-serve | **D** | Admin assign tier only |

## Founding

| Feature | Code | Notes |
|---------|------|-------|
| Apply form | **A** | |
| Admin decision + slots | **A** | `test:founding-integrity` |

## Community

| Feature | Code | Notes |
|---------|------|-------|
| Posts, comments, reactions, reports | **A** | |
| Polls / groups | **D** | |

## Admin & moderator

| Feature | Code | Notes |
|---------|------|-------|
| Admin + moderation hub | **A** | |
| Verification dashboard | **A** | Frozen |
| Lead reassignment | **A** | |
| Membership tier assign | **A** | Admin business table |
| Job moderation | **A** | |
| Review response moderation | **A** | |
| Founding workflow | **A** | 50 cap, 90-day window, 12-mo protection |
| Regional admin (county regions, scoped hub) | **A** | `test:regional-admin` |
| Audit log search UI | **A** | `/admin/audit` |
| Platform analytics | **A** | `/admin/analytics` |
| Regional admin assignment UI | **A** | Super: `/admin/regions` |

## Notifications & email

| Feature | Code | Notes |
|---------|------|-------|
| In-app notifications | **A** | Read/unread; category prefs on `/account/notifications` |
| Email / SMS | **D** | Not in local JSON stage |

---

## Automated tests (regression)

- `npm run test:local`
- `npm run test:journeys`
- `npm run test:auth-security`
- `npm run test:founding-integrity`
- `npm run test:search`
- `npm run test:notification-preferences`
- `npm run test:regional-admin`
- `npm run test:ownership-security`
- `npm run test:verification-audit` (verification only)
- `npm run test:verification-scheme`
- `npm run build`