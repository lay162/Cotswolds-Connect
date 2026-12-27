# Stage 1 — completed

## Delivered

- **Architecture:** `docs/ARCHITECTURE.md` — stack, multi-region model, RBAC, lead/commercial design.
- **Roadmap:** `docs/ROADMAP.md` — staged checklist for Stages 2–5.
- **Design system:** Forest green / ivory / gold tokens, Cormorant Garamond + Source Sans 3, rounded cards, logo mark.
- **Navigation:** All 11 primary sections + sign-in route with working links.
- **Homepage:** Hero, location/search UI (preview), featured rails — all demo cards labeled **Demo**.
- **Responsive:** Mobile sheet menu, desktop nav with “More” dropdown.
- **Build:** `npm run build` passes.

## Explicitly not in Stage 1

- Database, Supabase, auth, real listings, leads, Stripe, admin, or analytics.

## Next — Stage 2

1. Supabase project + migrations (`regions`, `towns`, `profiles`, `businesses`, categories).
2. Auth flows (resident / business owner).
3. Directory search and business profile pages with real empty states (no fake businesses).