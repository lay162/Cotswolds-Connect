# Platform functionality audit

> **Superseded for sign-off purposes by `docs/FINAL_PLATFORM_AUDIT.md` (28 Dec 2026).**  
> This file is retained as historical context from mid-milestone review.

**Date:** December 2026  
**Scope:** Cotswolds Connect on **local JSON** (`usesLocalDatabase()` / `npm run dev`) vs **hosted browse-only** (bundled seed, no privileged routes).  
**Verification:** frozen — see `docs/VERIFICATION_FREEZE.md`.

## Legend

| Code | Meaning |
|------|---------|
| **A** | Fully implemented and tested locally |
| **B** | Partially implemented (gaps for some personas or flows) |
| **C** | UI / demonstration / seed content only |
| **D** | Not yet implemented |
| **E** | Depends on external service or production infrastructure |

## Runtime modes (critical)

| Mode | Residents | Businesses | Admin | Persistent writes |
|------|-----------|------------|-------|-------------------|
| **`npm run dev` + local JSON** | Seed login emails | Full dashboard | Full admin/moderator | `data/local/store.json` |
| **Production build without `ALLOW_LOCAL_DATABASE`** | Browse catalog | No dashboard | Redirected from `/admin`, `/dashboard` | None (bundled seed) |
| **Supabase configured (future)** | **E** | **E** | **E** | **E** |

---

## 1. Geography & foundation

| Feature | Status | Evidence |
|---------|--------|----------|
| 370 settlements / town hubs | **A** | `audit:geography`, town routes |
| Counties / UK-scalable geography model | **A** | `cotswolds-settlements`, SQL seed scripts |
| CI (build, lint, journeys, verification) | **A** | `.github/workflows/ci.yml` |
| Architecture / migration specs | **A** | `docs/PHASE1_DATABASE_SPEC.md`, `LOCAL_JSON_MIGRATION.md` |
| Supabase live connection | **E** | Spec + SQL only |
| Stripe / payments | **E** | Documented only |

---

## 2. Residents & visitors

| Feature | Status | Notes |
|---------|--------|-------|
| Public homepage, marketing, legal pages | **A** | |
| Directory `/business`, profiles, food-drink slice | **A/C** | Seed sample businesses (`isSample`) |
| Town hubs `/cotswolds/[townSlug]/*` | **A** | Events, news, businesses, services |
| Global search `/search` | **B** | Businesses + news + events + community; not jobs/offers/property |
| Service enquiry `/services/request` | **A** | Lead create + matching (`test:local`, journeys) |
| Events, offers, news (read) | **A/C** | Published content; much is seed/demo |
| Jobs & property (read) | **C** | Seed listings only; **no create workflow** |
| Community browse + post (auth) | **A** | Moderation in admin |
| Reviews (submit + read published) | **A** | Journey tests |
| Join `/join` resident signup | **B** | Local: **audit log only** — does not create `users` row |
| Login | **B** | Local: email match against **seed users only** |
| Account page | **B** | Read-only profile; no edit, no notification link in nav |
| Notifications (in-app) | **B** | Repo + `/account/notifications` exist; limited triggers |
| Message business from profile | **D** | `startMessageThreadAction` exists; **no public UI** |
| Resident lead history | **D** | No “my enquiries” view |
| Newsletter / contact | **B/C** | Consent on join; no mailing integration (**E** email) |

---

## 3. Registered businesses & owners

| Feature | Status | Notes |
|---------|--------|-------|
| Business interest / recruit forms | **A** | Local `businessApplications` |
| Claim listing | **A** | Tested ownership security |
| Business dashboard + profile edit | **A** | Owner actor enforcement |
| Verification scheme | **A** | Frozen; audit suite |
| Leads inbox + status + audit | **A** | Business-scoped updates |
| Offers + events submit/edit/moderate | **A** | Dashboard + admin |
| Messages (reply) | **B** | Dashboard; resident must start thread (no UI) |
| Reviews (read) | **A** | |
| Review responses (owner) | **B** | `respondToReview` + action; **no dashboard UI** |
| Membership tier change (self-serve) | **D** | Admin price edit only |
| Jobs / property (business submit) | **D** | Read repos only |
| Analytics | **D** | Mentioned in plan copy only |
| Featured placement / ads | **D** | |

---

## 4. Founding businesses

| Feature | Status | Notes |
|---------|--------|-------|
| Founding apply form | **A** | Local `foundingApplications` |
| Founding stats (50 slots / window) | **B** | `foundingSlotsUsed` in seed; **no admin approve workflow** |
| Admin founding table | **C** | List only — no status actions |
| Tie-in to membership / pricing | **B** | Interest flag on business apply; manual |
| Automatic founding benefits | **D** | |

---

## 5. Community members

| Feature | Status | Notes |
|---------|--------|-------|
| Community posts + categories | **A** | |
| Comments | **A** | |
| Reactions | **A** | Local store |
| Reports + moderation | **A** | Admin resolve |
| Polls / interest groups | **D** | |
| Contributor news (non-business) | **B** | `/news/submit` — any logged-in user in dev |

---

## 6. Administrators & moderators

| Feature | Status | Notes |
|---------|--------|-------|
| Admin hub | **A** | Businesses, apps, claims, leads, content mod |
| Verification dashboard | **A** | Frozen feature |
| Moderator (events, offers, community, news) | **A** | `canModerate` |
| Lead reassignment | **A** | |
| Membership plan pricing | **B** | Admin edit pence only |
| Founding decisioning | **D** | |
| Regional admin scoping | **D** | Role in types; no territory UI |
| Platform audit log (UI) | **B** | Tail in admin; not searchable |
| Fraud / spam beyond reports | **D** | |

---

## 7. Cross-cutting

| Feature | Status | Notes |
|---------|--------|-------|
| Business verification scheme | **A** | Frozen |
| Email / SMS notifications | **E** | |
| Encrypted file storage | **E** | |
| Playwright E2E | **D** | Script workflows substitute |
| Auth production (magic link, MFA) | **E** | |
| Advanced / federated search | **D** | |

---

## Test coverage map

| Suite | What it proves |
|-------|----------------|
| `test:local` | Store shape, lead matching |
| `test:journeys` | Leads, claims, verification grant, offers, news, reviews, community |
| `test:ownership-security` | Claims, bypass blocked |
| `test:verification-*` | Verification only (frozen) |
| `audit:geography` | 370 settlements |
| `build` / `lint` | Ship-ready compile |

**Gaps not automated:** resident signup→user creation, messaging UI, founding admin, jobs/property CRUD, hosted production behaviour.