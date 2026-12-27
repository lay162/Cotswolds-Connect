# Decisions requiring your approval

Implementations below use **defaults** until you confirm. Reply in chat to override; admins can change most values without deploy.

| # | Topic | Default in codebase | Your decision |
|---|--------|---------------------|---------------|
| 1 | **Pilot launch area** | `north-cotswolds` — Bourton-on-the-Water, Stow-on-the-Wold, Moreton-in-Marsh (signup + founding open) | Confirm towns or rename area |
| 2 | **Supabase region** | Document EU (London) — you create project in dashboard | Confirm host region |
| 3 | **Membership prices** | Plans seeded with `NULL` pence — UI shows “Contact us / founding rates” | Set amounts in admin when validated |
| 4 | **Founding member cap** | `50` per founding programme row (configurable) | Approve cap |
| 5 | **Founding promotional period** | `90` days field on programme (admin-editable) | Approve duration |
| 6 | **Newsletter provider** | Store consent only in Stage 2; sync to ESP in Stage 3+ | Choose Resend / Mailchimp / etc. |
| 7 | **Stripe go-live** | No charges until Stage 4 + explicit `subscription_status` activation | Confirm |
| 8 | **Lead default allocation** | Shared enquiries unless plan grants priority (Stage 3) | Exclusive vs shared policy |
| 9 | **Company legal entity** | Privacy/terms URLs placeholder in consent copy | Provide legal URLs before production marketing |

No code path charges a card or creates a Stripe subscription in Stage 2.