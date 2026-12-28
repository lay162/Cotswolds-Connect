# Automated Business Verification Scheme

## Source of truth

- **Badges** on `PlatformBusiness` are written only by `syncAllBusinessBadgesFromVerificationCases()` from active `verificationCases[]`.
- **Legacy direct verify** (`setBusinessVerification`) throws — administrators must use `/admin/verification` or “Approve via scheme” with a recorded reason.
- **Ownership approval** never awards badges; it resets badge flags and clears verification workflow fields.
- **One verification case per business** — duplicates are rejected at persist time.

## Per-check outcomes

Each check keeps its own outcome (never collapsed):  
`not_started` · `auto_verified` · `document_checked_not_independent` · `pending_external` · `further_info_required` · `admin_review_required` · `rejected` · `expired` · `suspended_revoked`

## Public badges

| Badge | Meaning |
|-------|---------|
| Verified Business | Structure-specific existence + registration/trading checks pass (see badge rules). |
| Verified Owner | Identity + authority checks pass. |
| Insurance Verified | Insurance check outcome is **`auto_verified` only** (insurer API or administrator sets this after review). |

Resident-facing copy: `/trust/verification` and tooltips on profile badges. **Not government or HMRC endorsement.**

## Companies House

| Mode | `dataSource` | Badge impact |
|------|----------------|---------------|
| **Live API** (`COMPANIES_HOUSE_API_KEY` set) | `companies_house_api` | Active company + name match → `auto_verified` on register checks → can earn Verified Business badge. |
| **Local fixtures** (no API key) | `local_fixture` | Outcomes are `document_checked_not_independent` with explicit “fixture simulation” reasons — **not independent verification**, no Verified Business badge from register alone. |

Implementation: `lib/verification/integrations/companies-house-api.ts` (official Public Data API shape). Every lookup records `requestedAt`, `completedAt`, `registerOutcome`, `httpStatus`, and `summary` on the check’s `externalLookup`.

Director/PSC data never alone proves the logged-in user’s identity.

## Sole trader & self-employed

Fair route without Companies House or UTR/full tax returns:

- HMRC Self Assessment **metadata** (optional)
- Invoices, contracts, partnership agreements
- Optional bank excerpt (supporting)
- Bundle scoring: `lib/verification/rules/trading-evidence.ts`
- Outcomes are **document checked**, not HMRC-independent verification

## Insurance

- Required metadata: insurer, policyholder, type, activities, cover dates (`lib/verification/rules/insurance-certificate.ts`)
- Expired / incomplete / inconsistent → `expired`, `further_info_required`, or `admin_review_required`
- Upload or extraction **never** awards Insurance Verified badge
- Future hooks: `insurerVerificationHooks[]` in `insurance-certificate.ts`

Sector expectations: `lib/verification/rules/insurance-requirements.ts` (PLI recommended for some trades only).

## Decision engine

`lib/verification/engine.ts`

- Independent register evidence → `auto_verified` (API only)
- Incomplete → `further_info_required`
- Conflicts / fraud signals → `admin_review_required` (not automatic “fraud” label)
- Expiry → `expired` and badge removal on sync
- Appeals: `submitVerificationAppeal` / `resolveVerificationAppeal`
- Confidence scores cap below conclusive authenticity; administrators override with audit

## Evidence storage

| Environment | Behaviour |
|-------------|-----------|
| **Local JSON** | Metadata + `private://` refs only — `EVIDENCE_STORAGE_MODE=local_metadata_only` |
| **Production (awaiting)** | Encrypted object storage, retention (~24 months), secure deletion, access audit — see `lib/verification/evidence-store.ts` |

No public document upload routes.

## UI & admin

- Owners: `/dashboard/verification`
- Administrators: `/admin/verification` (queues + per-check override)
- Legacy admin table: “Approve via scheme” requires reason text

## Implementation status

| Capability | Status |
|------------|--------|
| Per-check engine + cases | **Implemented** (local JSON) |
| Companies House fixtures | **Simulated locally** |
| Companies House live API client | **Implemented** (activates with free API key; no cost in repo) |
| HMRC / insurer independent verify | **Awaiting authorised integrations** |
| Encrypted blob storage | **Awaiting production infrastructure** |
| Open banking | **Architecture only** |

## Tests

After `node scripts/ci-prepare-local-store.mjs`:

- `npm run test:verification-audit` — independent audit matrix (see `docs/VERIFICATION_AUDIT_REPORT.md`)
- `npm run test:verification-scheme`
- `npm run test:ownership-security` (includes legacy bypass attempt)

## Public catalog privacy

`readPublicCatalog()` returns `sanitizeForPublicCatalog()` — verification cases and claim evidence are stripped/redacted.