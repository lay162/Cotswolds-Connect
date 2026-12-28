# Prioritised platform roadmap (local JSON first)

**Goal:** Make Cotswolds Connect **genuinely usable** for residents, businesses, founding applicants, community members, and staff — **without Supabase, payments, or deployment**.

**Verification:** frozen (`docs/VERIFICATION_FREEZE.md`) — do not expand unless defect.

**Canonical implementation target:** GitHub `main`, `lay162/Cotswolds-Connect`.

---

## How to read priorities

| Priority | Meaning |
|----------|---------|
| **P0** | Blocks a persona from completing core journeys in local dev |
| **P1** | High value; completes major marketplace loops |
| **P2** | Improves discovery, trust, or ops efficiency |
| **P3** | Nice-to-have before Supabase; can wait |

**Dependencies:** `→` must land first. **Ext** = external / production only (out of scope until you approve).

---

## P0 — Core usability (local JSON)

### P0.1 Resident identity loop — **done** (local JSON, Dec 2026)

Implemented: `/join` creates users with scrypt passwords, `/login` session, `/account` profile edit, middleware on `/account/*`.

### P0.1 (historical scope)

| Item | Why | Depends | Status |
|------|-----|---------|--------|
| `/join` creates a **resident `users` row** (or links by email) | Today signup only writes audit — cannot sign in as new resident | — | **B→A** |
| Optional passwordless **dev invite** or clear “use seed emails” UX | Reduces confusion until Supabase | P0.1 | **B** |

### P0.2 Resident ↔ business contact

| Item | Why | Depends | Status |
|------|-----|---------|--------|
| **Message business** form on `/business/[slug]` | `startMessageThreadAction` exists; no UI — residents cannot message | Login | **D→A** |
| Link to `/dashboard/messages` or `/account/notifications` from account nav | Discoverability | P0.2 | **B** |

### P0.3 Founding programme operations

| Item | Why | Depends | Status |
|------|-----|---------|--------|
| Admin **approve / reject / invite** founding applications | List-only UI today | — | **D→A** |
| Update `foundingSlotsUsed` + audit on accept | Enforces 50-slot narrative | Founding admin | **B** |
| Surface founding status to applicant (email later **Ext**) | Trust | Founding admin | **B** |

### P0.4 Account & session clarity

| Item | Why | Depends | Status |
|------|-----|---------|--------|
| **Edit profile** (display name, home town, interests) | Account is read-only | P0.1 | **B** |
| Document **local dev accounts** on `/login` (already partial) | Onboarding | — | **B** |

---

## P1 — Complete business & marketplace loops

### P1.1 Business publishing (parity with offers/events)

| Item | Why | Depends | Status |
|------|-----|---------|--------|
| **Jobs:** business submit → pending → admin approve | Jobs page is seed-only | Dashboard pattern | **D** |
| **Property:** list + enquiry capture OR defer with honest empty state | Seed-only today | Product call | **C/D** |
| **Review responses** UI on dashboard | API exists | — | **B** |

### P1.2 Leads & CRM-lite

| Item | Why | Depends | Status |
|------|-----|---------|--------|
| **Resident “my enquiries”** (leads linked to `residentUserId`) | Closure loop | P0.1 | **D** |
| Lead email notifications | **Ext** — Resend/queue | Supabase optional | **E** |

### P1.3 Membership (no Stripe)

| Item | Why | Depends | Status |
|------|-----|---------|--------|
| Admin **assign `membershipCode`** per business | Unlocks lead eligibility rules | — | **D** |
| Dashboard **read-only** plan + founding status | Businesses understand tier | P0.3, P1.3 | **B** |

### P1.4 Moderation & editorial

| Item | Why | Depends | Status |
|------|-----|---------|--------|
| News **draft / reject reason** to contributor | Fairness | Exists partial | **B** |
| Review **report** flow (if not wired to admin) | Trust | Check admin | **B** |

---

## P2 — Discovery & community depth

| Item | Why | Depends |
|------|-----|---------|
| Global search includes **offers, jobs, property** | Single search bar expectation | P1.1 |
| Town hub filters (category, open now placeholder) | Visitor UX | — |
| Notification **preferences** (in-app mute per type) | Messaging prefs note in register | — |
| Community **category filters** + pinned notices | Moderator tools | — |
| `docs/QA_JOURNEYS.md` checklist + optional Playwright later | Regression | P0 complete |

---

## P3 — Admin scale (pre-regional)

| Item | Why | Depends |
|------|-----|---------|
| **Regional admin** town/county scoping in admin lists | Role exists, no filter | Geography |
| Searchable **audit log** | Ops | — |
| Business **analytics preview** (static metrics from store) | Plan marketing | — |

---

## Explicitly deferred (external or post-local)

| Item | Dependency |
|------|------------|
| Supabase Auth + RLS + hosted writes | **Ext** — your approval |
| Stripe subscriptions | **Ext** — no payments in local stage |
| Email / SMS delivery | **Ext** |
| Verification evidence file storage | **Ext** — frozen scheme metadata-only |
| Typesense / advanced search index | **Ext** |
| Featured ads / billing | **Ext** |
| Polls, interest groups | **D** — not started |
| Deploy / publish website | **Out of scope per your instruction** |

---

## Recommended delivery order (sprints)

1. **P0.1 → P0.2 → P0.4** — residents can register, message, and manage profile locally.  
2. **P0.3 → P1.3** — founding + membership visible and operable by admin.  
3. **P1.1 → P1.2** — jobs + enquiry history; review replies UI.  
4. **P2** — search and notification prefs.  
5. **P3** — regional admin and audit tooling.

After each sprint: extend `test:journeys` (not verification tests unless defect), update `FEATURE_REGISTER.md`, `npm run build`.

---

## Sign-off for “local JSON platform complete”

Treat the platform as **ready for Supabase integration planning** when:

- P0 items are **A** in the audit matrix, and  
- P1.1 (jobs) and P1.3 (membership assign) are **A**, and  
- Journey tests cover new flows.

Until then, status is: **strong browse + business operations in dev; resident and founding loops incomplete.**