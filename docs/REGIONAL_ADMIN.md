# Regional administration (local JSON)

County-based admin regions live in `lib/admin/regions.ts`. Regional administrators are assigned via **`/admin/regions`** (super only).

## Scope enforcement

- Server actions use `lib/admin/scope-guard.ts` — geography is resolved from entity IDs in the store, not from URL or form parameters.
- Moderators remain **nationally** scoped for moderation (`canModerate`).
- Audit search ignores any `regionSlug` query parameter; visibility uses the signed-in user’s assigned regions only.

## Audit log backfill

Historical audit rows without `regionSlug` are updated when:

- The store is loaded from disk, or
- Any `updateLocalStore` / `resetLocalStore` runs.

Mapping uses `lib/admin/audit-region-backfill.ts` and only sets a region when the entity + `entityId` resolves to a known settlement or business county. Rows for `store`, `newsletter`, `membership_plan`, etc. stay without a region.

## Tests

- `npm run test:regional-admin`
- `npm run test:regional-security` (forged query params cannot widen audit or analytics)