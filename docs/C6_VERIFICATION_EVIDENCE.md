# Stage C6 — accessibility & QA evidence

**Date:** 29 December 2026  
**Status:** **Implementation and verification complete — formal owner acceptance pending.**  
**Formal C5–C7 rule:** Local JSON unchanged; no Supabase; no Capacitor in this stage.

## Scope (original programme + master completion)

| Area | Delivered |
|------|-----------|
| Automated **axe** (WCAG 2 A/AA, serious/critical gate) | `tests/e2e/c6-accessibility.spec.ts` |
| **Keyboard** skip link, menu, validation | `tests/e2e/c6-keyboard-ux.spec.ts` |
| **Lighthouse** (accessibility, performance, best-practices, SEO) | `npm run lighthouse:c6` script (manual/CI optional against running dev server) |
| Admin hub **labels** and contrast fixes | `app/(site)/admin/page.tsx`, auth/account links |
| Playwright CI | Extended via `test:e2e:c6`; full matrix in `ci.yml` after update |

**Not claimed:** Full manual VoiceOver/TalkBack certification; every route at every breakpoint; Lighthouse gates on all pages in CI.

## Playwright

```bash
npm run test:e2e:c6
```

**Last run (29 Dec 2026):** **15/15 passed** (~29s) — 10 axe + 5 keyboard/UX.

### Axe routes

Public: `/`, `/login`, `/join`, `/business`, profile, `/search`, `/legal/privacy`.  
Authenticated: resident account & service request, business dashboard, super/regional/moderator `/admin`, mobile home + admin @390px.

### Genuine fixes in scope

- Forgot-password / login links: underline for **link-in-text-block**.
- Admin hub: `aria-label` on table inputs/selects; membership plan `label`/`id` pairing; solid **destructive** buttons for contrast on revoke/remove actions.

## Lighthouse

```bash
# Terminal 1: dev server on 3853
PLAYWRIGHT_E2E=1 node scripts/ci-prepare-local-store.mjs && npx next dev -p 3853 -H 127.0.0.1
# Terminal 2:
LH_PORT=3853 npm run lighthouse:c6
```

Output: `/opt/cursor/artifacts/c6-lighthouse/summary.json` (run during completion pass when server available).

## Regression

| Suite | Result |
|-------|--------|
| `npm run test:e2e:c3` | **20/20** |
| `npm run test:e2e:c4` | **34/34** |
| `npm run test:e2e:c5` | **12/12** |
| `npm run build` | **PASS** |

## Limitations

- axe does not replace full screen-reader QA (C6 master programme acknowledges).
- Moderate/minor axe findings not gated (serious/critical only).
- Performance scores documented, not optimised at expense of security/features.