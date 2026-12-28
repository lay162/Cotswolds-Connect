# Production decision review (D1–D12, S1–S5)

**Purpose:** Individual review before staging Supabase or any external service activation.  
**Status:** For your approval — **no implementation** implied by this document.  
**Baseline:** Phase 1 design docs (`d7addfd`), reconciliation `fedccb4`, verification **frozen**.

**How to use:** Approve each ID in writing (e.g. “D1: London”) before Stage 1 implementation. Items marked **explicit approval** must not be chosen by engineering alone.

---

## Summary: what needs your decision when

| Timing | Decision IDs |
|--------|----------------|
| **Before staging project exists** | **D1** (region), **D2** (demo accounts policy for staging vs prod) — explicit approval to create staging is separate |
| **Before staging is useful for auth/journeys** | **D3**, **D4** (minimal transactional email or Supabase-only auth mail), **S1**, **S3** |
| **Before production launch** | **D8**, **D11**, **D12**, **S2**, **S4**, **S5** |
| **Can wait (product/commercial scope)** | **D5** (if search ships later), **D6**, **D7**, **D9** (harden before public evidence volume) |
| **Before founding data import** | **D10** |
| **Architecture / policy (record early)** | **D5** (FTS vs extra search service), **D11** (legal) |

---

## Architecture decisions (D1–D12)

### D1 — Supabase region

| | |
|--|--|
| **Plain English** | Which geographic datacentre hosts your Postgres, Auth, and Storage (affects latency and data residency). |
| **Recommended** | **EU West (London)** (`eu-west-2` or Supabase London region as offered). |
| **Why** | UK/EU users; aligns with GDPR expectations and `AUDIT_BASELINE` (no weakening controls). Matches “Cotswolds-first” without blocking future UK regions in schema. |
| **Cost** | Supabase **free tier can host a staging project** in many cases; production often moves to **paid Pro** for PITR (see D8). Region choice does not add a separate fee. |
| **Security / privacy / ops** | Data stays in UK/EU; DPA with Supabase covers processor role. Wrong region is painful to change later (new project + migrate). |
| **Timing** | **Essential before staging** (fixed at project creation). |
| **Affects existing functionality?** | No until app points at Supabase; then latency and legal posture only. |
| **Stakeholder impact** | All users (residents, businesses, staff) once live. |
| **Explicit approval?** | **Yes** — creating any Supabase project. |

---

### D2 — Production demo accounts

| | |
|--|--|
| **Plain English** | Whether seed logins (`admin@demo…`, `resident@demo…`, etc.) exist on the **production** database. |
| **Recommended** | **Exclude from production**; keep demo accounts on **staging only** (and local JSON). |
| **Why** | Shared demo passwords are a known credential risk; production should only have real users. Staging still needs them for regression and demos. |
| **Cost** | None. |
| **Security / privacy / ops** | Removes trivial admin takeover on prod. Staging demo accounts must be labelled and not synced to prod. |
| **Timing** | **Essential before production**; staging can use demos as soon as you import or recreate seed users. |
| **Affects existing functionality?** | Local dev unchanged. Production operators need real admin accounts instead of README demos. |
| **Stakeholder impact** | **Regional admins, moderators, super admins** — real accounts required in prod. Residents/businesses unaffected on staging. |
| **Explicit approval?** | **Yes** — policy on who gets first production `admin` grants. |

---

### D3 — Password migration from local JSON

| | |
|--|--|
| **Plain English** | If any real users exist in a JSON export, how they get credentials in Supabase Auth (hashes are not portable to Supabase the same way). |
| **Recommended** | **Force password reset** (or one-time invite links) for imported real emails; **do not** import `passwordHash` from JSON. |
| **Why** | Secure, standard pattern; avoids bespoke hash bridging. Staging import of demo users can use known passwords via admin API. |
| **Cost** | None beyond email delivery (D4). |
| **Security / privacy / ops** | Users must act on email; plan support if reset fails. Demo/staging-only users can be created with fixed passwords without using this path in prod. |
| **Timing** | **Essential before production** if importing real users; **before staging** only if you import non-demo users into staging. |
| **Affects existing functionality?** | Replaces local scrypt session login with Supabase when env is set — already planned; one-time user friction on first prod login. |
| **Stakeholder impact** | **Residents, business owners**, any imported staff. |
| **Explicit approval?** | **Yes** if any real user emails will be imported. |

