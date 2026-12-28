# Local development seed (C2 demonstration queues)

The local JSON store is created from `createInitialLocalStore()` in `lib/platform/local/seed.ts`. It is **not** production data.

## Restore sample queues

After browser testing or manual approvals, reset to the bundled demonstration state:

```bash
npm run store:reset
```

This overwrites `data/local/store.json` from the TypeScript seed (same as CI `ci-prepare-local-store`). **Idempotent:** running it twice produces the same dataset; it does **not** append duplicate rows.

Restart the dev server if it is already running so in-memory cache reloads from disk.

## How to recognise sample records

| Signal | Meaning |
|--------|---------|
| `isSample: true` on businesses, news, events, offers, community posts | UI may show “Sample” |
| Fixed ids such as `bapp-seed-*`, `claim-pending-*`, `found-pending`, `news-pending`, `*-pending` | C2 queue fixtures only |
| `biz-page-demo-glos-*` / `biz-page-demo-oxon-*` | C3 admin **pagination** fixtures only (`lib/platform/local/seed-pagination-demo.ts`) |
| Demo emails `*@demo.cotswoldsconnect.local` / `*.example` | Local accounts only |
| Copy containing “Demo”, “demonstration”, “sample” | Not real listings |
| `audit_log` action `seed_loaded` | Store originated from seed |

Hosted production browse mode uses `bundled-catalog.ts` (seed snapshot) without writeable admin queues.

## Regeneration

- **CI:** `node scripts/ci-prepare-local-store.mjs`
- **Tests:** `resetLocalStore()` in `lib/platform/local/store.ts`
- **Validation:** `npm run test:seed-demo`, `npm run test:seed-pagination`