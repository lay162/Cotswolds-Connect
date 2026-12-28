# Production security requirements (design only)

**Phase:** 1 — Production Infrastructure Design  
**Baseline:** `fedccb4`, audit `b49b839`  
**Goal:** Production security **≥** local JSON controls; verification scheme **frozen**

**Related:** `docs/PRODUCTION_ARCHITECTURE_PROPOSAL.md`, `docs/VERIFICATION_FREEZE.md`, `docs/REGIONAL_ADMIN.md`

---

## 1. Security objectives

1. **Confidentiality** — Verification documents, claim evidence, audit payloads, and PII not exposed to anonymous or cross-tenant users.  
2. **Integrity** — Founding cap, price protection, and verification check outcomes cannot be bypassed via client tampering.  
3. **Availability** — Rate limiting and backups per migration plan.  
4. **Accountability** — Append-only audit trail for privileged actions.  
5. **Least privilege** — RLS + server-side scope checks; service role minimised.

---

## 2. Threat model (summary)

| Threat | Control |
|--------|---------|
| Anonymous read of verification evidence | Private bucket; no SELECT policies; no catalog join |
| Forged `region_slug` widening admin view | Scope from entity geography only (`test:regional-security`) |
| Self-granted admin | No user INSERT on `user_roles`; trigger `prevent_self_role_grant` |
| JWT role tampering | Roles from DB joins, not client claims |
| IDOR on messages/leads | Participant / owner RLS |
| Mass assignment on business profile | Column-level or server action allowlist |
| Stripe webhook spoof | Signature verify + service role only |
| SSRF via image optimizer | Allowlisted storage domains only (PROD-05) |
| Credential stuffing | Supabase rate limits + optional CAPTCHA on auth |

---

## 3. Identity & authentication

| Requirement | Implementation |
|-------------|----------------|
| Unique human accounts | Supabase Auth email uniqueness |
| Password policy | Supabase defaults + optional strengthen |
| Session cookies | HttpOnly, Secure, SameSite=Lax (SSR package) |
| Logout | Invalidate session server-side |
| Elevated sessions | Re-auth for sensitive admin actions (recommended Phase 2) |
| Service role key | Vercel server env only; never edge client bundle |
| Demo accounts | Not on production (decision D2) |

**Migration:** Do not export password hashes to weak formats; force reset (D3).

---

## 4. RBAC & regional scope

### 4.1 Role definitions (unchanged semantics)

| Role | Scope | Capabilities (summary) |
|------|-------|-------------------------|
| `resident` | Self | Profile, enquiries, messages, community create (pending) |
| `business_owner` | Linked `business_id`s | Dashboard, leads, offers/events for own business |
| `contributor` | Granted | News submit (pending) |
| `moderator` | **National** | Moderation queues (`canModerate`) |
| `regional_admin` | **Assigned counties** via `admin_region_assignments` | Admin hub, audit, analytics within scope |
| `admin` | National | Full config; maps app `super_admin` |

### 4.2 Regional scope rules

- Resolve `town_id` → `county_id` → compare to expanded assignment slugs (`cotswolds-gloucestershire` → Gloucestershire).  
- **`admin`:** bypass county filter.  
- **`moderator`:** bypass county filter for **moderation** only (not regional analytics unless also granted).  
- Query parameters **must not** widen scope (parity with local `scope-guard`).

### 4.3 Proposed `admin_region_assignments`

```sql
create table public.admin_regions (
  slug text primary key, -- e.g. cotswolds-gloucestershire
  name text not null,
  platform_area_slug text not null default 'cotswolds'
);

create table public.admin_region_assignments (
  user_id uuid not null references auth.users (id) on delete cascade,
  admin_region_slug text not null references public.admin_regions (slug),
  granted_by uuid references auth.users (id),
  granted_at timestamptz not null default now(),
  primary key (user_id, admin_region_slug)
);
```

Seed `admin_regions` from `lib/admin/regions.ts`.

---

## 5. Row Level Security policy catalogue

RLS **enabled on all** user-data and content tables. Below: intended policies (implement in gap migration).

### 5.1 Geography & taxonomy

| Table | anon | authenticated |
|-------|------|----------------|
| `regions`, `towns`, `categories`, `interest_topics` | SELECT active | SELECT active |
| `launch_areas` | SELECT | SELECT |

