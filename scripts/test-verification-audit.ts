/**
 * Independent verification scheme audit tests (local JSON).
 * Run: npm run test:verification-audit
 */
import { readPublicCatalog } from "../lib/platform/data-access/public-read";
import { resetLocalStore, readLocalStore, updateLocalStore } from "../lib/platform/local/store";
import { syncAllBusinessBadgesFromVerificationCases } from "../lib/verification/sync-badges";
import { createVerificationCase, runVerificationEngine } from "../lib/verification/engine";
import { lookupCompaniesHouse } from "../lib/verification/integrations/companies-house";
import { computePublicBadges } from "../lib/verification/badges";
import {
  addVerificationDocument,
  adminGrantVerificationThroughScheme,
  adminRevokeVerificationThroughScheme,
  startOrUpdateVerificationIntake,
} from "../lib/repositories/verification";
import { setBusinessVerification } from "../lib/repositories/ownership";

type Result = { name: string; pass: boolean; detail?: string };
const results: Result[] = [];

function record(name: string, pass: boolean, detail?: string) {
  results.push({ name, pass, detail });
  if (!pass) console.error(`FAIL: ${name}${detail ? ` — ${detail}` : ""}`);
}

async function intakeLtd(
  businessId: string,
  userId: string,
  companyNumber: string,
  tradingName: string,
  applicant: string,
) {
  await updateLocalStore((s) => {
    const b = s.businesses.find((x) => x.id === businessId);
    if (b) {
      b.ownerUserId = userId;
      s.users.find((u) => u.id === userId)!.businessId = businessId;
    }
  });
  return startOrUpdateVerificationIntake({
    businessId,
    applicantUserId: userId,
    structure: "limited_company",
    companyNumber,
    tradingName,
    applicantLegalName: applicant,
    applicantEmail: "audit@example.local",
    primaryCategorySlug: "plumbing",
  });
}