---

### D4 — Transactional email provider

| | |
|--|--|
| **Plain English** | Which service sends auth emails (verify, reset), lead notifications, and optional newsletters. |
| **Recommended** | **Resend** for app transactional mail; Supabase Auth can send auth mail built-in for **early staging** only, then unify on Resend for branding/deliverability before production. |
| **Why** | Simple API, good DX; separates marketing from auth over time. **Not required at launch** for browse-only staging tests that skip email. |
| **Cost** | Resend: **free tier** (low volume), then **paid** by volume. Supabase includes basic auth email on free tier with limits. **Paid service** when you exceed free tiers or need production SLA. |
| **Security / privacy / ops** | Processor DPA; SPF/DKIM on your domain. Misconfigured domain hurts deliverability. Secrets in env only. |
| **Timing** | **Staging:** optional until you test signup/reset/leads. **Production:** **essential before public launch** if residents/businesses can register (per baseline PROD-02 — you may defer “full” email if launch is invite-only). |
| **Affects existing functionality?** | Enables real signup and lead emails; in-app notifications can work without D4 on staging. |
| **Stakeholder impact** | **Residents** (verify/reset), **businesses** (lead alerts), **founding** applicants (comms). |
| **Explicit approval?** | **Yes** — provider choice, domain, and whether launch requires email on day one. |

---

### D5 — Search at launch

| | |
|--|--|
| **Plain English** | Whether search uses only Postgres full-text search or also a dedicated search engine (Meilisearch/Typesense). |
| **Recommended** | **Postgres FTS only** for launch; defer managed search cluster. |
| **Why** | Matches current grouped search behaviour; fewer moving parts; `test:search` parity easier. Add Meilisearch when latency or scale demands it. |
| **Cost** | FTS: **included in Supabase/Postgres**. Meilisearch Cloud: **additional paid service** (or self-host ops cost). |
| **Security / privacy / ops** | FTS stays inside RLS-backed queries or materialized views refreshed server-side. External search = another datastore sync and ACL review. |
| **Timing** | **Essential before production search goes live**; staging can ship search later in Stage 5. **Can wait** if launch uses directory/browse only. |
| **Affects existing functionality?** | Implementation detail behind `/search`; aim for UX parity, not redesign. |
| **Stakeholder impact** | **Residents**, **businesses** (discoverability). No impact on verification/founding/admin scope. |
| **Explicit approval?** | **Yes** if adding **paid** Meilisearch/Typesense; FTS-only can be approved as default design. |

---

### D6 — Stripe at launch

| | |
|--|--|
| **Plain English** | Whether businesses can pay for membership online at public launch or admin manages tiers without checkout. |
| **Recommended** | **Admin-only billing at launch** — no Stripe webhooks live; tables remain nullable. Aligns with baseline: paid memberships not assumed required. |
| **Why** | Founding programme is explicitly manual; `PRODUCT_STRATEGY` defers Stripe. Reduces launch scope and PCI/webhook risk. |
| **Cost** | **None** until activated. Stripe: fees per transaction when enabled. |
| **Security / privacy / ops** | Webhook endpoint is high-risk when enabled; defer until D6 flipped. |
| **Timing** | **Can wait** until you approve commercial checkout. Not required for staging. |
| **Affects existing functionality?** | None while off. When on, **business owners** gain self-serve upgrade; must respect **founding price protection** in app + DB. |
| **Stakeholder impact** | **Businesses** (payments), **founding businesses** (price protection rules). |
| **Explicit approval?** | **Yes** — any Stripe account, test/live keys, or go-live date. |

