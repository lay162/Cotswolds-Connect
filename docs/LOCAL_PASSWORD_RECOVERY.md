# Password recovery (local JSON)

## What works today (Stage C1)

| Capability | Status |
|------------|--------|
| **Sign in** with email + password | Local dev (`npm run dev`) |
| **Change password** (signed in) | Account → Change password; requires current password |
| **Forgotten password (signed out)** | Request recorded; **no reset link is delivered** |

**After a password change:** the account’s `sessionEpoch` increments. The browser that changed the password receives a **new session cookie**; all other browsers with older cookies are signed out automatically. Same mechanism will apply after genuine reset when email tokens ship.

## Dependent on future email infrastructure

Unauthenticated password reset requires a **one-time link** sent by transactional email. That needs an approved provider (**D4** in `docs/DECISIONS.md` — not connected).

Until then:

1. User submits email on **`/forgot-password`**.
2. Server logs a `password_reset_requested` audit event (no account enumeration in the UI message).
3. User sees the **same success message** whether or not the email is registered (no end-user account enumeration).
4. User is directed to **`/contact`** or sign-in / change-password while authenticated.

**Staff-only:** `audit_log` rows for `password_reset_requested` may include `detail: account_found | no_account` for support — not shown on the public form.

When email is approved, the same flow will mint a hashed token, send `/reset-password?token=…` via email, and complete reset without changing verification or role rules.

## Account activation (future migration)

See **`docs/DECISIONS.md` (D3)** for Supabase cutover — not part of local JSON recovery.

## Users who cannot access their email

- **Signed in:** change password from account settings (if they know the current password).
- **Signed out:** contact support; admin identity verification out-of-band before any email change (documented in D3).