# Decisions log

This file holds **confirmed product decisions** and **provisional production infrastructure positions** awaiting your explicit approval.

**Infrastructure items (D1–D12, S1–S5) below are `PROPOSED – NOT APPROVED` until you change that status in writing.** Nothing in this document authorises project creation, paid services, deployment, or code changes.

**Product focus (Dec 2026):** Production infrastructure work is **PAUSED** until the local platform completion gate in `docs/PRODUCT_COMPLETION_PLAN.md` §9. Decisions remain on file for future use.

**Related:** `docs/PRODUCTION_DECISION_REVIEW.md`, `docs/PRODUCTION_ARCHITECTURE_PROPOSAL.md`, `docs/AUDIT_BASELINE_RECONCILIATION.md` (`fedccb4`).

---

## Confirmed product decisions (unchanged)

| # | Topic | Decision |
|---|--------|----------|
| P1 | **Geography** | **Full Cotswolds from day one** — three fields: `geography_tier`, `national_landscape_status`, `boundary_confidence` (see `docs/GIS_BOUNDARY.md`). No signup restrictions; `launch_areas` marketing-only. UK-wide `regions` model. **370 settlements** preserved in app and migrations (`npm run audit:geography`). |
| P2 | **Supabase (intent)** | **EU (London)** when implemented — subject to infrastructure decision **D1** below. Setup guide: `docs/SUPABASE_SETUP.md`. |
| P3 | **Pricing** | Admin-configurable `membership_plans` — no hard-coded prices in app code. |
| P4 | **Founding programme** | **50 businesses total**. **90-day** recruitment window. **12-month** price protection after accepted terms. No automatic charges. Migration must not reset programme (**D10**). |
| P5 | **Newsletter** | Store consent text/version and timestamp; ESP integration only when approved (**D4**). |
| P6 | **Payments** | No live Stripe until explicitly approved (**D6**). |
| P7 | **Vision** | Scalable multi-region marketplace with regional admins, analytics, verification frozen (`docs/VERIFICATION_FREEZE.md`). |

---

## Mandatory platform requirements (all infrastructure work)

These apply to every staging and production design and implementation phase. They are **not** optional trade-offs.

| Requirement | Meaning |
|-------------|---------|
| **370 settlements** | All settlements and county/district/region relationships as seeded today; verified by geography audit before and after migration. |
| **Roles & regional scope** | Resident, business owner, moderator (national moderation), regional administrator (county-scoped), super administrator (national) — same semantics as local JSON (`lib/admin/regions.ts`, `test:regional-security`). |
| **Verification** | Frozen scheme: rules, check outcomes, public redaction, no public evidence (**S1**, **S3**). |
| **Ownership & claims** | Business ownership, claims, applications, messages, enquiries, notifications, audit history migrated with integrity; nothing weakened vs baseline audit `b49b839`. |
| **Founding** | 50-place maximum, recruitment window, accepted places, 12-month price protection preserved exactly (**D10**). |
| **No assumptions** | Paid email, Stripe, memberships checkout, or other paid services are **not** required at launch unless separately approved. |

---

## Production infrastructure — provisional positions

Status legend: **`PROPOSED – NOT APPROVED`** until you edit status to **APPROVED** with date and initials/name.

### D1 — Supabase region

| Field | Value |
|-------|--------|
| **Status** | **PROPOSED – NOT APPROVED** |
| **Position** | Host staging and production Supabase in **London (UK/EU)** subject to confirmation of Supabase region availability, documented data-residency implications, and applicable DPAs before any project is created. |
| **Design actions** | Before project creation: confirm exact Supabase region id, where Auth/Storage replicas run, and processor documentation for UK GDPR. |
| **If rejected** | Alternative EU region documented with residency trade-off; **no** non-EU default without explicit approval. |

---

### D2 — Demo accounts in production

| Field | Value |
|-------|--------|
| **Status** | **PROPOSED – NOT APPROVED** |
| **Position** | **No demo accounts in production** (`admin@demo…`, shared passwords, etc.). Demo personas remain **local JSON** and **staging only** if needed for regression. |
| **Design actions** | Production bootstrap: named real super-admin grants only; runbook for first admin; staging may recreate demo users via seed/import. |

---

### D3 — Password migration and account activation

| Field | Value |
|-------|--------|
| **Status** | **PROPOSED – NOT APPROVED** |
| **Position** | **Do not import** existing local JSON `passwordHash` values without a **verified compatibility and security assessment** (expected outcome: import is **not** approved). Design a **secure account activation and password-reset process** for all residents and businesses moved to Supabase Auth. |