---

### D7 — Property listing submit at launch

| | |
|--|--|
| **Plain English** | Whether users can submit property listings (sale/rent) or only browse seed/read-only property pages. |
| **Recommended** | **Defer** submit/moderate workflow (**LOC-01**); keep browse/search parity for property if needed. |
| **Why** | Baseline marks property submit as optional for launch; avoids new moderation surface before core marketplace is stable. |
| **Cost** | None (feature scope). |
| **Security / privacy / ops** | Fewer user-generated property scams/spam at launch. |
| **Timing** | **Can wait** until post-launch or explicit product priority. |
| **Affects existing functionality?** | Today: read-only property — **preserved**. Adding submit is **new** scope, not regression. |
| **Stakeholder impact** | **Residents/agents** if added later; not verification/founding/regional. |
| **Explicit approval?** | **Yes** when you want LOC-01 in launch scope. |

---

### D8 — Supabase plan / PITR (point-in-time recovery)

| | |
|--|--|
| **Plain English** | Whether production database gets continuous backup/restore (PITR) via Supabase Pro (or equivalent). |
| **Recommended** | **Pro (or tier with PITR) for production only**; staging can remain **Free** unless you want staging PITR for drill practice. |
| **Why** | Migration and human error risk; rollback plan assumes restorable DB. Staging can be rebuilt from migrations. |
| **Cost** | **Paid — Supabase Pro** (pricing varies; typically ~$25+/month per project). Free tier: daily backups limited, **no** fine-grained PITR. |
| **Security / privacy / ops** | Faster recovery from bad import or incident; operational requirement for production, not staging. |
| **Timing** | **Can wait until production project is created**; decide before first production import. |
| **Affects existing functionality?** | No user-visible change. |
| **Stakeholder impact** | None directly; affects business continuity for everyone if disaster. |
| **Explicit approval?** | **Yes** — monthly spend commitment. |

---

### D9 — Virus scan on evidence uploads

| | |
|--|--|
| **Plain English** | Whether uploaded verification/claim files are scanned for malware before staff review. |
| **Recommended** | **Phase 2** — launch with **size + MIME allowlist + private bucket**; add scanning when volume or policy requires. |
| **Why** | Scheme is **frozen** (no rule changes); scanning is infra hardening. Staging can test uploads without vendor scan. |
| **Cost** | Scanning APIs (ClamAV self-host, cloud AV): **optional paid** or ops time. None if deferred. |
| **Security / privacy / ops** | Reduces malware risk to admins opening documents. Files stay private either way. |
| **Timing** | **Can wait** until before high-volume public uploads; **recommended before production** if admins routinely open untrusted files. |
| **Affects existing functionality?** | No change to verification **rules**; only upload pipeline latency/async state. |
| **Stakeholder impact** | **Business verification**, **claims**, **moderators/regional admins** reviewing evidence. |
| **Explicit approval?** | **Yes** if choosing a **paid** scanning vendor. |

---

### D10 — Founding recruitment window on import

| | |
|--|--|
| **Plain English** | When moving to Postgres, whether founding programme dates and slot counts come from your current JSON (`foundingWindowEndsAt`, accepted applications) or a fresh 90-day window. |
| **Recommended** | **Import** window and accepted founding records from the chosen snapshot **if** recruitment is still active; otherwise set dates explicitly in `founding_programmes` to reflect reality. |
| **Why** | Avoids resetting legitimate accepted founding businesses or reopening a closed window by accident. DB triggers must match imported slot count (≤ 50). |
| **Cost** | None. |
| **Security / privacy / ops** | Wrong dates confuse applicants; cap enforcement must match data. |
| **Timing** | **Essential before** founding-related data import (staging or prod). |
| **Affects existing functionality?** | Preserves **founding** behaviour vs `lib/founding/programme.ts`. |
| **Stakeholder impact** | **Founding businesses**, **super/regional admins** approving founding. |
| **Explicit approval?** | **Yes** — business decision on whether window is open/closed at cutover. |

