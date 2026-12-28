# Local JSON → Supabase migration (design only)

**Do not run against a live database until approved.**

When Supabase is connected, a one-time import maps `PlatformStore` entities to Postgres rows.

| Local store key | Target tables (Phase 1 spec) |
|-----------------|----------------------------|
| `users` | `profiles` + `auth.users` (match by email or map table) |
| `businesses` | `businesses`, `business_categories`, `business_town_coverage` |
| `leads` | `service_requests`, `lead_assignments` |
| `communityPosts` | `community_posts` |
| `comments` | `community_comments` |
| `news` | `news_articles` |
| `events` | `events` |
| `offers` | `offers` |
| `jobs` | `job_listings` |
| `properties` | `property_listings` |
| `businessApplications` | `business_interest_submissions` or workflow tables |
| `foundingApplications` | `founding_applications` |
| `membershipPlans` | `membership_plans` (merge by `code`) |
| `auditLog` | `audit_log` |
| `townOverrides` | `towns.admin_notes` (by slug) |

Script placeholder: `scripts/migrate-local-store-to-sql.ts` (to be added in Phase 4).

Sample rows keep `is_sample = true` for UI badges.