### 5.2 Profiles & roles

| Table | Policy |
|-------|--------|
| `profiles` | SELECT/UPDATE own row only |
| `user_roles` | SELECT own; **no** INSERT/UPDATE/DELETE for authenticated |
| `admin_region_assignments` | SELECT own; admin service-managed |

### 5.3 Businesses

| Table | anon | resident | business_owner | staff |
|-------|------|----------|----------------|-------|
| `businesses` | SELECT `status=approved` | + own drafts if any | SELECT/UPDATE owned via `business_owners` | ALL scoped |
| `business_owners` | — | — | SELECT own links | admin |
| `business_memberships` | — | — | SELECT own business | admin / regional scoped |

**Regional staff UPDATE:** only if business primary town county in scope.

### 5.4 Founding

| Table | anon | authenticated | admin |
|-------|------|-----------------|-------|
| `founding_programmes` | SELECT active | SELECT active | ALL |
| `founding_applications` | INSERT | SELECT own email? (use magic link or post-login) | ALL / regional scoped |

**Accept founding:** only via `accept_founding_application(uuid)` security definer enforcing cap + window + price protection fields.

### 5.5 Verification & claims (**critical**)

| Table | anon | business_owner | regional_admin | admin |
|-------|------|----------------|----------------|-------|
| `business_verification_cases` | **deny** | SELECT own business case | SELECT in scope | ALL |
| `verification_checks` | **deny** | SELECT own | SELECT in scope | ALL |
| `verification_documents` | **deny** | SELECT metadata own case | SELECT metadata in scope | ALL |
| `verification_appeals` | **deny** | INSERT/SELECT own | SELECT in scope | ALL |
| `business_claims` | **deny** | SELECT/INSERT own | SELECT in scope | ALL |

**Document bytes:** Served only through `GET /api/private/evidence` server route using service role `createSignedUrl` after RLS check on metadata row.

Public directory queries **must not** join these tables (equivalent to `readPublicCatalog` / `sanitizeForPublicCatalog`).

### 5.6 Content (news, events, offers, jobs, property, community)

| Pattern | Rule |
|---------|------|
| Public read | `status = 'approved'` AND (`published_at` null OR `published_at <= now()`) AND (`expires_at` null OR `expires_at > now()`) |
| Author | SELECT/UPDATE own while `pending`/`draft` |
| Insert | authenticated; forced `status = pending` |
| Moderate | `can_moderate_nationally()` OR (`regional_admin` AND in scope) |
| Sample flag | `is_sample` visible to all readers — never implies verified |

### 5.7 Leads & service requests

| Table | Rule |
|-------|------|
| `service_requests` | Resident SELECT/INSERT own; business SELECT via `lead_assignments`; staff per scope |
| `lead_assignments` | Business SELECT where `business_id` owned; UPDATE status by owner or staff |

### 5.8 Messaging

| Table | Rule |
|-------|------|
| `conversations` | SELECT if participant |
| `messages` | SELECT if participant; INSERT if participant and `sender_id = auth.uid()` |

### 5.9 Notifications

| Table | Rule |
|-------|------|
| `notifications` | SELECT/UPDATE (`read_at`) own user only |
| `notification_preferences` | SELECT/UPDATE own |

### 5.10 Audit & analytics

| Table | Rule |
|-------|------|
| `audit_log` | INSERT via `log_audit()` only; SELECT admin national or regional filtered by `region_slug` / entity scope |
| `business_profile_views` | INSERT server-side; SELECT aggregated for owners |

### 5.11 Stripe (future)

| Table | Rule |
|-------|------|
| `stripe_customers` | business_owner SELECT own; writes service role only |
| Webhook handler | No user context; service role |

---

## 6. Storage security

| Bucket | Public listing | anon read | authenticated read | write |
|--------|----------------|-----------|-------------------|-------|
| `public-media` | Disabled | objects referenced by URL path only | via public URL | business_owner/staff upload with policy path prefix `{business_id}/` |
| `private-verification` | Disabled | **deny** | deny direct; signed URL after auth check | owner upload to own case prefix; staff read |

**Requirements:**

- Object paths include non-guessable segment (uuid).  
- Content-Type validated server-side.  
- Max size enforced before upload token issued.  
- Optional malware scan before marking document active (D9).

---

## 7. Application-layer controls (retained)

