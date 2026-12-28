# Canonical repository

**Cotswolds Connect has one product and one development repository.**

| Role | Location |
|------|----------|
| **Canonical source of truth** | [github.com/lay162/Cotswolds-Connect](https://github.com/lay162/Cotswolds-Connect) — branch `main` for releases; feature branches `cursor/*` for controlled work |
| **Hosted preview / production (Grok Build)** | Built from a **synced snapshot** of this repo — never edited as a second codebase |
| **Origin mirror** | `lauren-moore/cotswolds-connect` — publish packaging only; sync via `scripts/sync-publish-copy.sh` when releasing |

## Rules

1. All features, fixes, migrations, and docs land in **lay162/Cotswolds-Connect** first.
2. Desktop, tablet, and mobile are **one responsive Next.js application** — not separate apps.
3. Local JSON mode (`npm run dev` without Supabase) remains supported until the database adapter is fully implemented and tested.
4. Do **not** create a second application repository or fork for “mobile only” unless explicitly approved.

## Branches and rollback

- **`main`** — integrated, CI-green releases.
- **`cursor/<topic>-1fe7`** — safe development branches; merge to `main` after verification.
- **Rollback** — revert a commit on `main` or redeploy an earlier Git tag / commit via Grok Build republish (see `docs/DEPLOYMENT.md`).