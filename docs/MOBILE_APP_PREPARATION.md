# Mobile web, PWA, and app-store preparation

**Date:** December 2026  
**Status:** Local development architecture — no store submission performed.

## Unified platform approach

Cotswolds Connect remains a **single Next.js application** serving:

- Desktop and laptop browsers
- Mobile-responsive web
- Installable **PWA** (`public/manifest.webmanifest`, Apple web app metadata in root layout)
- Future **iOS / Android** builds via **Capacitor** wrapping the deployed site (or `cap serve` against staging)

Residents and businesses use **one account** and one JSON store (local) / one Supabase project (production). No separate React Native client is required for app-store distribution.

**Honesty before Supabase:** Local JSON mode is **single-device / single-server** for writes — do **not** claim real-time cross-device sync, cloud backup, or multi-user production scale until Supabase (or equivalent) is connected and tested. A Capacitor or PWA install on a phone still talks to whichever backend hosts the site; it does not by itself add sync.

**After Supabase (future):** iOS and Android wrappers should use the **same** auth and API surface as the responsive web app (`SESSION_SIGNING_SECRET` / Supabase Auth, shared Row Level Security). One product, multiple shells — not a forked “mobile-only” codebase.

## Environment

| Variable | Purpose |
|----------|---------|
| `NEXT_PUBLIC_SITE_URL` | Canonical site origin for metadata, Open Graph, and Capacitor `server.url` when not using bundled assets |
| `SESSION_SIGNING_SECRET` | Required in production (≥32 chars) |

## Capacitor (when you approve)

1. `npm install @capacitor/core @capacitor/cli @capacitor/ios @capacitor/android`
2. `npx cap init "Cotswolds Connect" com.example.cotswoldsconnect` — **replace package id with your confirmed reverse-DNS id**
3. Point `capacitor.config.ts` `server.url` at your HTTPS deployment (or localhost for dev)
4. `npx cap add ios` / `npx cap add android`
5. Sync after each web build: `npx cap sync`

## Placeholders requiring your input

| Item | You supply |
|------|------------|
| iOS bundle identifier | e.g. `uk.yourorg.cotswoldsconnect` |
| Android application id | Same as bundle or Play convention |
| App icons (1024 master) | Brand-approved artwork |
| Splash screens | Safe-area layouts per platform |
| Privacy policy URL | Live legal page |
| App Store / Play listing copy | Marketing + support URL |
| Apple Developer + Google Play accounts | Paid enrolment |
| Push notification credentials | APNs + FCM when email/SMS infra approved |

## Notifications on mobile

In-app notification preferences work locally. **Push** requires production services (not implemented). Document user-visible copy accordingly.

## App Store and Google Play

See **`docs/APP_STORE_READINESS.md`** for a checklist of what is prepared in-repo versus what you must supply (developer accounts, production HTTPS, Capacitor native projects, store screenshots, and compliance forms). **Store submission remains paused** until you approve each step.

## Testing without developer accounts

- PWA install from mobile Safari / Chrome against your preview host
- Capacitor iOS Simulator / Android Emulator with `server.url` pointed at preview
- Playwright mobile viewport cases in `tests/e2e/`

## Security notes for wrapped apps

- Use HTTPS only in production `server.url`
- Same cookie/session rules as web; Capacitor WebView must allow first-party cookies for your domain
- Deep links and external `mailto:` / `tel:` open via system handlers (default WebView behaviour)