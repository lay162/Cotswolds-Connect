# Moderator verification access (S3 — not implemented)

**Status:** Separate approval decision. Stage C2 **does not** change moderator access to verification documents or the verification admin dashboard.

## Current behaviour (unchanged)

| Layer | Moderator access |
|--------|------------------|
| Route `/admin/verification` | **Denied** — `canAccessAdmin` is `super_admin` \| `regional_admin` only |
| `canAccessVerificationCase()` | **Denied** for `moderator` (only super, scoped regional, or applicant) |
| Admin hub business table | Moderators **do not** see tier / scheme approve / revoke (C2 hub split) |
| Verification evidence in store | Never exposed on public catalog; admin UI shows redacted summaries only |

National **moderation** (news, events, offers, jobs, reviews, community) remains available via `canModerate`.

## What would be required for national moderator **read-only** verification documents (S3)

If you approve S3, a minimal, non-weakening implementation would need:

1. **New capability flag** (e.g. `canViewVerificationEvidence(role)`) distinct from `canAccessAdmin`, granting **read-only** national access for `moderator` — not full admin override actions.
2. **`canAccessVerificationCase`** — add branch: `if (user.role === "moderator" && readOnlyPolicy) return true` **without** granting `adminVerificationOverrideAction` or `verifyBusinessAction`.
3. **`/admin/verification` route** — allow entry for moderators under read-only mode; hide override forms and destructive actions; keep audit on any future moderator-specific actions.
4. **`listVerificationCasesForAdmin`** — optional filter: moderators see case metadata and check outcomes only; document download URLs remain server-gated.
5. **Admin subnav** — show Verification link only when `canViewVerificationEvidence` is true (today hidden for moderators in C2).
6. **Tests** — extend `test:verification-audit` and `test:regional-security` to assert moderators **cannot** override checks, revoke badges, or read cases outside policy; add positive read-only journey if S3 is granted.
7. **Documentation** — update `DECISIONS.md`, journey checklist, and freeze memo if policy changes.

**Explicit non-goals for S3 read-only:** no change to frozen check rules in `lib/verification/engine.ts`; no exposure of raw document files to the browser without existing redaction pipeline.