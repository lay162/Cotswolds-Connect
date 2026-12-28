# Implementation roadmap (legacy stages)

**Current plan:** see **`docs/DEVELOPMENT_ROADMAP.md`** (Phases 0–5, single canonical repo).

This file remains as historical context from early staging labels.

## Implemented (local JSON + UI)

- Full navigation, town SEO (370 settlements), homepage and section pages
- Local leads, community moderation, admin console, business dashboard
- Geography three-field model in TS + SQL
- Phase 1 schema specification for future Supabase (`docs/PHASE1_DATABASE_SPEC.md`)

## Still open before production

- Supabase project connection (your approval)
- Auth, repository adapters for all entities, Stripe test mode
- Messaging, notifications, reviews, polls, groups (schema designed; UI pending)
- E2E test suite and staging environment