#### Proposed user migration and activation journey

```mermaid
flowchart TD
  A[Export user row from JSON] --> B{Email still valid?}
  B -->|Yes| C[Create auth user - unconfirmed or invite]
  C --> D[Send activation / set-password link]
  D --> E[User sets password via Supabase secure flow]
  E --> F[Profile + roles + business_owners linked via legacy_id_map]
  B -->|No / bounced| G[Account pending - no password set]
  G --> H[User contacts support OR admin verified identity]
  H --> I[Admin updates email in Auth + profile]
  I --> D
  F --> J[Optional: prompt email verify before write actions]
```

| Step | Detail |
|------|--------|
| **1. Inventory** | Export `users[]`: email, `role`, `businessId`, `adminRegionSlugs`, `legacy id`. Mark demo emails (`.local`) → **staging only** per **D2**. |
| **2. Create identity** | Service role creates `auth.users` with **no password** (or random unknown) until user completes activation; store `legacy_user_id_map`. |
| **3. Activation email** | Single-use **set password** / invite link (Supabase built-in or approved provider later per **D4**). Link expires per Auth settings. |
| **4. First login** | User sets password; session via SSR cookies; `profiles` + `user_roles` + `admin_region_assignments` already attached. |
| **5. Email verification** | Before sensitive actions (messages, posts, claims), require `email_confirmed_at` if policy enabled. |
| **6. Business owners** | Activation covers the **login**; `business_owners` row must exist before dashboard access (unchanged rule). |
| **7. Cannot access original email** | Account remains **pending**; user uses support channel. **Admin process:** verify identity (manual, out-of-band); update email via Auth admin API; re-send activation to **new** email; audit log `account_email_change` + actor. No password reset to an unverified new email without identity check. |
| **8. No email at all** | Do not create orphan auth users with fabricated emails; hold row in `migration_pending_users` until contactable email exists. |
| **9. Communicate cutover** | Advance notice: local passwords will **not** carry over; users must activate once. |

**Staging vs production:** Staging may use fixed passwords for demo users only; production path must follow activation flow above.

---

### D4 — Email delivery (no paid provider until approved)

| Field | Value |
|-------|--------|
| **Status** | **PROPOSED – NOT APPROVED** |
| **Position** | **No paid email provider** until you explicitly approve provider, budget, and domain. Design **staging** and **production** email requirements **separately**. |

| Environment | Proposed requirement |
|-------------|----------------------|
| **Staging** | **Minimum:** Supabase Auth default mail (if enabled) for password/invite testing **or** `EMAIL_DELIVERY_MODE=log` (no external send) with manual token copy for testers. **No** paid ESP required to stand up DB/auth. In-app notifications and DB-persisted notifications testable without email. |
| **Production (pre-launch design)** | Document events needing email: auth verify/reset, lead assignment, optional message digest, newsletter (if enabled). Each event: template owner, lawful basis, unsubscribe path. **Provider selection = blank** until approval. |
| **Launch without paid ESP** | Only viable for **closed** or **invite-only** launch with limited auth email via Supabase; public open registration realistically needs approved transactional email — flag as **launch gate**, not staging gate. |

---

### D5 — Search

| Field | Value |
|-------|--------|
| **Status** | **PROPOSED – NOT APPROVED** |
| **Position** | **PostgreSQL full-text search** initially. **No Meilisearch** (or other paid search cluster) unless separately proposed and approved. |
| **Design actions** | `search_documents` materialized view + refresh strategy; parity with `test:search` on staging before prod. |

---

### D6 — Stripe / payments

| Field | Value |
|-------|--------|
| **Status** | **PROPOSED – NOT APPROVED** |
| **Position** | **No Stripe checkout or payment processing at launch** unless separately approved. Admin-managed membership tiers and founding (manual) remain valid. |
| **Design actions** | Keep `stripe_*` columns nullable; no webhook routes enabled; founding price protection independent of Stripe until **D6** approved. |

---

### D7 — Property submission

| Field | Value |
|-------|--------|
| **Status** | **PROPOSED – NOT APPROVED** |
| **Position** | Property **submit/moderate** remains **deferred** (**LOC-01**) unless property is added to an **approved launch scope** document. Browse/read seed behaviour unchanged. |

---

### D8 — Backups, recovery and PITR (cost comparison required)

| Field | Value |
|-------|--------|
| **Status** | **PROPOSED – NOT APPROVED** |
| **Position** | **Do not recommend a paid Supabase tier** until a **full backup, recovery and PITR cost comparison** is delivered for your review. |

