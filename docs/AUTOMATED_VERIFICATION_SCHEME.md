# Automated Business Verification Scheme

Cotswolds Connect verifies businesses **automatically first**. Each check keeps its **own outcome** — we do not collapse results into a single status.

## Per-check outcomes

`not_started` · `auto_verified` · `document_checked_not_independent` · `pending_external` · `further_info_required` · `admin_review_required` · `rejected` · `expired` · `suspended_revoked`

## Check types

| Check | Purpose |
|-------|---------|
| `business_existence` | Trading entity appears genuine |
| `legal_registration` | Register or partnership evidence |
| `applicant_identity` | Person submitting evidence |
| `representative_authority` | Right to manage the listing |
| `trading_evidence` | Invoices / contracts / HMRC-style metadata |
| `bank_account` | Optional supporting evidence |
| `insurance` | Cover metadata and expiry |

## Public badges (independent)

- **Verified business** — existence + registration/trading rules for the structure met.
- **Verified owner** — identity + authority checks met.
- **Insurance verified** — insurance check `auto_verified`, or administrator sign-off after review (upload alone is never enough).

Badges are **not** government or HMRC approval.

## Business structures

Requirements adapt via `lib/verification/structures.ts`:

- **Ltd** — Companies House number; register lookup drives existence/legal checks.
- **Sole trader / self-employed** — trading + optional HMRC metadata; no Companies House requirement.
- **Partnership** — partnership agreement metadata + trading evidence.
- **Other** — fair route via trading evidence without unnecessary tax disclosure.

Sector-specific insurance expectations: `lib/verification/rules/insurance-requirements.ts` (recommended PLI for some trades only).

## Official integrations

| Provider | Local behaviour | Production |
|----------|-----------------|------------|
| Companies House | `data/local/companies-house-fixtures.json` | Set `COMPANIES_HOUSE_API_KEY` and extend `lookupCompaniesHouse` |
| HMRC | Not claimed as independent | No route unless an authorised API exists |
| Open banking | Not connected | Hook in `bank_account` check when approved |
| Insurer verification | Certificate field validation only | Insurer API when available |

Director/PSC data **does not** automatically prove the logged-in user's identity.

## Document processing

Applicants enter **structured metadata** locally (no insecure public file upload). Production uses `private://verification/...` storage refs via `lib/verification/evidence-store.ts`.

Pipeline: `lib/verification/documents/process.ts` — consistency checks, confidence scores (capped below conclusive proof), duplicate hashing, fraud signals → `admin_review_required`.

## Privacy

- Cases and documents live in `verificationCases[]` — **never** in the public catalog bundle.
- Access: `lib/verification/evidence-access.ts` (owner + administrators).
- Evidence access logged in `auditLog`.
- See `retentionNote()` in evidence-store for production retention/deletion.

## Appeals

Owners submit appeals per check; administrators resolve with audit trail (`submitVerificationAppeal`, `resolveVerificationAppeal`).

## UI

- Owner: `/dashboard/verification`
- Admin queues: `/admin/verification`

## Tests

`npm run test:verification-scheme` after `node scripts/ci-prepare-local-store.mjs`.