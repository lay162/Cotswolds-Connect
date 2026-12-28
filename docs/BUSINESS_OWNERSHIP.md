# Business ownership & verification (local JSON)

## Concepts

| Field | Meaning |
|-------|---------|
| `ownerUserId` | Approved account linked to the listing |
| `verificationStatus` | Workflow: `unverified` → `pending` → `verified` |
| `verified` | **Public badge only** when status is `verified` and owner is linked |

New join applications (`businessApplications`) create listings on approval.  
Existing listings use `businessClaims` with evidence and admin review.

## Privacy

Claim **evidence** and application messages are stored only in the local JSON store. They are shown on:

- `/admin` (administrators only, via privileged route gating)
- `/dashboard/claims` (the submitting account only)

They are **not** included in bundled public catalog reads or directory pages.

## Fraud & conflicts (local rules)

- One owner per business; conflicting claims rejected while another is open.
- Cannot claim if `ownerUserId` is already set.
- Profile edits require `userOwnsBusiness()` unless platform admin.
- Similar-name duplicates are logged on new application approval (`business_possible_duplicate` audit).

## Future Supabase

Map to `business_owners`, `business_claims`, `business_verification_checks`, and RLS tying `auth.uid()` to owner rows. See `docs/PHASE1_DATABASE_SPEC.md`.