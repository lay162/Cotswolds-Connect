# Database schema (PostgreSQL / Supabase)

Relational model for geography, ownership, memberships, and acquisition. Apply via `supabase/migrations/`.

## Entity relationship (core)

```mermaid
erDiagram
  regions ||--o{ towns : contains
  regions ||--o{ launch_areas : scopes
  launch_areas ||--o{ launch_area_towns : includes
  towns ||--o{ launch_area_towns : in
  categories ||--o{ business_categories : tags
  businesses ||--o{ business_categories : has
  businesses ||--o{ business_town_coverage : serves
  towns ||--o{ business_town_coverage : covered
  businesses ||--o{ business_owners : owned_by
  profiles ||--o{ business_owners : links
  membership_plans ||--o{ business_memberships : tier
  businesses ||--o{ business_memberships : has
  founding_programmes ||--o{ founding_invites : issues
  founding_programmes ||--o{ founding_applications : receives
  profiles ||--o{ user_roles : has
  regions ||--o{ user_roles : scopes
```

## Geography (UK-scalable)

| Table | Purpose |
|-------|---------|
| `regions` | Market area (`cotswolds`, future `yorkshire`, etc.) |
| `counties` | e.g. Gloucestershire, Oxfordshire (`region_id`, `slug`, `name`) |
| `districts` | Optional local authority (`county_id`, `slug`, `name`) |
| `towns` | Settlements (`county_id`, `district_id`, `settlement_type`, `geography_tier`, `national_landscape_status`, `admin_notes`, SEO) |
| `launch_areas` | Marketing/reporting cohorts — `restricts_access` **must be false** |
| `launch_area_towns` | Optional link for campaigns (does not gate signups) |

Unique: `(region_id, slug)` on `towns`.  
Seed: Cotswolds settlements in `lib/data/cotswolds-settlements.ts` → `npm run db:seed-sql` regenerates `supabase/migrations/20251228120000_cotswolds_settlements_expand.sql`. Run `npm run audit:geography` before committing seeds. See `docs/GEOGRAPHY.md`.

**Migrations (in order):**

1. `20251227200000_initial_marketplace_schema.sql`
2. `20251228000000_full_cotswolds_geography.sql`

## Taxonomy

| Table | Purpose |
|-------|---------|
| `categories` | Directory categories (`slug`, `name`, `parent_id`, `sort_order`) |
| `interest_topics` | Resident interest picks (`slug`, `label`) |

## Businesses

| Table | Purpose |
|-------|---------|
| `businesses` | Listing (`name`, `slug`, `description`, `status`: draft/pending/approved/rejected/suspended) |
| `business_owners` | `profile_id` + `business_id`, `is_primary`, `verified_at` |
| `business_categories` | M:N business ↔ category |
| `business_town_coverage` | M:N service coverage towns |
| `business_verifications` | Admin approval audit |

No fake businesses: public directory queries `status = approved` only.

## Memberships & founding (no auto-charge)

| Table | Purpose |
|-------|---------|
| `membership_plans` | Admin-defined tiers; `price_monthly_pence`, `price_annual_pence`, `stripe_price_id_*` nullable |
| `membership_plan_features` | Normalised entitlements (or JSON on plan) |
| `business_memberships` | `plan_id`, `status`, `promotional_until`, `founding_programme_id`, **no Stripe fields required in Stage 2** |
| `founding_programmes` | Intro pricing refs, `max_members`, `promo_days`, `active` |
| `founding_invites` | Admin-invited email/token |
| `founding_applications` | Public applications pending approval |

Statuses: `interest`, `founding_pending`, `founding_active`, `trial`, `active`, `cancelled` — transitions admin-gated.

## Acquisition (pre-auth)

| Table | Purpose |
|-------|---------|
| `business_interest_submissions` | Recruitment form |
| `business_callback_requests` | Callback queue |
| `resident_signups` | Join funnel before/without account |
| `newsletter_consents` | Email, `consent_version`, `lawful_basis`, `opted_in_at` |

## Users & RBAC

| Table | Purpose |
|-------|---------|
| `profiles` | `id` = `auth.users.id`, `home_town_id`, display fields |
| `user_roles` | `role` enum + optional `region_id` |

**Security:** Authenticated users have **no INSERT/UPDATE/DELETE** on `user_roles`. Only `service_role` or `SECURITY DEFINER` admin functions assign `admin` / `moderator`. Trigger blocks elevating self.

Roles: `resident`, `business_owner`, `contributor`, `moderator`, `admin`, `regional_admin`.

## Commercial ops (admin, Stage 4 UI)

| Table | Purpose |
|-------|---------|
| `featured_placements` | Slot, entity, date range |
| `advertisements` | Campaign metadata |
| `platform_settings` | Key/value (JSON) for global config |
| `audit_log` | Actor, action, entity, `payload` |

## Metrics (real only, Stage 4)

| Table | Purpose |
|-------|---------|
| `business_profile_views` | Append-only views |
| `business_metrics_daily` | Rolled aggregates |

## SEO routes

Town slug drives:

- `/cotswolds/[townSlug]`
- `/cotswolds/[townSlug]/businesses|events|news|services`

`generateMetadata` reads `towns.seo_*`.

## RLS summary

| Table | Public read | Public insert | Authenticated |
|-------|-------------|---------------|---------------|
| `towns`, `regions` (active) | Yes | No | Read |
| `businesses` | Approved only | No | Owners edit own draft |
| `business_interest_*`, `resident_signups` | No | Limited fields | No |
| `user_roles` | Own roles | **Denied** | **Denied** |
| `membership_plans` | Active plans | No | Read |

See migration file for policy SQL.