async function run() {
  resetLocalStore();
  await updateLocalStore((s) => {
    s.verificationCases = [];
    syncAllBusinessBadgesFromVerificationCases(s);
  });

  // --- Companies House ---
  const active = await intakeLtd(
    "biz-cotswold-plumbing",
    "usr-business",
    "12345678",
    "Cotswold Plumbing",
    "James Wickham",
  );
  const exist = active.checks.find((c) => c.checkId === "business_existence");
  record(
    "CH active company (fixture)",
    exist?.outcome === "document_checked_not_independent" &&
      exist.externalLookup?.dataSource === "local_fixture",
  );
  record(
    "CH does not auto-verify identity",
    active.checks.find((c) => c.checkId === "applicant_identity")?.outcome !==
      "auto_verified",
  );
  const authority = active.checks.find((c) => c.checkId === "representative_authority");
  record(
    "CH director match does not alone award owner badge level",
    !computePublicBadges(active).verifiedOwner,
    authority?.outcome,
  );

  const dissolved = await intakeLtd(
    "biz-lark-coffee",
    "usr-mod",
    "00000001",
    "Dissolved Example",
    "Alex Lark",
  );
  record(
    "CH dissolved company escalates",
    dissolved.checks.find((c) => c.checkId === "legal_registration")?.outcome ===
      "admin_review_required",
  );

  const liquidation = await intakeLtd(
    "biz-lark-coffee",
    "usr-mod",
    "22222222",
    "Liquidation Sample",
    "Alex Lark",
  );
  record(
    "CH liquidation escalates",
    liquidation.checks.find((c) => c.checkId === "legal_registration")?.outcome ===
      "admin_review_required",
  );

  const administration = await intakeLtd(
    "biz-lark-coffee",
    "usr-mod",
    "33333333",
    "Administration Sample",
    "Alex Lark",
  );
  record(
    "CH administration escalates",
    administration.checks.find((c) => c.checkId === "legal_registration")?.outcome ===
      "admin_review_required",
  );

  const nameMismatch = await intakeLtd(
    "biz-lark-coffee",
    "usr-mod",
    "44444444",
    "Totally Unrelated Trading",
    "Alex Lark",
  );
  record(
    "CH unrelated registered name escalates",
    nameMismatch.checks.find((c) => c.checkId === "business_existence")?.outcome ===
      "admin_review_required",
  );

  const multiDirector = await intakeLtd(
    "biz-campden-build",
    "usr-admin",
    "11111111",
    "Multi Director Co",
    "Unknown Person",
  );
  record(
    "CH applicant not listed as director requests authority evidence",
    multiDirector.checks.find((c) => c.checkId === "representative_authority")?.outcome ===
      "further_info_required",
  );

  const multiMatch = await intakeLtd(
    "biz-campden-build",
    "usr-admin",
    "11111111",
    "Multi Director Co",
    "Sam Alpha",
  );
  record(
    "CH multiple directors — match one",
    multiMatch.checks.find((c) => c.checkId === "representative_authority")?.outcome ===
      "document_checked_not_independent",
  );

  const origFetch = global.fetch;
  process.env.COMPANIES_HOUSE_API_KEY = "invalid-test-key";
  global.fetch = async () =>
    new Response("Unauthorized", { status: 401 }) as unknown as Response;
  const authFail = await lookupCompaniesHouse("12345678");
  global.fetch = origFetch;
  delete process.env.COMPANIES_HOUSE_API_KEY;
  record("CH invalid API credentials → pending external", authFail.errorCode === "auth_failed");

  // --- Sole trader ---
  await updateLocalStore((s) => {
    s.verificationCases = s.verificationCases.filter((c) => c.businessId !== "biz-lark-coffee");
    syncAllBusinessBadgesFromVerificationCases(s);
    s.businesses.find((b) => b.id === "biz-lark-coffee")!.ownerUserId = "usr-mod";
    s.users.find((u) => u.id === "usr-mod")!.businessId = "biz-lark-coffee";
  });
  const sole = await startOrUpdateVerificationIntake({
    businessId: "biz-lark-coffee",
    applicantUserId: "usr-mod",
    structure: "sole_trader",
    tradingName: "Lark Coffee",
    applicantLegalName: "Alex Lark",
    applicantEmail: "mod@example.local",
    primaryCategorySlug: "food-drink",
  });
  record(
    "Sole trader without CH not rejected",
    sole.checks.find((c) => c.checkId === "trading_evidence")?.outcome ===
      "further_info_required",
  );

  let soleDocs = await addVerificationDocument({
    caseId: sole.id,
    actor: readLocalStore().users.find((u) => u.id === "usr-mod")!,
    intake: {
      documentType: "trading_invoice",
      fields: { business_name: "Wrong Name", legal_name: "Alex Lark" },
    },
  });
  record(
    "Sole trader inconsistent name escalates",
    ["admin_review_required", "further_info_required"].includes(
      soleDocs.checks.find((c) => c.checkId === "trading_evidence")?.outcome ?? "",
    ),
  );

  soleDocs = await addVerificationDocument({
    caseId: sole.id,
    actor: readLocalStore().users.find((u) => u.id === "usr-mod")!,
    intake: {
      documentType: "identity_evidence",
      fields: { legal_name: "Alex Lark" },
    },
  });
  record(
    "Sole trader fair path with identity + invoice possible",
    soleDocs.checks.some((c) => c.outcome === "document_checked_not_independent"),
  );

  // --- Insurance ---
  let insCase = soleDocs;
  insCase = await addVerificationDocument({
    caseId: insCase.id,
    actor: readLocalStore().users.find((u) => u.id === "usr-mod")!,
    intake: {
      documentType: "insurance_certificate",
      fields: {
        insurer: "Test Insurer",
        policyholder: "Someone Else",
        insurance_type: "public_liability",
        business_activities: "Racing cars",
        expiry_date: new Date(Date.now() + 86400000 * 30).toISOString().slice(0, 10),
        business_name: "Lark Coffee",
      },
    },
  });
  const insCheck = insCase.checks.find((c) => c.checkId === "insurance");
  record(
    "Insurance policyholder / activities mismatch → review",
    insCheck?.outcome === "admin_review_required",
  );
  record(
    "Insurance document check ≠ Insurance Verified badge",
    insCheck?.outcome !== "auto_verified" &&
      !computePublicBadges(insCase).insuranceVerified,
  );

  insCase = await addVerificationDocument({
    caseId: insCase.id,
    actor: readLocalStore().users.find((u) => u.id === "usr-mod")!,
    intake: {
      documentType: "insurance_certificate",
      fields: { insurer: "Test", policyholder: "Alex" },
    },
  });
  record(
    "Insurance missing fields → further info",
    insCase.checks.find((c) => c.checkId === "insurance")?.outcome ===
      "further_info_required",
  );

  // --- Badge integrity ---
  try {
    await setBusinessVerification("biz-lark-coffee", true, "usr-admin");
    record("Legacy badge bypass blocked", false);
  } catch {
    record("Legacy badge bypass blocked", true);
  }

  await adminGrantVerificationThroughScheme({
    businessId: "biz-lark-coffee",
    actorUserId: "usr-admin",
    reason: "Audit test administrator grant with recorded reason",
  });
  const granted = readLocalStore().businesses.find((b) => b.id === "biz-lark-coffee");
  record("Admin grant awards badges via scheme", granted?.badgeVerifiedBusiness === true);
  const auditGrant = readLocalStore().auditLog.find(
    (a) => a.action === "verification_admin_grant_scheme",
  );
  record("Admin grant in audit log", Boolean(auditGrant));

  await adminRevokeVerificationThroughScheme({
    businessId: "biz-lark-coffee",
    actorUserId: "usr-admin",
    reason: "Audit test revocation with recorded reason",
  });
  record(
    "Revocation clears badges",
    !readLocalStore().businesses.find((b) => b.id === "biz-lark-coffee")?.badgeVerifiedBusiness,
  );

  // --- Privacy ---
  const pub = readPublicCatalog();
  record(
    "Public catalog strips verification cases",
    pub !== null && pub.verificationCases.length === 0,
  );
  record(
    "Public catalog redacts claim evidence",
    pub !== null &&
      pub.businessClaims.every(
        (c) => c.evidenceUrls.length === 0 && c.evidenceSummary === "[redacted]",
      ),
  );
  const businessPub = pub?.businesses.find((b) => b.id === "biz-lark-coffee");
  record(
    "Public business row has no storage refs",
    businessPub !== undefined &&
      !JSON.stringify(businessPub).includes("private://verification"),
  );

  const failed = results.filter((r) => !r.pass);
  console.log(`\nAudit: ${results.length - failed.length}/${results.length} passed`);
  for (const r of results) {
    console.log(`${r.pass ? "PASS" : "FAIL"} — ${r.name}${r.detail ? ` (${r.detail})` : ""}`);
  }
  if (failed.length) process.exit(1);
  console.log("\nAll verification audit checks passed.");
}

run().catch((e) => {
  console.error(e);
  process.exit(1);
});