# Local JSON backup and recovery

**Applies to:** `npm run dev` and local workflow tests while Supabase is disconnected.  
**Not for production:** Public environments must use a managed database, not writable JSON on disk.

---

## What is stored

| Path | Git | Contents |
|------|-----|----------|
| `data/local/store.json` | **Ignored** (`.gitignore`) | All local users, businesses, content, audit log (cap 2000 entries), etc. |
| `lib/platform/local/seed.ts` | Tracked | Canonical **factory** for a fresh store — demo users, sample listings, plans. |

There is **no** committed copy of your machine’s live `store.json`. Anything you create locally exists only in that file.

---

## When to back up

Back up **before**:

- Running experimental migration or import scripts against local data.
- Bulk admin operations you cannot easily undo.
- Changing verification or founding data you care about preserving.
- Deleting `data/local/` or re-cloning the repo with local work in progress.

---

## How to back up

1. Stop the dev server (avoid mid-write copies).
2. Copy the file with a timestamp:

   ```bash
   cp data/local/store.json "data/local/store.backup-$(date -u +%Y%m%dT%H%M%SZ).json"
   ```

3. Keep backups **outside** the repo if they contain real-looking PII from manual testing.

Optional: store backups in team-shared secure storage — not in Git.

---

## Recovery scenarios

| Situation | Action | Data loss |
|-----------|--------|-----------|
| **Corrupt or deleted `store.json`** | Delete the file (if partial) and restart `npm run dev`, or run `node scripts/ci-prepare-local-store.mjs` | **All** local changes since last backup |
| **Restore from backup** | Stop dev server; copy backup over `data/local/store.json`; restart | None if backup is good |
| **Return to known demo state** | Remove `store.json` and run CI prepare script or dev first-run seed | Reset to seed accounts (see `README.md`) |
| **CI failure “store missing”** | CI always runs `ci-prepare-local-store.mjs` — no manual step | N/A |

---

## Integrity checks after restore

```bash
node scripts/ci-prepare-local-store.mjs   # only if you need a fresh seed, not after restoring your backup
npm run test:local
npm run test:journeys
```

For a restored file, run tests **without** overwriting the file (do not run prepare script after restore).

---

## Migration to production

One-time export from a **chosen** local or staging snapshot is described in `docs/LOCAL_JSON_MIGRATION.md`. After cutover:

- Production reads/writes **Postgres** only.
- Do not deploy `data/local/store.json` to hosted app roots.
- Treat final JSON export as migration input, not a runtime data store.

---

## Related

- `docs/AUDIT_BASELINE_RECONCILIATION.md` — POL-05 closure  
- `docs/OUTSTANDING_DEFECTS.md` — POL-05  
- `docs/DEPLOYMENT.md` — environments and rollback (code vs future DB PITR)