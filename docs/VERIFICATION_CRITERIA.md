# Business verification criteria (admin)

> Full scheme: `docs/AUTOMATED_VERIFICATION_SCHEME.md`. Badges are **only** derived from verification cases.

## Principles

1. **Ownership ≠ verification** — approving a claim or application never sets badges.
2. **No legacy bypass** — direct “verify business” without a case and recorded reason is blocked.
3. **One case per business** — no duplicate or conflicting cases.
4. **Administrator overrides** — require a written reason; stored on the check and in `auditLog`.
5. **Insurance Verified** — only when the insurance check is `auto_verified` (insurer confirmation or explicit admin setting after review), never from upload alone.

## When administrators act

- Conflicting documents, dissolved companies, or fraud **signals** (escalated as review, not auto-fraud).
- `pending_external` when Companies House API is down or unset.
- Appeals (`pending` → accepted/rejected with note).
- Fixture-only register matches in local dev (cannot award Verified Business without API or admin grant).

## Revocation

Use `/admin/verification` or “Revoke via scheme” with reason → all active checks `suspended_revoked`, badges cleared on sync.

Revoke when identity, insurance, or authority is invalidated; misleading profile; repeated abuse.

## Public display

`isPubliclyVerified()` requires **Verified Business** and **Verified Owner** badges. Insurance is separate.

See `/trust/verification` for resident-facing explanations (no government/HMRC endorsement).