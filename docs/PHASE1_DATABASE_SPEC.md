# Phase 1 — Database specification (review only)

**Status:** Design complete for future Supabase application. **Do not execute** until you create a Supabase project and approve staging migration.

Builds on existing migrations (`20251227200000` … `20251228200000_geography_three_fields`).

---

## Design principles

1. **`region_id` on all market content** — today `cotswolds`; future UK regions without schema rebuild.
2. **`town_id` optional** — settlement-scoped discovery; null = region-wide.
3. **RLS everywhere** — anon reads only published/approved rows; writes via authenticated role + policies.
4. **No self-granted admin** — elevated roles only via `service_role` or security-definer functions.
5. **`is_sample`** — seed/demo rows; never presented as verified real businesses.
6. **Audit** — append-only `audit_log` for admin and billing-sensitive actions.
7. **Founding cap** — enforced in DB: `founding_programmes.max_members = 50`, recruitment window 90 days, 12-month price protection on membership row.

---

## Role model

| Role | Capabilities |
|------|----------------|
| **resident** | Profile, community (create pending mod), enquiries, messages, polls (vote), reviews (own), join groups |
| **business_owner** | Linked business profile, leads inbox, events/offers CRUD (pending), analytics (own), respond to reviews |
| **contributor** | Publish news (pending) where granted |
| **moderator** | Approve/reject community, events, news; reports queue |
| **regional_admin** | Moderation + geography notes + metrics within `region_id` |
| **admin** | Full platform config, businesses, founding, plans, featured placements, user role grants (not self) |

Auth identity: `auth.users.id` = `profiles.id`.

---

## New tables (summary)

See `supabase/migrations/20260128120000_phase1_platform_extension.sql` for DDL.

### Leads

- `service_requests` — resident enquiry (category, town, description, consent, status pipeline).
- `lead_assignments` — M:N business ↔ request; `status` per assignee.
- `lead_status_events` — audit trail per request.

### Community

- `community_posts`, `community_comments`, `post_reactions`, `content_reports`.
- `interest_groups`, `interest_group_members` (resident groups).
- `polls`, `poll_options`, `poll_votes`.

### Editorial / marketplace content

- `news_articles`, `events`, `offers`, `job_listings`, `property_listings`.
- Shared: `status` (draft/pending/approved/rejected), `published_at`, `author_id`, `business_id?`, `town_id?`, `region_id`.

### Trust

- `business_reviews` (moderated), `review_responses` (business owner).

### Messaging & notifications

- `conversations`, `conversation_participants`, `messages`.
- `notifications`, `notification_preferences`.

### Commercial (no live Stripe yet)

- `stripe_customers`, `stripe_subscriptions` (nullable IDs until test mode).
- `featured_placements` — sponsored slots with schedule and approval.

### Analytics & safety

- `business_profile_views` (aggregate daily), `search_queries` (anonymised).
- `spam_signals` — rate limits, flags, blocks.

### Admin

- `audit_log` — actor, action, entity, payload hash, IP optional.

---

## Row Level Security (patterns)

| Pattern | Policy |
|---------|--------|
| Public read | `status = 'approved'` AND `published_at <= now()` |
| Owner read/write | `author_id = auth.uid()` OR business owner via `business_owners` |
| Business leads | `exists (lead_assignments where business_id in owned businesses)` |
| Staff | `has_role('moderator')` OR `has_role('admin')` |
| Regional | `has_role('regional_admin')` AND `region_id` matches |
| Insert resident content | authenticated; default `status = pending` |
| Reviews | insert authenticated; one per user per business; moderate before public |

Service role: Stripe webhooks, batch jobs, migration scripts only.

---

## Indexes (representative)

- `(region_id, town_id, status)` on content tables.
- `(business_id, created_at desc)` on leads and reviews.
- `gin` on `tsvector` search columns (Phase 4 search).
- Unique `(user_id, business_id)` on reviews.

---

## Competitive features mapping

| Feature | Tables / notes |
|---------|----------------|
| Interest groups | `interest_groups`, `interest_group_members` |
| Polls | `polls`, `poll_options`, `poll_votes` |
| Private messaging | `conversations`, `messages` |
| Reviews + responses | `business_reviews`, `review_responses` |
| Verified business | `businesses.verified_at`, `business_verifications` (existing) |
| Business analytics | `business_profile_views`, dashboard aggregates |
| Featured advertising | `featured_placements` |
| Advanced search | `search_documents` materialized view (Phase 4) |
| Notifications | `notifications`, email outbox table optional |
| Personalised feed | `feed_items` view combining follows + town + groups (Phase 4) |
| Regional admin | `user_roles.region_id` scoping |
| Fraud/spam | `spam_signals`, rate limit via edge function later |

---

## Staging & testing strategy (when Supabase exists)

1. **Staging project** (EU London) — apply all migrations in order.
2. Import bundled 370 towns via existing geography migration.
3. Run `scripts/migrate-local-store-to-sql.ts` (Phase 4) against staging with sample export.
4. Point `.env.local` at staging; run Playwright against staging URL only.
5. Never point staging credentials at production publish until sign-off.

---

## Backup & recovery

- Supabase PITR (when on paid plan) + weekly logical export documented in `docs/DEPLOYMENT.md`.
- Application code rollback via Git tags independent of DB.