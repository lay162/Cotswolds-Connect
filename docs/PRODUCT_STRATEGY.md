# Product strategy — community marketplace

Cotswolds Connect is a **commercially viable local community marketplace**, not a static directory.

## Positioning

| Pillar | Meaning |
|--------|---------|
| **Community** | Residents, discussions, news, events — retention and trust |
| **Marketplace** | Businesses, services, offers, leads — revenue |
| **Platform** | Admin-controlled pricing, regions, founding programme, SEO — scalable UK expansion |

## Acquisition funnels

### Businesses (`/for-businesses/recruit`)

- Benefits narrative and membership comparison (prices from database, never hardcoded as final).
- Register interest, submit business details, request callback.
- Apply for **founding business** membership (reviewed by admin — no automatic charging).
- Clear statement: subscriptions activate only after Stripe is tested and admin/business confirms (Stage 4).

### Residents (`/join`)

- Join community: town, interest categories, optional newsletter.
- GDPR-style consent records (versioned copy, timestamp, lawful basis logged).
- Account creation links to Supabase Auth in Stage 2 step 2; pre-auth interest stored in `resident_signups`.

## Founding business programme

- Admin invites or approves founders; configurable intro pricing and promotional periods on `membership_plans` / `business_memberships`.
- Status flow: `interest` → `founding_pending` → `founding_active` → (later) `active` with Stripe.
- **No automatic charges** until explicit subscription activation after testing.

## Local SEO

URL pattern (region slug + town slug):

- `/cotswolds/{town}` — town hub
- `/cotswolds/{town}/businesses` | `/events` | `/news` | `/services`

Static generation from `towns` table; metadata per page. Pilot launch restricts **live signup** to one launch area while other towns can be “preview” or hidden via `launch_areas`.

## Business value (roadmap)

Membership **entitlements** stored in `membership_plans.features` (JSON) and shown on recruitment + dashboard.

Metrics (Stage 4+, real data only): profile views, enquiry counts, campaign impressions — `business_metrics_daily` table reserved in schema.

## Administration

Single admin panel (Stage 4 UI) backed now by schema for: plans, pricing, regions, towns, categories, approvals, founding invites, ads, featured placements, audit log.

## Commercial validation

- All prices nullable / admin-set in `membership_plans`.
- Default seed uses **placeholder labels** only; `price_monthly_pence` may be `NULL` until you approve.
- Stripe IDs optional until go-live.

## Launch strategy

1. **Pilot launch area** — one configured cluster (towns linked via `launch_areas`).
2. Prove resident + business signup and founding approvals.
3. Expand towns within Cotswolds, then additional `regions` rows.