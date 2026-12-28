# Stage C5 — responsive, accessibility & mobile shell evidence

**Date:** 28 December 2026  
**Status:** **Implementation complete — independent review performed 28 Dec 2026; formal owner acceptance pending.**  
**Implementation commit:** `33e43fab188aa0e468e7939696382a288d2784bb`  
**C4:** Formally accepted and closed. **C6+ not started.**

## Scope delivered

| # | Item | Evidence |
|---|------|----------|
| C5.1 | Admin tables on small viewports — page-level layout stable; hub tables in `overflow-x-auto` with sticky actions column | C5.9 + existing C3-F3 / C4 mobile cases |
| C5.2 | Meaningful **alt** on primary listing imagery | Retained from C1 seed assets (no regression in C5) |
| C5.3 | **PWA** `manifest.webmanifest` + Apple web app metadata in root layout | C5.1 |
| C5.4 | **Mobile / app architecture** — Capacitor path, single codebase, sync honesty | `docs/MOBILE_APP_PREPARATION.md` (updated) |
| C5.5 | **Skip to main content** link + `#main-content` landmark | C5.2 + `app/(site)/layout.tsx` |

**Paused:** Supabase, paid email, Stripe, domain, deploy, App Store / Play submission.

## Playwright

```bash
npm run test:e2e:c5
```

**Last run (28 Dec 2026):** **10/10 passed** (~18s).

| Test | Viewport | What it proves |
|------|----------|----------------|
| C5.1 | Default | Manifest JSON (`standalone`, `/`), `link[rel=manifest]` |
| C5.2 | Desktop 1280×800 | Skip link visible on focus; navigates to `#main-content` |
| C5.3 | Desktop | Resident account + service form **labels**; no page horizontal overflow |
| C5.4 | Desktop | Super admin hub search, businesses table, users directory |
| C5.5 | Tablet 768×1024 | Regional admin scope, pagination, businesses table |
| C5.6 | Tablet | Business dashboard + events submit labels |
| C5.7 | Phone 390×844 | Mobile sheet nav, search form |
| C5.8 | Phone | Join headings + labelled email/password fields |
| C5.9 | Phone | Moderator admin — table scroll region wider than viewport; **no page overflow** |
| C5.10 | Phone | Signed-in resident — Account in mobile menu |

### Regression (C4/C3 not reopened)

| Command | Result |
|---------|--------|
| `npm run test:e2e:c4` | **34/34 passed** (after C5 layout change) |
| `npm run test:e2e:c3` | **20/20 passed** |

## Mobile / PWA architecture (investigation summary)

- **One Next.js app** for web, PWA install, and future **Capacitor** iOS/Android shells (`docs/MOBILE_APP_PREPARATION.md`).
- **Same accounts** locally (JSON) and eventually one Supabase project — not a separate mobile product.
- **Do not claim** multi-device sync or cloud persistence until Supabase is connected; local JSON is single-environment.
- Capacitor remains **documented placeholder** (package ids, icons, push) — no `capacitor.config` or store binaries in repo.

## Screenshots

`/opt/cursor/artifacts/c5-verification/` — `c5-01` … `c5-10`

Regenerate: `npm run test:e2e:c5`

## Implementation change (minimal)

- `app/(site)/layout.tsx` — skip link + `id="main-content"` on `<main>` (accessibility; no behaviour change to C1–C4 flows).

## Honest limitations

| Item | Notes |
|------|--------|
| **Automated axe / Lighthouse gate** | Not run — deferred to C6 optional scope |
| **Full keyboard audit** | Labels, skip link, landmarks spot-checked in browser; not exhaustive |
| **Capacitor binaries** | Architecture only; no simulator builds in CI |
| **Push notifications** | Not implemented |
| **Colour contrast certification** | Not formally measured |

## Programme rules

C5 did not modify verification scheme, regional permissions, founding entitlements, or C3 admin capabilities. C4 acceptance preserved (`test:e2e:c4` green).