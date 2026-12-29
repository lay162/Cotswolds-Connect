# Stage C5 — responsive, accessibility & mobile shell evidence

**Date:** 28 December 2026  
**Status:** **C5 completion pass — formal owner acceptance still pending.**  
**Completion commit:** `6d16eda604264b359a23d482286f84178513ceb1`  
**C4:** Owner-accepted and closed.  
**Independent reverification (29 Dec 2026):** `test:e2e:c5` **12/12**; skip focus, icons, admin scroll, nav screenshots, alt checks per completion commit `6d16eda` + follow-ups.

## Scope delivered (this pass)

| # | Item | Evidence |
|---|------|----------|
| C5.1 | Skip link moves **focus** to `#main-content` | C5.2 — `toBeFocused()` after Enter; fails if `tabIndex={-1}` removed from `<main>` |
| C5.2 | PWA manifest + **192×192** and **512×512** PNG icons (HTTP + dimension checks) | C5.1; `public/icons/` |
| C5.3 | Super admin **Businesses** table at **390px**: horizontal scroll + **sticky Actions** usable | C5.11 + `c5-11-phone-super-admin-businesses-scrolled.png` |
| C5.4 | Mobile nav screenshot **while sheet open** | `c5-08-phone-mobile-nav-open.png` (C5.7) |
| C5.5 | Image **alt** on directory + business profile photos | C5.12 |
| C5.6 | App Store / Play **readiness checklist** (no submission) | `docs/APP_STORE_READINESS.md` |

**Paused:** Supabase, paid email, Stripe, production deploy, **store submission**. (C6 axe/Lighthouse delivered separately — see `C6_VERIFICATION_EVIDENCE.md`.)

## Playwright

```bash
npm run test:e2e:c5
```

**Last run (28 Dec 2026, completion pass):** **12/12 passed** (~23s).

| Test | What it proves |
|------|----------------|
| C5.1 | Manifest fields; **GET** `/icons/icon-192.png` & `icon-512.png` — PNG dimensions match |
| C5.2 | Skip visible on focus; **Enter** → `#main-content` focused (`c5-02`, `c5-03` screenshots) |
| C5.3–C5.4 | Desktop resident forms; super admin hub + users |
| C5.5–C5.6 | Tablet regional admin; business dashboard |
| C5.7 | Phone **mobile nav open** (not post-nav search) |
| C5.8 | Phone search form |
| C5.9 | Phone join labels |
| C5.11 | Phone super admin Businesses: `scrollWidth > clientWidth`, scroll right, sticky Actions + button visible |
| C5.10 | Phone resident Account in menu |
| C5.12 | Directory + profile `img` alt length and not generic placeholder |

### Regression

| Command | Result |
|---------|--------|
| `npm run test:e2e:c4` | **34/34 passed** |
| `npm run test:e2e:c3` | **20/20 passed** |
| `npm run build` | **PASS** |

## Screenshots (match tests)

| File | Test |
|------|------|
| `c5-01-manifest-link-home.png` | C5.1 — home with manifest link (not a manifest JSON proof) |
| `c5-02-skip-link-focused.png` | C5.2 — skip link visible on keyboard focus |
| `c5-03-main-content-focused.png` | C5.2 — after activation, main landmark focused |
| `c5-04-desktop-resident-forms.png` | C5.3 |
| `c5-05-desktop-admin-users.png` | C5.4 |
| `c5-06-tablet-regional-admin.png` | C5.5 |
| `c5-07-tablet-business-dashboard.png` | C5.6 |
| `c5-08-phone-mobile-nav-open.png` | C5.7 — **nav sheet open** |
| `c5-09-phone-search-results.png` | C5.8 |
| `c5-10-phone-join.png` | C5.9 |
| `c5-11-phone-super-admin-businesses-scrolled.png` | C5.11 — Businesses table scrolled |
| `c5-12-phone-resident-menu-account.png` | C5.10 |

Path: `/opt/cursor/artifacts/c5-verification/` — regenerate with `npm run test:e2e:c5`.

## PWA installability (honest)

- **In place:** Valid manifest, required icon sizes on disk, theme/background colours, Apple web app meta in layout.  
- **Not claimed:** “Fully installable” on all platforms until **HTTPS production**, service worker (optional), and manual install smoke on target devices. Automated tests do **not** run Lighthouse installability.  
- Regenerate icons after brand final art: `npm run icons:generate` (or replace files under `public/icons/`).

## iOS App Store and Google Play

See **`docs/APP_STORE_READINESS.md`**. **1024×1024** `public/icons/icon-1024.png` is generated for future App Store art; **Capacitor native projects and developer accounts are not in repo**. Submission remains **your** step after production backend and legal URLs on a live domain.

## Mobile architecture

`docs/MOBILE_APP_PREPARATION.md` — single Next.js product, Capacitor path when approved, no pre-Supabase sync claims.

## Honest limitations

| Item | Notes |
|------|--------|
| axe / Lighthouse | Deferred to C6 optional scope |
| Formal contrast certification | Not measured |
| Native app binaries | Not built; checklist only |
| Push notifications | Not implemented |
| Supabase / cross-device sync | Not connected |
| Every public route at three breakpoints | Sampled routes in C5 |
| Moderator hub phone tables | Not re-tested in this pass (super admin Businesses is the C5.11 focus) |

## Programme rules

No changes to C1–C4 acceptance criteria, verification scheme, regional permissions, or founding programme logic beyond C5-scoped assets and tests.