---

### D11 — Audit log retention period

| | |
|--|--|
| **Plain English** | How long platform audit events are kept online (and in archives). |
| **Recommended** | **Legal review**, then implement **2 years online** as engineering default only **after** counsel confirms; do not auto-pick 7 years without advice. |
| **Why** | GDPR/storage cost vs accountability for admin/founding/billing disputes. |
| **Cost** | Longer retention = **more storage** on Supabase (usually modest unless huge volume). Archive to cold storage optional later. |
| **Security / privacy / ops** | Longer logs help incident investigation; shorter helps minimisation. |
| **Timing** | **Essential before production** audit volume; staging can use short TTL. **Can wait** for staging-only testing. |
| **Affects existing functionality?** | Regional admin audit UI may query shorter history if paginated. |
| **Stakeholder impact** | **Regional admins**, **super admins**, compliance. |
| **Explicit approval?** | **Yes** — retention is a legal/compliance choice. |

---

### D12 — Custom domain and CSP

| | |
|--|--|
| **Plain English** | Production URL (e.g. `www.cotswoldsconnect.co.uk`) and Content-Security-Policy allowlists (scripts, images, Supabase, email pixels). |
| **Recommended** | **Single primary production domain**; staging on separate hostname (`staging.` or Vercel preview); document CSP allowlist for Supabase Storage + your CDN only. |
| **Why** | Professional launch, cookie scope, email link consistency. |
| **Cost** | Domain registration (**paid**, annual). Vercel custom domain on applicable plan. |
| **Security / privacy / ops** | CSP reduces XSS impact; misconfiguration can break images/auth redirects. |
| **Timing** | **Staging:** default Vercel URL is fine. **Production:** **essential before public launch**. |
| **Affects existing functionality?** | Redirect rules for `/login` etc.; no change to regional/verification logic. |
| **Stakeholder impact** | All public users (trust/branding). |
| **Explicit approval?** | **Yes** — domain name, DNS, and production go-live URL. |

---

## Security decisions (S1–S5)

### S1 — Signed URL TTL for verification evidence

| | |
|--|--|
| **Plain English** | How long a private download link for verification/claim documents remains valid after an authorised user requests it. |
| **Recommended** | **Short TTL (5 minutes)** for signed URLs, with download mediated by server route that re-checks RLS (design doc default); not 15m unless large files on slow connections prove painful. |
| **Why** | Limits leak window if link is copied; staff can re-request. |
| **Cost** | None. |
| **Security / privacy / ops** | Shorter = better confidentiality; slightly more server round-trips. |
| **Timing** | **Essential before production** private downloads; **before staging** if testing evidence UI on Supabase Storage. |
| **Affects existing functionality?** | Replaces any local dev paths that served evidence inline — **same user journey**, stricter transport. |
| **Stakeholder impact** | **Business verification**, **claims**, **admins/moderators** viewing evidence. |
| **Explicit approval?** | Optional — technical default acceptable if you agree “short-lived links”. **Yes** if you require long-lived shareable links (not recommended). |

---

### S2 — IP logging in audit log

| | |
|--|--|
| **Plain English** | Whether admin/security events store a hashed client IP in `audit_log`. |
| **Recommended** | **Store hashed IP** (salted) for privileged actions; omit for routine content moderation if minimisation preferred. |
| **Why** | Helps abuse investigation; hashing reduces raw PII. |
| **Cost** | Negligible storage. |
| **Security / privacy / ops** | Privacy policy must mention; GDPR lawful basis typically legitimate interest for security. |
| **Timing** | **Can wait until production**; staging optional. |
| **Affects existing functionality?** | Extends audit schema; local JSON audit today has no IP — additive. |
| **Stakeholder impact** | **Admins**; not residents day-to-day. |
| **Explicit approval?** | **Yes** — privacy stance. |

