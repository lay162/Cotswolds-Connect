# Feature register

**Statuses:** `Not started` · `In progress` · `Complete locally` · `Awaiting database` · `Fully tested`

Last updated with commit series on `cursor/phase2-community-journeys-1fe7`.  
“Complete locally” means end-to-end behaviour works with the local JSON store and dev auth unless noted.

| Feature | Status | Notes |
|---------|--------|-------|
| **Geography (370 settlements)** | Fully tested | TS + SQL; audit in CI |
| **Town SEO hubs** | Complete locally | 287+ indexable routes |
| **Bundled hosted browse** | Complete locally | Sample catalog when no DB |
| **Global search** | Complete locally | `/search` — not yet E2E browser tested |
| **Business directory** | Complete locally | Filters; sample on hosted |
| **Business profile detail** | Complete locally | |
| **Food & drink discovery** | Complete locally | Category filter |
| **Resident `/join`** | In progress | Form exists; profile depth limited |
| **Local dev auth (demo users)** | Complete locally | Production disabled |
| **Business recruitment / apply** | Complete locally | `addBusinessApplication` |
| **Business application approval** | Complete locally | Admin creates business row |
| **Business claiming** | Not started | No owner claim flow |
| **Business verification badge** | In progress | `verified` flag; no workflow UI |
| **Business dashboard / profile edit** | Complete locally | |
| **Founding programme (50 / 90d)** | In progress | Schema + counter; limited UI |
| **Service enquiry form** | Complete locally | `/services/request` |
| **Town service enquiry** | Complete locally | Per-settlement form wired |
| **Lead matching** | Fully tested | `test:local` + journeys |
| **Lead creation** | Complete locally | |
| **Lead business inbox** | Complete locally | Dashboard |
| **Lead status tracking** | Complete locally | Status form |
| **Lead admin assignment** | Not started | No manual reassign UI |
| **Community posts list/detail** | Complete locally | |
| **Community post create** | Complete locally | Moderation pending |
| **Community moderation** | Complete locally | Admin approve/reject |
| **Community comments** | Complete locally | Create in dev |
| **Community reactions** | Complete locally | Toggle + count |
| **Community reporting** | Complete locally | User report + admin resolve |
| **News read** | Complete locally | |
| **News editorial / create** | Not started | No contributor UI |
| **Events read** | Complete locally | |
| **Event submit** | Complete locally | Pending approval |
| **Event admin approve** | Complete locally | |
| **Offers read** | Complete locally | |
| **Offers manage** | Not started | No business create UI |
| **Jobs read** | Complete locally | |
| **Jobs post** | Not started | |
| **Property listings** | Complete locally | Read only |
| **Local services section page** | Complete locally | `/services` |
| **Messaging** | Not started | Spec only |
| **Notifications** | Not started | Spec only |
| **Reviews & responses** | Not started | Spec only |
| **Polls & interest groups** | Not started | Spec only |
| **Featured advertising** | Not started | Spec only |
| **Business analytics** | Not started | |
| **Regional admin** | Not started | Role exists; no scoped UI |
| **Admin geography notes** | Complete locally | |
| **Admin membership pricing** | Complete locally | Local store |
| **Admin audit log** | Complete locally | |
| **Stripe billing** | Not started | Architecture in PHASE1 spec |
| **Supabase persistence** | Awaiting database | Adapters partial |
| **Supabase Auth** | Awaiting database | |
| **Production privileged routes** | Fully tested | Middleware + session hardening |
| **Automated journey tests** | In progress | `test:journeys` script |

## Test coverage map

| Journey | Automated |
|---------|-----------|
| Lead matching | `npm run test:local` |
| Lead create → assign → status | `npm run test:journeys` |
| Business apply → approve | `npm run test:journeys` |
| Community post → approve | `npm run test:journeys` |
| Community comment / reaction / report | `npm run test:journeys` |
| Event submit → approve | `npm run test:journeys` |
| Hosted admin session forgery | Manual / prior security pass |