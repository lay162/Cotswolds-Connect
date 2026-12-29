# Outstanding requirements register (post C1–C7 local JSON programme)

**Date:** 29 December 2026  
**Purpose:** Honest classification of gaps — not counted as C1–C7 complete until implemented or explicitly deferred with evidence.

| Requirement | C stage | Status | Classification | Notes |
|-------------|---------|--------|----------------|-------|
| Property listing submission (LOC-01) | C7 | Not built | **Deferred (scope)** | Browse-only `/property`; C4-C12, C7-R6 verified |
| Resident-facing claim-status UI | C4/C7 | Not built | **Deferred (documented)** | Claims via admin queue; `/dashboard/claims` business-only |
| Transactional password-recovery email | C1/C7 | Audit only | **External (PROD)** | `/forgot-password` records intent; `LOCAL_PASSWORD_RECOVERY.md` |
| Newsletter ESP integration | C4/C7 | Audit log only | **External (LOC-05)** | Form validates; no provider |
| Stripe / membership self-serve pay | — | Not built | **External (by design)** | Admin plan pricing only locally |
| Supabase / production DB | Post-C7 | Not connected | **Phase A (authorised later)** | Local JSON preserved C5–C7 |
| Capacitor iOS/Android projects | Post-C7 | Not in repo | **Phase B** | Architecture documented |
| Account deletion workflow | Post-C7 | Not built | **Phase A4** | Required before store submission |
| Final legal policies (non-placeholder) | Post-C7 | Placeholder routes | **Phase A4 + legal review** | `/legal/*` exist; copy placeholder |
| S3 moderator private verification evidence | C3 | Not approved | **Decision pending** | `MODERATOR_VERIFICATION_S3.md` |
| Push notifications | — | Not built | **Future** | In-app prefs only |
| Cross-device sync | — | N/A locally | **Phase A** | Single `store.json` until Supabase |
| App Store / Play submission | — | Not started | **Phase D** | See `APP_STORE_READINESS.md` |