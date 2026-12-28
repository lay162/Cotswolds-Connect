# Founding programme integrity

Rules enforced in local JSON (`lib/founding/programme.ts`, `lib/repositories/admin.ts`):

| Rule | Enforcement |
|------|-------------|
| Max **50** accepted founding businesses | `countAcceptedFoundingApplications()` before accept; cap test in `test:founding-integrity` |
| **90-day** recruitment window | `foundingWindowStartsAt` + `foundingWindowEndsAt` from seed; `isFoundingRecruitmentOpen()` |
| **12-month** price protection | `priceProtectedUntil` on application + `foundingPriceProtectedUntil` on linked business |
| Founding **status** retained | `foundingMember` + `FoundingMemberBadge` on public profile |
| Audit trail | `founding_application_accepted` / `founding_application_rejected` (+ `founding_application_created`) |
| No double slots | Re-accept blocked; one accepted application per contact email |
| Rejections | Do not increment slot counter |
| Closed window | Accept throws after `foundingWindowEndsAt` |

**Test:** `npm run test:founding-integrity`