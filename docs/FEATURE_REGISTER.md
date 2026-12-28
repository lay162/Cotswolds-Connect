# Feature register

**Statuses:** `Not started` · `In progress` · `Complete locally` · `Awaiting database` · `Fully tested`

| Feature | Status | Notes |
|---------|--------|-------|
| Geography (370 settlements) | Fully tested | CI geography audit |
| Global search | Complete locally | `/search` |
| Business apply / claim / verify | Fully tested | `test:journeys`, `test:ownership-security` |
| **Automated verification scheme** | Fully tested | `test:verification-audit` + scheme/security suites |
| Companies House live API | Complete locally | Free API key; fixtures labelled non-independent |
| Verification evidence storage | Awaiting infrastructure | Metadata-only in local JSON |
| Evidence privacy | Complete locally | Claims + verification cases excluded from catalog |
| Pending offer edit | Complete locally | Dashboard edit forms |
| Business profile (owner-only) | Fully tested | Actor required on updates |
| Offers & events dashboards | Fully tested | Status groups + moderation |
| **News editorial** | Fully tested | Submit → pending → publish/reject |
| **Lead reassignment** | Complete locally | Admin form + audit on inbox |
| **Lead access control** | Fully tested | Status updates require assignment |
| **Messaging** | Complete locally | Threads + replies + notifications |
| **Notifications** | Complete locally | `/account/notifications` |
| **Reviews** | Fully tested | Submit → mod → publish; one per user |
| Community engagement | Fully tested | Prior phase |
| Messaging prefs / email | Not started | In-app only |
| News expiry at runtime | Complete locally | Published items hidden after `expiresAt` |
| Supabase / Auth production | Awaiting database | |
| Playwright E2E | Not started | Script tests cover store workflows |

## Automated tests

- `npm run test:local`
- `npm run test:journeys`
- `npm run test:ownership-security`
- `npm run test:verification-scheme`