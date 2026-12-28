# Business verification criteria (admin)

> **Automated scheme:** Per-check outcomes, badges, and queues are documented in `docs/AUTOMATED_VERIFICATION_SCHEME.md`. This page covers legacy admin overrides and policy.

Verification is **independent** of ownership approval. Approving a claim or application **never** sets verified status.

## When to verify

Verify only when **all** are true:

1. **Ownership** — `ownerUserId` is set and matches the approved claim or application.
2. **Identity evidence** — Companies House, domain-email, or physical trading address checks recorded in the claim/application (admin-only fields).
3. **Listing accuracy** — Business name, location, and categories match evidence.
4. **No open fraud reports** — No unresolved reports against the business or owner account.

Mark **pending** when evidence is partial but promising (awaiting documents).

## When to revoke

Revoke verification when:

- Evidence was incorrect or misleading.
- Business changes ownership without a new review.
- Repeated community or customer reports upheld by moderation.
- Listing used for spam, scams, or impersonation.

Revocation sets `verified = false` and `verificationStatus = unverified`. Ownership may remain for the account to correct the profile.

## Public display

The “Verified member” badge uses `isPubliclyVerified()` — requires owner linked, `verificationStatus === verified`, and `verified === true`.