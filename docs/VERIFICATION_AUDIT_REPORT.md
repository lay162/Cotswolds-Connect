# Business Verification Scheme — independent audit report

**Milestone audited:** post `e29bbfd` hardening + this audit pass  
**Method:** Source review, public-surface grep, automated `test:verification-audit`, existing scheme/security/journey suites, production `build`.

## 1. Companies House

| Scenario | Tested | Result |
|----------|--------|--------|
| Active company (fixture) | Yes | Pass — `document_checked_not_independent`, `local_fixture` |
| Dissolved | Yes | Pass — `admin_review_required` |
| Liquidation | Yes | Pass — `admin_review_required` |
| Administration | Yes | Pass — `admin_review_required` |
| Registered name unrelated to trading | Yes | Pass — `admin_review_required` |
| Trading ≠ registered (partial overlap) | Via engine | Pass — review or document-checked paths |
| Multiple directors | Yes | Pass — non-listed applicant → `further_info_required` |
| Applicant listed among directors | Yes | Pass — authority document-checked only |
| Invalid API credentials (401 mock) | Yes | Pass — `auth_failed` → `pending_external` |
| API timeout / outage | Code | `AbortSignal.timeout(12s)` → `service_unavailable` (not live-tested) |
| Live API with valid key | Manual | Requires operator-supplied free API key |

**Identity / authority:** Register match never sets `applicant_identity` to `auto_verified`. Director match caps below owner badge threshold unless admin grants.

## 2. Sole trader / self-employed

| Scenario | Tested | Result |
|----------|--------|--------|
| No Companies House | Yes | Pass — `further_info_required`, not `rejected` |
| Evidence bundles | Yes | Pass — invoice/HMRC/contract scoring |
| Inconsistent names | Yes | Pass — review / further info |
| Minimal documentation | Partial | `further_info_required` — fair; admin can grant after appeal |
| UTR / full tax return | N/A | Stripped if submitted; not required |

## 3. Insurance

| Scenario | Tested | Result |
|----------|--------|--------|
| Types & activities metadata | Yes | Pass — required fields enforced |
| Policyholder mismatch | Yes | Pass — `admin_review_required` |
| Activities mismatch | Yes | Pass — `admin_review_required` |
| Expired | Yes (scheme tests) | Pass — `expired`, badge cleared |
| Missing details | Yes | Pass — `further_info_required` |
| Upload alone → Insurance Verified | Yes | Pass — blocked |

## 4. Badge integrity

| Control | Tested | Result |
|---------|--------|--------|
| Legacy `setBusinessVerification` bypass | Yes | Pass — throws |
| Expiry / revocation removes badges | Yes | Pass |
| Independent badges | Code review | Pass — separate flags; insurance isolated |
| Admin reason + audit | Yes | Pass — `verification_admin_grant_scheme` |
| Public exposure of evidence | Yes | Pass — `sanitizeForPublicCatalog` |

## 5. Appeals & fairness

| Control | Status |
|---------|--------|
| Per-check reasons on owner dashboard | **Implemented** (this audit) |
| Appeal form | **Implemented** (this audit) |
| Admin appeal resolution | Implemented (existing) |

## 6. Privacy & security

| Control | Status |
|---------|--------|
| Metadata-only local storage | Implemented |
| No public file upload routes | Implemented |
| `private://` refs not on public profiles | Audited — pass |
| Public catalog redaction | **Implemented** (this audit) |
| Production encrypted storage | **Awaiting infrastructure** |

## 7. Public trust wording

Reviewed `/trust/verification`, badge tooltips, business profile link — no Government/HMRC/CH endorsement claims.

## Remaining risks

1. **Live Companies House** behaviour depends on real API responses (only mocked 401 in CI).
2. **`adminGrantVerificationThroughScheme`** can award business/owner badges without live register — by design, with mandatory reason and audit.
3. **Bundled `data/local/store.json`** in repo is dev-only; production must not publish writable store files.
4. **Insurer / HMRC independent confirmation** not available until integrations exist.

## External integrations still required

- Companies House (live key in deployment)
- Insurer verification hooks (`insurerVerificationHooks`)
- Open banking for bank confirmation
- Encrypted object storage for document bytes

## Local JSON stage readiness

**Yes** — suitable to treat the verification scheme as **complete for local JSON development**, with documented limits above. Run:

- `npm run test:verification-audit`
- `npm run test:verification-scheme`
- `npm run test:ownership-security`
- `npm run test:journeys`
- `npm run build`