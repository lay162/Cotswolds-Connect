# App Store and Google Play release programme

**Date:** 29 December 2026  
**Status:** **Documentation and C5 asset preparation only.** Phases A–D **must not start** until C1–C7 are formally accepted and you separately authorise production/mobile work.

**Architecture:** One Next.js platform → browser/PWA + Capacitor iOS (WKWebView) + Capacitor Android (WebView) → **one** Supabase project when Phase A is live. No separate mobile product. No cross-device sync while **local JSON** is active.

---

## Legend

| Tag | Meaning |
|-----|---------|
| ✅ | Complete in repo (C5 or earlier) |
| 🟡 | Partial / placeholder / dev-only |
| 🔴 | Not implemented |
| 🟣 | External — your accounts, legal, marketing, or post-authorisation work |

---

## Phase A — Production platform (post C1–C7)

### A1 Production backend 🟣/🔴

| Item | Apple | Google | Status |
|------|-------|--------|--------|
| Supabase project + migrations | — | — | 🔴 Design in `PHASE1_DATABASE_SPEC` |
| RLS + roles + regional scope | — | — | 🔴 |
| Storage (verification evidence) | — | — | 🔴 |
| Data migration from local JSON | — | — | 🔴 Reconcile before discard |
| Preserve verification/founding rules | — | — | ✅ Rules frozen in tests |

**Acceptance:** Parity with local JSON journeys; `test:regional-security`, verification suites green on Supabase staging.

### A2 Production authentication 🟡/🔴

| Item | Status |
|------|--------|
| Registration / login / logout | 🟡 Demo local auth only |
| Password reset email | 🔴 Audit-only (`LOCAL_PASSWORD_RECOVERY.md`) |
| Session refresh / WebView cookies | 🔴 Test after Capacitor |
| Role access unchanged | ✅ |

### A3 Production deployment 🟣

| Item | Status |
|------|--------|
| HTTPS stable domain | 🟣 |
| `NEXT_PUBLIC_SITE_URL` | 🟣 |
| Production smoke | 🔴 |

### A4 Privacy, terms, account deletion 🟡/🔴

| Item | Apple | Google | Status |
|------|-------|--------|--------|
| Privacy policy (accurate) | Required URL | Required URL | 🟡 Placeholder `/legal/privacy` |
| Terms / cookies / membership terms | Required | Required | 🟡 Placeholders |
| Controller contact + GDPR disclosures | Nutrition labels / forms | Data safety | 🔴 Legal review |
| Account deletion in-app | **Required** (account apps) | **Required** | 🔴 |
| Retention / audit preservation | Disclosed | Disclosed | 🟡 Architecture docs only |

**Acceptance:** Policies on production HTTPS; deletion workflow tested; practices match forms.

---

## Phase B — Native mobile applications (after Phase A)

| Item | iOS | Android | Status |
|------|-----|---------|--------|
| Capacitor projects in repo | 🔴 | 🔴 | Not during C5–C7 |
| Bundle / application id | 🟣 | 🟣 | |
| `server.url` HTTPS only | ✅ Documented | ✅ Documented | |
| Signing / provisioning / Play App Signing | 🟣 | 🟣 | |
| Icons 1024 / adaptive | 🟡 `public/icons/` | 🟡 512 PNG | Brand-final 🟣 |
| Splash / safe areas | 🔴 | 🔴 | |
| Deep links (optional) | 🔴 | 🔴 | |
| Device QA matrix | 🔴 | 🔴 | |

**Capacitor technical steps (when authorised):**

1. `npm install @capacitor/core @capacitor/cli @capacitor/ios @capacitor/android`  
2. `npx cap init` with your bundle id  
3. `capacitor.config.ts` → `server.url: https://<production>`  
4. `npx cap add ios` / `android`; `npx cap sync` after each web deploy  
5. Plugins: `@capacitor/app`, `@capacitor/splash-screen`, `@capacitor/status-bar`; push only if product requires  
6. Test auth, uploads, external links, background/foreground on real devices  

**Acceptance:** Apps launch; core journeys work; no cleartext; permissions only if used.

---

## Phase C — Store compliance & quality

### Apple App Store checklist

| Area | Requirements | Status |
|------|----------------|--------|
| Legal | Privacy URL, terms, commerce terms | 🟡 |
| Privacy | Nutrition labels = actual collection | 🔴 |
| Data protection | UK GDPR disclosures | 🟡 |
| Account deletion | In-app path | 🔴 |
| Permissions | Info.plist strings only if APIs used | ✅ None today |
| Security | ATS, session in WKWebView | 🔴 Test post-wrap |
| Accessibility | VoiceOver, Dynamic Type, contrast | 🟡 C6 axe; not full AT audit |
| Functionality | Minimum utility, stability | 🟡 Playwright + device TBD |
| Assets | 1024 icon, screenshots, metadata, support URL | 🟡/🟣 |
| Testing | TestFlight | 🟣 |

### Google Play checklist

| Area | Requirements | Status |
|------|----------------|--------|
| Legal | Privacy URL | 🟡 |
| Data safety | Form matches app | 🔴 |
| Account deletion | Policy + mechanism | 🔴 |
| Permissions | Manifest declarations | ✅ Minimal WebView |
| Security | Target API, signing | 🔴 |
| Accessibility | TalkBack, declarations | 🟡 |
| Functionality | Phone + tablet | 🟡 Responsive tests |
| Assets | 512 icon, feature graphic, screenshots | 🟡/🟣 |
| Testing | Internal / closed / pre-launch | 🟣 |

### Shared quality (Phase C)

| Item | Status |
|------|--------|
| Accessibility testing (axe + manual AT) | 🟡 C6 Playwright axe |
| Lighthouse (a11y, perf, SEO) | 🟡 `npm run lighthouse:c6` script |
| Production auth on device | 🔴 |
| Regression | ✅ C3–C7 Playwright locally |
| Error / offline UX | 🟡 Partial |

**Do not claim** App Store or Play **approval** until the respective store grants it.

---

## Phase D — External submission 🟣

| Apple | Google |
|-------|--------|
| Developer Program enrolment | Play Console |
| Certificates, provisioning | App signing |
| App Store Connect metadata | Content rating |
| Review submission & fixes | Production rollout |

**Costs / decisions:** Paid developer accounts, legal sign-off, marketing assets, D-U-N-S (org), tax — **your approval required** for spend and submit.

---

## Completed work (C5 mobile shell — local JSON)

| Item | Evidence |
|------|----------|
| Responsive 1280 / 768 / 390 | `test:e2e:c5` |
| PWA manifest + 192/512 icons | `public/manifest.webmanifest`, `public/icons/` |
| Skip link + focus | C5.2 |
| Super admin Businesses scroll @390 | C5.11 |
| Store orientation doc | This file + `MOBILE_APP_PREPARATION.md` |

---

## Dependency graph

```mermaid
flowchart LR
  C17[C1-C7 accepted]
  A[Phase A Production]
  B[Phase B Capacitor]
  C[Phase C Compliance]
  D[Phase D Submit]
  C17 --> A --> B --> C --> D
```

---

## Acceptance criteria summary

| Phase | Gate |
|-------|------|
| **C1–C7** | Master evidence + your per-stage acceptance |
| **A** | Supabase staging parity + HTTPS + legal/deletion |
| **B** | iOS + Android binaries pass device matrix |
| **C** | Store forms accurate; accessibility/device QA |
| **D** | Store approval (not guaranteed) |