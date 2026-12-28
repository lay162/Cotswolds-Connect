# Data access layer

All product features read and write through **`lib/repositories/*`**, not directly from pages.

## Modes

| Mode | When | Implementation |
|------|------|----------------|
| **Local JSON** | `npm run dev`, no Supabase env | `lib/platform/local/store.ts` |
| **Supabase** | Env vars set, production target | `lib/data/catalog.ts` (partial) + future `lib/platform/supabase/*` adapters |
| **Bundled fallback** | Geography, categories when DB empty | `lib/data/cotswolds-locations.ts`, `fallback-geo.ts` |

## Adapter rule (Phase 4)

Each repository exports stable functions used by server actions and pages. Internally:

1. If `usesLocalDatabase()` → local store (current behaviour).
2. Else if `isSupabaseConfigured()` → Supabase adapter (to be implemented per entity).
3. Else → `readPublicCatalog()` bundled seed (`lib/platform/bundled-catalog.ts`) for browse-only hosting.

Sensitive data (leads, admin, private messages) never uses the bundled catalog on hosted builds.

**Do not** add a second parallel data path in page components.

## Entity map

See `docs/PHASE1_DATABASE_SPEC.md` for the target Postgres model and `docs/LOCAL_JSON_MIGRATION.md` for seed → SQL mapping.