#### Proposed comparison deliverable (design doc / appendix — not yet written)

| Option | Backup mechanism | Typical RPO / RTO | Cost notes | Suitable for |
|--------|------------------|-------------------|------------|--------------|
| **Free tier** | Daily backups, limited retention | RPO up to 24h; RTO hours (rebuild) | **No PITR fee** | Staging rebuild-from-migrations |
| **Pro + PITR** | Point-in-time + backups | RPO minutes; RTO sub-hour with drill | **Paid monthly per project** | Production candidate |
| **Logical export** | Weekly `pg_dump` to secure storage | RPO to last dump | Storage + ops time | Complement to either tier |
| **App rollback** | Vercel/git tags | Code-only | Hosting plan | Complements DB restore |

**Approval gate:** You approve **tier + budget** after reviewing the completed comparison; staging may remain on free tier if acceptable risk.

---

### D9 — Private uploads (security controls; scanning phased)

| Field | Value |
|-------|--------|
| **Status** | **PROPOSED – NOT APPROVED** |
| **Position** | Private verification and claim uploads must enforce **file type allowlist**, **max size**, **private bucket only**, **no public ACL**, **server-authorised download** (**S1**). **Virus scanning may be phased**; **unsafe or disallowed files must never become publicly accessible** (reject or quarantine server-side; never promote to `public-media`). |
| **Design actions** | Upload token issued only after auth check; MIME sniff + extension rules; blocked types logged to audit; optional async scan flag before admin “open” workflow (phase 2). |

---

### D10 — Founding programme migration

| Field | Value |
|-------|--------|
| **Status** | **PROPOSED – NOT APPROVED** |
| **Position** | **Preserve exactly:** founding applications, accepted places, recruitment start/end dates, slot count (≤ 50), per-business **12-month price protection** entitlements, and linked business records. **Do not reset** the founding programme during migration. |
| **Design actions** | Import script maps JSON → `founding_programmes`, `founding_applications`, business founding fields; DB enforcement must match `test:founding-integrity`; accept/reject triggers respect existing accepted count. |

---

### D11 — Audit retention and deletion (framework — no fixed 2-year default)

| Field | Value |
|-------|--------|
| **Status** | **PROPOSED – NOT APPROVED** |
| **Position** | **Do not adopt a fixed two-year retention period** without a documented **legal, operational and data-protection assessment**. Implement a **retention and deletion framework** first; numeric retention is an output of that assessment. |

#### Proposed audit retention and deletion framework

| Phase | Activity |
|-------|----------|
| **1. Classify events** | Tag `audit_log.action` into tiers: **security** (role grants, evidence access), **commercial** (founding accept, plan changes), **content** (moderation), **operational** (settings). |
| **2. Legal review** | For each tier: lawful basis, minimum retention required (regulatory/accounting), maximum under GDPR data minimisation. |
| **3. Operational need** | Regional admin dispute resolution, fraud investigations — define who needs how much history online. |
| **4. Technical tiers** | **Hot** (queryable in Supabase, e.g. 12–24 months — *number TBD by review*), **Warm** (annual archive export to secure object storage), **Cold** (legal hold only). |
| **5. Deletion rules** | Automated purge of hot rows past approved age **except** legal hold flag; archive job idempotent; purges logged meta-audit. |
| **6. Subject rights** | Erasure requests: redact or anonymise `actor_user_id` / PII in `detail` where retention law allows; never delete financial/founding audit required by law. |
| **7. Acceptance** | Document signed retention schedule in this file under **APPROVED** section only after your sign-off. |

**Until approval:** Staging may retain all audit rows; no purge job in production without **D11 APPROVED**.

---

### D12 — Domains and launch

| Field | Value |
|-------|--------|
| **Status** | **PROPOSED – NOT APPROVED** |
| **Position** | **Separate staging and production hostnames.** No domain purchase, DNS cutover, or public launch without explicit approval. |
| **Design actions** | Staging: Vercel preview or `staging.*` placeholder in docs only; production domain and CSP allowlist documented when **D12** approved. |

---

### S1 — Verification evidence download URLs

| Field | Value |
|-------|--------|
| **Status** | **PROPOSED – NOT APPROVED** |
| **Position** | **Five-minute** signed URL TTL (or shorter if needed); **every access** re-validates authorisation server-side (session + RLS / role check) before issuing or refreshing URL. No long-lived public links. |

---

### S2 — Hashed IP logging

| Field | Value |
|-------|--------|
| **Status** | **PROPOSED – NOT APPROVED** |
| **Position** | **Defer** hashed IP logging in `audit_log` pending **privacy assessment**. Treat hashed IPs as **potentially personal data** in DPIA/LIA. |
| **Interim** | Audit without IP until assessment approves collection, hashing algorithm, retention, and disclosure. |

