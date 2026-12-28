# Platform journey checklist (local JSON)

Manual QA companion to automated `test:journeys`. Run with `npm run dev` and seed accounts from the README.

## Residents & visitors

- [ ] Browse `/business`, town hubs (`/cotswolds/[slug]`), news, events, jobs, offers, property
- [ ] **Search** (`/search`) — keywords, settlement, category, content type, sort; confirm pending/expired content absent
- [ ] Register `/join` (signed-in users redirect to `/account`), login `/login`, edit profile `/account`
- [ ] **Change password** on `/account` (local dev)
- [ ] **Forgot password** `/forgot-password` — confirms email not connected; reset request audited
- [ ] Signed-in user without admin role → `/admin` shows **access denied** (not login)
- [ ] Submit service enquiry `/services/request` (signed in) → **Account → Enquiries**
- [ ] Message business from profile → **Account → Messages**; business replies in dashboard inbox
- [ ] **Notifications** — preferences, mark read / mark all read
- [ ] Submit review (moderated); read published reviews on profile

## Business owners

- [ ] Dashboard profile, leads inbox, offers/events/news workflows
- [ ] **Jobs** — submit, admin approve, visible on `/jobs` until close date
- [ ] **Review responses** — submit; moderator publishes; visible on profile
- [ ] Messages inbox; notification prefs for job/review/message categories

## Founding businesses

- [ ] Apply at `/for-businesses/recruit`
- [ ] Admin accept → **Founding business** badge + price protection dates on profile
- [ ] Admin membership tier change does **not** remove founding badge or protection window
- [ ] Reject founding does not consume programme slot

## Administrators

- [ ] Admin hub — **Needs attention** summary; applications, claims, founding, moderation queues (regional admins see only assigned counties; Oxfordshire demo row hidden from Gloucestershire regional)
- [ ] Fresh seed — pending claim, founding, news, event, offer, job, review, community post/report, verification human-assist case
- [ ] **Audit log** (`/admin/audit`) — search/filter; read-only; no sensitive fields
- [ ] **Analytics** (`/admin/analytics`) — scoped counts and date range
- [ ] **Regional assignments** (`/admin/regions`, super only) — cannot self-edit permissions
- [ ] Founding — accept/reject within window; slot counter ≤ 50
- [ ] Jobs / offers / news / events / reviews / review-response moderation
- [ ] Assign membership tier per business
- [ ] Verification dashboard (frozen scheme — defect fixes only)

## Moderators

- [ ] Hub shows moderation queues only (no business tier / founding / verification nav link)
- [ ] Approve/reject community, news, events, offers, reviews
- [ ] Publish or reject business review responses
- [ ] `/admin/verification` still **access denied** until separate S3 approval (`docs/MODERATOR_VERIFICATION_S3.md`)

## Permissions & privacy

- [ ] Cannot open another user’s messages, enquiries, or notifications
- [ ] Public catalog has no password hashes, founding applications, or verification cases
- [ ] Hosted production build remains browse-only (no `/dashboard` writes without local dev)

## Automated regression

```bash
npm run test:journeys
npm run test:search
npm run test:notification-preferences
npm run test:regional-admin
npm run test:regional-security
npm run test:founding-integrity
npm run test:auth-security
npm run test:ownership-security
npm run test:verification-audit
npm run test:admin-hub
npm run build
```