---

### S3 — Moderator access to verification documents

| | |
|--|--|
| **Plain English** | Can **moderators** open verification evidence for any UK business, or only **regional admins** in their counties + **super admins** nationally? |
| **Recommended** | **National read for moderators** on verification **metadata and evidence**, matching local `canModerate` national scope and verification audit tests — **not** widening write access. |
| **Why** | Local product treats moderators as national for moderation queues; changing to regional-only would **alter** behaviour. |
| **Cost** | None. |
| **Security / privacy / ops** | More staff can see sensitive docs — role grant discipline critical. |
| **Timing** | **Essential before staging** RLS is written (policy shape). |
| **Affects existing functionality?** | **Yes** if you choose regional-only — **changes** moderator power vs today. |
| **Stakeholder impact** | **Moderators**, **regional admins**, **businesses** under verification. |
| **Explicit approval?** | **Yes** if deviating from national moderator access (recommended: approve **national read** to preserve parity). |

---

### S4 — CAPTCHA on public forms

| | |
|--|--|
| **Plain English** | Bot protection on `/join`, enquiries, founding apply, newsletter. |
| **Recommended** | **Off on staging**; **enable before production** if abuse observed, or from day one on high-risk forms (founding, contact). hCaptcha or Turnstile. |
| **Why** | Reduces spam; adds friction and third-party script (CSP). |
| **Cost** | Many providers have **free tiers**; enterprise optional. |
| **Security / privacy / ops** | Privacy policy + CSP update; may affect a11y. |
| **Timing** | **Can wait** until pre-launch hardening; not required to create staging. |
| **Affects existing functionality?** | Adds client widget to forms only. |
| **Stakeholder impact** | **Residents**, **businesses** applying/founding. |
| **Explicit approval?** | **Yes** for provider and which forms. |

---

### S5 — WAF (web application firewall)

| | |
|--|--|
| **Plain English** | Extra edge protection (rate limit, bot rules) in front of the app. |
| **Recommended** | **Vercel / platform defaults first**; add **Cloudflare** (or similar) only if you need unified WAF, DDoS, or geo rules later. |
| **Why** | Avoid dual hosting complexity at staging. Rate limits on auth/leads can live in app/Upstash per architecture. |
| **Cost** | Vercel: included basics on plan. Cloudflare: **free tier** possible; advanced **paid**. |
| **Security / privacy / ops** | Another DNS/proxy hop if Cloudflare; TLS termination responsibility clear. |
| **Timing** | **Can wait** until production traffic; not blocking staging. |
| **Affects existing functionality?** | None if configured correctly. |
| **Stakeholder impact** | Indirect (availability). |
| **Explicit approval?** | **Yes** if moving DNS to Cloudflare or paying for WAF tier. |

---

## Decisions that could change architecture or existing behaviour

| ID | Risk if chosen differently |
|----|----------------------------|
| **D5** (+ Meilisearch) | New sync pipeline, second index ACL model — material architecture add. |
| **D6** (Stripe on) | Webhooks, entitlements service, founding price protection coupling. |
| **D7** (Property submit) | New moderation + RLS surface — scope add, not in current journeys. |
| **S3** (Regional-only mod docs) | **Weakens vs local** moderator verification visibility — avoid unless intentional. |
| **D1** (Non-EU region) | Conflicts with stated UK/EU residency preference. |
| **D3** (Import hashes) | Non-standard, likely **insecure** — do not. |

**Preserves 370 settlements & regional structure:** All options above are compatible if migrations and `admin_region_assignments` follow design docs; **no decision here reduces town count or county scoping**.

**Verification scheme frozen:** D9 and S1 affect **delivery** of evidence only, not check rules or outcomes.

---

## Stakeholder impact matrix (at a glance)