---

### S3 — Moderator access to verification documents

| Field | Value |
|-------|--------|
| **Status** | **PROPOSED – NOT APPROVED** |
| **Position** | **Preserve national moderator read access** to verification documents and metadata (parity with local JSON and `test:verification-audit`). **Do not** reduce moderators to regional-only evidence access unless explicitly approved as a **policy change** (would weaken baseline). |

---

### S4 — CAPTCHA

| Field | Value |
|-------|--------|
| **Status** | **PROPOSED – NOT APPROVED** |
| **Position** | **Defer** CAPTCHA until justified by abuse metrics on staging or production. Rate limiting and server validation remain. |

---

### S5 — WAF

| Field | Value |
|-------|--------|
| **Status** | **PROPOSED – NOT APPROVED** |
| **Position** | Rely on **existing hosting protections** (Vercel/platform TLS, app rate limits) initially. **Assess additional WAF costs and benefits** before Cloudflare or paid WAF implementation. |

---

## Staging gate: what must be resolved before creating a staging Supabase project

You asked which decisions are **genuinely required before staging** vs **during staging**.

### Required before staging project creation (your explicit approval)

| ID | Why it blocks project creation or schema direction |
|----|-----------------------------------------------------|
| **D1** | Region and residency confirmation — project is created in a specific region. |
| **Meta** | **Explicit approval to create staging project only** (not production, not paid services blanket). |

### Strongly recommended before staging (RLS/schema design; can document as PROPOSED positions without blocking empty project)

| ID | Why |
|----|-----|
| **S3** | RLS policies must encode national moderator read — wrong policy is expensive to fix. |
| **D2** | Clarifies no demo users in prod; shapes staging seed approach. |
| **D10** | Shapes import scripts and founding triggers if staging will load founding data. |
| **D9** | Bucket layout and upload API contract. |
| **S1** | Evidence route design for private bucket. |

*Your provisional text for **D2, D10, S3, S9, S1** is already captured above as PROPOSED; approving **staging** should include at minimum **D1 + meta** plus your comfort that PROPOSED positions for S3/D9/S1 match intent.*

### Can safely be resolved **during** staging (before production)

| ID | Notes |
|----|--------|
| **D3** | Activation flow built and tested on staging with test users; production comms timing later. |
| **D4** | Staging can use log-only or Supabase auth mail; paid ESP decision deferred. |
| **D5** | FTS implemented when search adapter is wired; browse-only staging works without it initially. |
| **D6** | Unchanged deferral. |
| **D7** | Unchanged deferral. |
| **D8** | Cost comparison completed while staging runs on free tier. |
| **D11** | Framework drafted during staging; retention numbers before prod. |
| **D12** | Staging URL sufficient; production domain later. |
| **S2** | Privacy assessment in parallel. |
| **S4** | After observing abuse. |
| **S5** | After traffic/cost review. |

---

## Approval record (empty — for you to fill)

Do **not** treat assistant or engineering updates as approval.

| ID | Status | Approved by | Date | Notes |
|----|--------|-------------|------|-------|
| D1 | PROPOSED – NOT APPROVED | | | |
| D2 | PROPOSED – NOT APPROVED | | | |
| D3 | PROPOSED – NOT APPROVED | | | |
| D4 | PROPOSED – NOT APPROVED | | | |
| D5 | PROPOSED – NOT APPROVED | | | |
| D6 | PROPOSED – NOT APPROVED | | | |
| D7 | PROPOSED – NOT APPROVED | | | |
| D8 | PROPOSED – NOT APPROVED | | | |
| D9 | PROPOSED – NOT APPROVED | | | |
| D10 | PROPOSED – NOT APPROVED | | | |
| D11 | PROPOSED – NOT APPROVED | | | |
| D12 | PROPOSED – NOT APPROVED | | | |
| S1 | PROPOSED – NOT APPROVED | | | |
| S2 | PROPOSED – NOT APPROVED | | | |
| S3 | PROPOSED – NOT APPROVED | | | |
| S4 | PROPOSED – NOT APPROVED | | | |
| S5 | PROPOSED – NOT APPROVED | | | |
| Staging Supabase project create | **NOT APPROVED** | | | |

---

## Village additions (unchanged)

To add settlements after launch: admin location manager (when shipped) or append to `lib/data/cotswolds-settlements.ts` and run `npm run db:seed-sql` until admin UI ships; maintain **370+** audit discipline.