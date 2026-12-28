# Authentication & session security audit

**Scope:** Local JSON development auth (`localDevAuthEnabled()`). Hosted production builds remain browse-only (no sign-in).  
**Baseline milestone:** `898c2d0` · **Hardening + P0.3:** subsequent commit on `main`.

## Checklist results

| # | Control | Result | Notes |
|---|---------|--------|-------|
| 1 | scrypt + salt + validation | **Pass** | N=16384, r=8, p=1; 16-byte salt; zod min 10 chars; `test:auth-security` |
| 2 | Hashes never exposed | **Pass (fixed)** | `getCurrentUser()` returns `SessionUser` without `passwordHash`; audit test |
| 3 | Session signing secrets | **Pass** | Dev fallback only when `NODE_ENV=development`; prod auth disabled; env secret must be ≥32 chars if set |
| 4 | Cookie flags | **Pass** | `httpOnly`, `sameSite=lax`, `secure` in production; logout sets `maxAge: 0` |
| 5 | Session expiry / logout | **Pass (fixed)** | `issuedAt` enforced in `parseSessionToken`; cookie maxAge 14d; logout clears cookie |
| 6 | Failed login limits | **Pass (added)** | 8 failures / 15 min per email (in-process); `login-rate-limit.ts` |
| 7 | CSRF on writes | **Pass (added)** | `assertSafeServerActionOrigin()` on auth, register, profile, messaging |
| 8 | Email normalisation + dedupe | **Pass** | Lowercase trim on register/login; case-insensitive duplicate test |
| 9 | No self role escalation | **Pass** | `registerResident` forces `resident`; `updateOwnProfile` whitelists fields only |
| 10 | Admin / owner permissions | **Pass** | Unchanged layouts + `assertAdmin` / dashboard layout |
| 11 | IDOR (messages, profile, notifications) | **Pass** | Thread + profile checks throw Forbidden; notifications scoped by `userId` |
| 12 | Demo creds not production | **Pass** | `localDevAuthEnabled()` false in production; demo password only in dev README/shortcuts |

## Automated tests

| Script | Covers |
|--------|--------|
| `npm run test:auth-security` | Password, session, expiry, hash exposure, rate limit, email dedupe, IDOR profile |
| `npm run test:journeys` | Resident messaging, registration, **founding accept/reject + slots** |
| `npm run test:ownership-security` | Business/admin ownership boundaries (unchanged) |

## Remaining limitations (accepted for local JSON)

- **Stateless sessions** — no server-side revocation list; stolen cookie valid until expiry or logout on that browser.
- **Middleware** checks cookie presence only; cryptographic validation happens in server layouts/actions via `getSession()`.
- **Rate limits** are in-memory per Node process (reset on restart; not suitable for multi-instance production).
- **`ALLOW_LOCAL_DATABASE=true` in production** still disables auth (`localDevAuthEnabled` requires non-production `NODE_ENV`).
- **Bundled seed** in `getBundledReadOnlyStore()` includes demo password hashes for server-only code paths — never sent to clients after `SessionUser` stripping.
- **Next.js Server Actions** also perform framework origin checks; our `Sec-Fetch-Site` guard adds defence when the header is present.

## Operational notes

- Set `SESSION_SIGNING_SECRET` (≥32 random characters) if you run multiple local processes that must share sessions.
- Demo password: `CotswoldsDemo123!` — documented for `@demo.cotswoldsconnect.local` accounts only.