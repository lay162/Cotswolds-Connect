# Verification scheme — development freeze

**Frozen as of:** commits `e29bbfd`, `56fae6c`, audit follow-up on `main`.

The Automated Business Verification Scheme is **complete for the local JSON development stage**.

## Policy

- **No new verification features** unless a **genuine defect** is reported (regression, security hole, or incorrect badge behaviour).
- Maintenance allowed: test fixes, copy clarifications, dependency updates that do not change rules.
- Future work (insurer APIs, encrypted evidence blobs, live CH in production) is tracked under **platform roadmap**, not verification scope.

## Regression gate

Before any release touching `lib/verification/` or verification admin/dashboard routes:

- `npm run test:verification-audit`
- `npm run test:verification-scheme`
- `npm run test:ownership-security`