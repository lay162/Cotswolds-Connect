# Feature register

**Statuses:** `Not started` · `In progress` · `Complete locally` · `Awaiting database` · `Fully tested`

| Feature | Status | Notes |
|---------|--------|-------|
| **Geography (370 settlements)** | Fully tested | CI geography audit |
| **Global search** | Complete locally | `/search` |
| **Business directory** | Complete locally | Public verified badge uses `isPubliclyVerified()` |
| **Business apply to join** | Fully tested | Recruit form → admin approve → owner link |
| **Business claim listing** | Fully tested | `/business/[slug]/claim`, admin review |
| **Ownership evidence & audit** | Fully tested | Claims, applications, admin actions logged |
| **Verification workflow** | Fully tested | Separate from ownership; admin verify/revoke |
| **Duplicate listing detection** | Complete locally | Audit on application approve |
| **Conflicting claims** | Complete locally | Rejected in repository rules |
| **Unauthorised profile edits** | Fully tested | `assertUserCanEditBusiness` |
| **Business profile management** | Complete locally | Areas, categories, images, contact |
| **Business offers CRUD** | Fully tested | Pending → admin approve |
| **Business events CRUD** | Fully tested | Dashboard status groups |
| **Offer/event admin reject** | Complete locally | |
| **Offer/event expiry display** | In progress | Dashboard marks expired; public lists avoid `Date.now()` at build |
| **Business dashboards (content)** | Complete locally | Leads, events, offers grouped by status |
| **Lead enquiry & inbox** | Fully tested | `test:journeys` |
| **Community reactions/comments/reports** | Fully tested | |
| **News editorial** | Not started | |
| **Messaging / notifications / reviews** | Not started | Spec in PHASE1 |
| **Supabase persistence** | Awaiting database | |
| **Playwright browser E2E** | Not started | `test:journeys` covers store workflows |

## Automated tests

- `npm run test:local` — lead matching  
- `npm run test:journeys` — leads, community, claims, verification, offers, events, applications  