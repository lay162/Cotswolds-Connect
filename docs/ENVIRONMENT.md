# Environment variables

No variables are **required** for local development (`npm run dev` uses JSON store + dev sign-in).

## Application (optional until integration)

| Variable | Required when | Purpose |
|----------|----------------|---------|
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase connected | Project API URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase connected | Public anon key (RLS-enforced) |
| `SUPABASE_SERVICE_ROLE_KEY` | Server-only admin scripts | **Never** expose to browser; not used in app bundle |
| `SESSION_SIGNING_SECRET` | Local signed sessions (recommended) | HMAC for `cc_session` in dev |
| `ALLOW_LOCAL_DATABASE` | `next start` local prod-mode testing | Allow JSON store when `NODE_ENV=production` on your machine |

## Future (documented, not wired live)

| Variable | Service | Purpose |
|----------|---------|---------|
| `STRIPE_SECRET_KEY` | Stripe | Server API (test mode first) |
| `STRIPE_WEBHOOK_SECRET` | Stripe | Webhook verification |
| `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` | Stripe | Checkout (public) |
| `RESEND_API_KEY` or similar | Email | Transactional notifications |
| `SENTRY_DSN` | Monitoring | Error reporting |

## Grok Build / hosted

Secrets for a published app are set in **Cursor → Apps → Secrets**, not committed to git. See `docs/DEPLOYMENT.md`.

## Third-party services (planned, not purchased)

- **Supabase** — Postgres, Auth, Storage (EU region target)
- **Stripe** — subscriptions (test mode only until approval)
- **Email provider** — enquiry and notification delivery
- **Custom domain** — when you approve DNS registrar/hosting