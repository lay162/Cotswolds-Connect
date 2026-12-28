# Deployment and rollback

## Environments (today)

| Environment | How it runs | Data |
|-------------|-------------|------|
| **Local dev** | `npm run dev` on your machine | `data/local/store.json` (gitignored) |
| **CI** | GitHub Actions on push/PR | Ephemeral seeded store for tests |
| **Hosted (Grok Build)** | Private app at `cotswolds-connect.apps.grok.bot` | No durable local JSON; browse-only until Supabase is connected |

**Supabase is not connected yet** — do not point production at a database until Phase 5 sign-off.

## Release process (single codebase)

1. Merge work to **`main`** on GitHub `lay162/Cotswolds-Connect`.
2. Confirm **CI passes** (geography, lint, `test:schemas`, prepared local store, full test matrix, build — see `.github/workflows/ci.yml`).
3. Tag optional: `git tag release-YYYY-MM-DD` for rollback reference.
4. **Republish** on Grok Build from the synced copy (`scripts/sync-publish-copy.sh` into Origin publish repo, then publish in Cursor) — only after explicit approval to update the live preview.

## Rollback

- **Code:** `git revert <commit>` on `main`, push, republish previous tag if needed.
- **Hosted app:** Republish from an earlier commit snapshot (keep tags for known-good builds).
- **Database (future):** Supabase point-in-time recovery + documented migration down strategy — not active until a project exists.

## What we do not do without approval

- Create Supabase or Stripe accounts
- Run migrations against production
- Enable live billing
- Publish untested schema changes to the public site