# App Store and Google Play readiness (Capacitor shell)

**Date:** December 2026  
**Status:** Preparation documentation only — **no store submission**, **no Capacitor project in repo yet**, and **no paid developer enrolment** performed.

Cotswolds Connect targets **one web codebase** wrapped for iOS and Android (see `docs/MOBILE_APP_PREPARATION.md`). This checklist separates what is **in place for C5** from what you must supply before Apple or Google will approve a listing.

## Shared technical baseline

| Item | C5 status | Notes |
|------|-----------|--------|
| Responsive web at phone widths | Verified | `npm run test:e2e:c5` |
| PWA manifest (`standalone`, `start_url`, theme colours) | In repo | `public/manifest.webmanifest` |
| PNG icons **192×192** and **512×512** | Generated | `public/icons/`; Playwright checks bytes and dimensions |
| **1024×1024** marketing icon (App Store) | Generated in repo | `public/icons/icon-1024.png` for when you build iOS assets |
| Apple web app metadata | In root layout | Not a substitute for native App Store assets |
| HTTPS production origin | **You deploy** | Required for PWA install and Capacitor `server.url` |
| Privacy policy / terms URLs | Placeholder legal routes | Must be **live on your production domain** for store review |
| Account system | Local JSON only | Production apps need Supabase (or equivalent) **before** claiming sync or scale |

## Google Play (when you approve)

| Requirement | Ready? |
|-------------|--------|
| Play Console account + app signing | **You** — paid, not done |
| Application id (reverse-DNS) | **You** — document in `capacitor.config.ts` when added |
| High-res icon **512×512** | **Yes** (web/PWA asset; reuse in Play listing) |
| Feature graphic, screenshots per form factor | **You** — marketing |
| Privacy policy URL | Route exists; must be public HTTPS on launch domain |
| Target API / bundle via Android Studio | **After** `npx cap add android` |
| Data safety form | **You** — map to real data collection post-Supabase |

## Apple App Store (when you approve)

| Requirement | Ready? |
|-------------|--------|
| Apple Developer Program enrolment | **You** — paid, not done |
| Bundle identifier | **You** — must match Capacitor iOS project |
| **1024×1024** App Store icon (no alpha) | **Asset in repo** — swap for brand-final art before submit |
| iPhone / iPad screenshots | **You** — from Simulator or devices |
| Privacy “nutrition labels” | **You** — after data practices are final |
| WKWebView / cookie behaviour on your domain | Architecture documented; test after Capacitor wrap |
| Push (optional) | Not implemented |

## What “ready for approval” means today

- **Web + PWA prep:** Manifest, icons, mobile UX, and honesty about local-only data are aligned with C5 evidence.  
- **Not claimable yet:** “Installable everywhere,” “sync across devices,” or “approved in App Store / Play” until you connect production backend, Capacitor native projects, developer accounts, and complete each store’s review forms on your **production** build.

## Next steps (after your go-ahead)

1. Deploy HTTPS staging/production.  
2. `npm run icons:generate` (or replace PNGs with brand-final artwork).  
3. Add Capacitor per `MOBILE_APP_PREPARATION.md`; point `server.url` at HTTPS.  
4. Connect Supabase auth/data; retest sessions in WebView.  
5. Complete store listings, screenshots, and compliance forms.  
6. Submit — outside C5/C6 automated scope.