| ID | Residents | Businesses | Verification | Founding | Regional admin | Moderator |
|----|-----------|------------|--------------|----------|----------------|-----------|
| D1 | Indirect | Indirect | — | — | — | — |
| D2 | — | — | — | — | Prod login | Prod login |
| D3 | Login | Login | — | — | Staff login | Staff login |
| D4 | Email | Lead email | — | Comms | — | — |
| D5 | Search | Discovery | — | — | — | — |
| D6 | — | Billing | — | Price lock | — | — |
| D7 | Property | Listings | — | — | Mod queue | Mod queue |
| D8 | — | — | — | — | — | — |
| D9 | — | Uploads | Evidence | Claims | Review risk | Review risk |
| D10 | — | — | — | **Core** | Approvals | — |
| D11 | — | — | — | Audit | Audit | — |
| D12 | Site access | Site access | — | — | — | — |
| S1 | — | Evidence UX | **Core** | Claims | View docs | View docs |
| S2 | — | — | — | — | — | — |
| S3 | — | Privacy | **Core** | — | vs mod | **Core** |
| S4 | Forms | Forms | — | Apply | — | — |
| S5 | Availability | Availability | — | — | — | — |

---

## Requires explicit approval (cannot be “auto-decided”)

| Category | Items |
|----------|--------|
| **Spend** | D8 (Supabase Pro), D4 (paid email volume), D5 if Meilisearch, D6 Stripe fees, D12 domain, S5 paid WAF, D9 paid AV |
| **Create/connect services** | Staging/production Supabase, email domain, Stripe account, extra search host |
| **Legal / compliance** | D11 retention, S2 IP logging, D4 newsletter/marketing |
| **Product scope** | D6, D7, D10 window, D4 “email required at launch” |
| **Security posture change** | S3 if regional-only moderators; S1 long TTL links |
| **Production identity** | D2, D3, first admin grants |
| **Branding / go-live** | D12 |

Engineering may implement **defaults you have approved** (e.g. London, FTS-only, short S1 TTL, national S3 read) without further meetings.

---

## Recommended decision schedule

### Block A — Approve **before** authorising a **staging** Supabase project

1. **D1** — Region (London).  
2. **S3** — Moderator verification access (recommend: national read, parity).  
3. **D2** — Demo accounts: allowed on **staging only**, not prod.  
4. **Meta:** Permission to create **staging** project only (no production).

*Optional for staging but useful early:* **D10** (if importing founding), **S1** (if testing evidence downloads).

### Block B — Approve **during staging** (before staging reflects real journeys)

5. **D3** — Password/invite strategy for any non-demo import.  
6. **D4** — Whether staging must send real email (provider + domain) or log-only mode.  
7. **D5** — FTS-only vs paid search (default FTS-only).  
8. **S1** — Evidence URL TTL.

### Block C — Approve **before production** (can wait until staging is green)

9. **D8** — Supabase Pro / PITR on production project.  
10. **D11** — Audit retention (after legal input).  
11. **D12** — Production domain + CSP.  
12. **D2** — Confirm no demo accounts in prod.  
13. **S2**, **S4**, **S5** — IP logging, CAPTCHA, WAF as needed.  
14. **D9** — Malware scanning if required by policy.

### Block D — Approve **only if launch scope includes** (otherwise defer)

15. **D6** — Stripe / paid checkout.  
16. **D7** — Property submit workflow.  
17. **D4** — Full marketing/newsletter provider integration if not needed day one.

---

## Suggested approval template

Copy and fill per decision:

```
D1: [ ] Approve  [ ] Reject  [ ] Defer  — Choice: __________
D2: ...
...
S5: ...
Staging Supabase create: [ ] Approved  Date: ____
Production go-live gate: [ ] Not yet
```

Provisional positions (all **PROPOSED – NOT APPROVED**): `docs/DECISIONS.md`. Update the **Approval record** table there when you approve (implementation phase — no code change until then).