| Control | Local today | Production |
|---------|-------------|------------|
| Server actions origin check | Yes | Retain |
| Zod validation | Yes | Retain |
| `readPublicCatalog` redaction | Yes | Repository must not expose cases |
| Middleware auth gates | `/account`, `/dashboard`, `/admin` | Retain with Supabase session |
| Rate limits | Auth tests | Upstash or edge middleware |
| CSP headers | Partial | Complete in `next.config` |

---

## 8. Verification scheme (frozen)

**No rule changes** during infrastructure work.

| Requirement | Detail |
|-------------|--------|
| Per-check outcomes | Persist all `VerificationCheckId` rows |
| Badge eligibility | Same rules as `lib/verification/` — DB stores outcomes only |
| External lookups | `providerRef` not public |
| Documents | Metadata in DB; bytes private |
| Regression | `test:verification-audit`, `test:verification-scheme` on staging |

---

## 9. Founding programme integrity

| Requirement | Enforcement |
|-------------|-------------|
| Max 50 members | DB trigger on accept |
| 90-day recruitment window | Check `recruitment_ends_at` in definer function |
| 12-month price protection | Set `founding_price_protected_until`; block plan price override in app + DB check |
| Admin-only accept | No user-facing accept action |
| Audit | `log_audit` on accept/reject |

Match `test:founding-integrity` behaviour.

---

## 10. Email & notifications security

| Requirement | Detail |
|-------------|--------|
| No secret keys in client | Server-only |
| PII in email | Minimise; TLS in transit |
| Unsubscribe | Signed links for marketing |
| Lead emails | Include business only assigned leads |
| Outbox | Idempotency keys to prevent duplicate sends |

---

## 11. Logging, monitoring & incident response

| Event | Log destination | Retention |
|-------|-----------------|-----------|
| Auth failures | Supabase + app | 90d |
| Admin role grant | `audit_log` | per §15 architecture |
| Verification document access | `audit_log` action `verification_document_access` | 2y |
| Stripe webhooks | App structured log | 90d |
| 5xx errors | Vercel + optional Sentry | 90d |

**Incident:** Rotate service role + Stripe secrets; force logout if auth compromise suspected.

---

## 12. Data protection & privacy

| Requirement | Implementation |
|-------------|----------------|
| Lawful basis | `newsletter_consents.lawful_basis`; enquiry consent on `service_requests` |
| Consent version | Store `consent_version` on signup/enquiry |
| Right of access | Server-generated export (profile, messages, requests) |
| Right to erasure | Anonymise where legal retention conflicts; delete storage objects |
| Data residency | EU Supabase region (D1) |
| Processor agreements | Supabase, Vercel, email provider DPAs |

Retention defaults: see architecture proposal §15; **legal review** before implementation.

---

## 13. Compliance checklist (pre-production)

- [ ] RLS enabled on every table in `public` with data  
- [ ] No `USING (true)` SELECT on sensitive tables  
- [ ] Service role not used in client bundles  
- [ ] Private bucket has zero public policies  
- [ ] Verification regression tests pass on staging  
- [ ] Regional security tests pass on staging  
- [ ] Ownership security tests pass on staging  
- [ ] Founding integrity tests pass on staging  
- [ ] CSP and HTTPS enforced on production domain  
- [ ] Secrets rotation runbook drafted  
- [ ] Backup restore drill completed  

---

## 14. Acceptance criteria (security design)

- Policies cover all roles in §4.1 with **no weaker** access than local JSON.  
- Verification evidence exposure risk mitigated to **residual low** with checklist §13.  
- You approve storage and RLS approach before SQL implementation.  
- Penetration test or third-party review scheduled before public launch (recommended).

---

## 15. Decisions requiring approval (security-specific)

| ID | Topic | Options |
|----|-------|---------|
| S1 | Signed URL TTL for evidence | 60s vs 15m |
| S2 | IP logging in `audit_log` | Store hashed IP vs omit |
| S3 | Moderator access to verification docs | National vs assignment-only |
| S4 | CAPTCHA on public forms | hCaptcha on join/enquiry |
| S5 | WAF | Vercel vs Cloudflare |

Default recommendations: **S1** 5 minutes server-mediated download; **S2** hashed IP; **S3** national for moderation (match local); **S4** enable if abuse; **S5** Vercel baseline first.