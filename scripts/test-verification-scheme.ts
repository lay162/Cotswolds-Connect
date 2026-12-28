/**
 * Automated business verification scheme tests (local JSON store).
 */
import { resetLocalStore, readLocalStore, updateLocalStore } from "../lib/platform/local/store";
import { syncAllBusinessBadgesFromVerificationCases } from "../lib/verification/sync-badges";
import {
  addVerificationDocument,
  adminGrantVerificationThroughScheme,
  adminRevokeVerificationThroughScheme,
  getVerificationCaseForActor,
  startOrUpdateVerificationIntake,
  submitVerificationAppeal,
} from "../lib/repositories/verification";
import { resolveVerificationAppeal } from "../lib/repositories/verification";
import { setBusinessVerification } from "../lib/repositories/ownership";
import { assertNoDuplicateVerificationCases } from "../lib/verification/sync-badges";

const owner = readLocalStore().users.find((u) => u.id === "usr-business")!;
const intruder = readLocalStore().users.find((u) => u.id === "usr-resident")!;
const admin = readLocalStore().users.find((u) => u.id === "usr-admin")!;

function expectThrows(fn: () => Promise<unknown>, label: string) {
  return fn().then(
    () => {
      throw new Error(`Expected throw: ${label}`);
    },
    (e) => {
      if (e instanceof Error && e.message.startsWith("Expected throw")) throw e;
    },
  );
}

async function run() {
  resetLocalStore();
  await updateLocalStore((s) => {
    s.verificationCases = [];
    syncAllBusinessBadgesFromVerificationCases(s);
  });

  const ltdCase = await startOrUpdateVerificationIntake({
    businessId: "biz-cotswold-plumbing",
    applicantUserId: owner.id,
    structure: "limited_company",
    companyNumber: "12345678",
    tradingName: "Cotswold Plumbing",
    applicantLegalName: "James Wickham",
    applicantEmail: owner.email,
    primaryCategorySlug: "plumbing",
  });
  const exist = ltdCase.checks.find((c) => c.checkId === "business_existence");
  if (exist?.outcome !== "document_checked_not_independent") {
    throw new Error(`Fixture should not auto-verify independently: ${exist?.outcome}`);
  }
  if (exist.externalLookup?.dataSource !== "local_fixture") {
    throw new Error("Expected local_fixture data source");
  }
  const bizPlumb = readLocalStore().businesses.find((x) => x.id === "biz-cotswold-plumbing");
  if (bizPlumb?.badgeVerifiedBusiness) {
    throw new Error("Fixture match must not award Verified Business badge without API/admin");
  }

  await updateLocalStore((s) => {
    const b = s.businesses.find((x) => x.id === "biz-lark-coffee");
    if (b) {
      b.ownerUserId = "usr-mod";
      s.users.find((u) => u.id === "usr-mod")!.businessId = "biz-lark-coffee";
    }
  });
  const mod = readLocalStore().users.find((u) => u.id === "usr-mod")!;

  const invalid = await startOrUpdateVerificationIntake({
    businessId: "biz-lark-coffee",
    applicantUserId: mod.id,
    structure: "limited_company",
    companyNumber: "00000099",
    tradingName: "Lark Coffee",
    applicantLegalName: "Alex Lark",
    applicantEmail: mod.email,
    primaryCategorySlug: "food-drink",
  });
  if (invalid.checks.find((c) => c.checkId === "legal_registration")?.outcome !== "rejected") {
    throw new Error("Invalid CH number should reject");
  }

  const dissolved = await startOrUpdateVerificationIntake({
    businessId: "biz-lark-coffee",
    applicantUserId: mod.id,
    structure: "limited_company",
    companyNumber: "00000001",
    tradingName: "Dissolved Example",
    applicantLegalName: "Alex Lark",
    applicantEmail: mod.email,
    primaryCategorySlug: "food-drink",
  });
  const dissolvedStatus = dissolved.checks.find((c) => c.checkId === "legal_registration");
  if (dissolvedStatus?.outcome !== "admin_review_required") {
    throw new Error(`Dissolved company should escalate, got ${dissolvedStatus?.outcome}`);
  }

  let soleCase = await startOrUpdateVerificationIntake({
    businessId: "biz-lark-coffee",
    applicantUserId: mod.id,
    structure: "sole_trader",
    tradingName: "Lark Coffee House",
    applicantLegalName: "Alex Lark",
    applicantEmail: mod.email,
    primaryCategorySlug: "food-drink",
  });
  soleCase = await addVerificationDocument({
    caseId: soleCase.id,
    actor: mod,
    intake: {
      documentType: "hmrc_self_assessment",
      fields: { business_name: "Lark Coffee House", legal_name: "Alex Lark" },
    },
  });
  soleCase = await addVerificationDocument({
    caseId: soleCase.id,
    actor: mod,
    intake: {
      documentType: "trading_invoice",
      fields: { business_name: "Lark Coffee House", legal_name: "Alex Lark" },
    },
  });
  await addVerificationDocument({
    caseId: soleCase.id,
    actor: mod,
    intake: {
      documentType: "identity_evidence",
      fields: { legal_name: "Alex Lark" },
    },
  });

  await updateLocalStore((s) => {
    const b = s.businesses.find((x) => x.id === "biz-campden-build");
    if (b) {
      b.ownerUserId = admin.id;
    }
    const u = s.users.find((x) => x.id === admin.id);
    if (u) u.businessId = "biz-campden-build";
  });
  const selfCase = await startOrUpdateVerificationIntake({
    businessId: "biz-campden-build",
    applicantUserId: admin.id,
    structure: "self_employed",
    tradingName: "Campden Builds",
    applicantLegalName: "Alex Admin",
    applicantEmail: admin.email,
    primaryCategorySlug: "trades",
  });
  await addVerificationDocument({
    caseId: selfCase.id,
    actor: admin,
    intake: {
      documentType: "trading_contract",
      fields: { business_name: "Campden Builds", legal_name: "Alex Admin" },
    },
  });
  const selfTrade = readLocalStore()
    .verificationCases.find((c) => c.id === selfCase.id)
    ?.checks.find((c) => c.checkId === "trading_evidence");
  if (!selfTrade || selfTrade.outcome === "not_started") {
    throw new Error("Self-employed trading evidence should progress");
  }

  soleCase = await addVerificationDocument({
    caseId: soleCase.id,
    actor: mod,
    intake: {
      documentType: "insurance_certificate",
      fields: {
        business_name: "Totally Different Ltd",
        policyholder: "Alex Lark",
        insurer: "Demo Insurer",
        insurance_type: "public_liability",
        expiry_date: new Date(Date.now() + 86400000 * 90).toISOString().slice(0, 10),
      },
    },
  });
  const ins = soleCase.checks.find((c) => c.checkId === "insurance");
  if (ins?.outcome === "auto_verified") {
    throw new Error("Insurance upload must not auto-verify badge");
  }
  if (!readLocalStore().businesses.find((b) => b.id === "biz-lark-coffee")?.badgeInsuranceVerified) {
    /* expected */
  }

  soleCase = await addVerificationDocument({
    caseId: soleCase.id,
    actor: mod,
    intake: {
      documentType: "insurance_certificate",
      fields: {
        business_name: "Lark Coffee House",
        policyholder: "Alex Lark",
        insurer: "Demo Insurer",
        insurance_type: "public_liability",
        business_activities: "Cafe",
        expiry_date: "2020-01-01",
      },
    },
  });
  if (soleCase.checks.find((c) => c.checkId === "insurance")?.outcome !== "expired") {
    throw new Error("Expected expired insurance outcome");
  }
  if (readLocalStore().businesses.find((b) => b.id === "biz-lark-coffee")?.badgeInsuranceVerified) {
    throw new Error("Expired insurance must remove badge");
  }

  try {
    await addVerificationDocument({
      caseId: soleCase.id,
      actor: mod,
      intake: {
        documentType: "trading_invoice",
        fields: { business_name: "Lark Coffee House", legal_name: "Alex Lark" },
      },
    });
    throw new Error("Duplicate document should throw");
  } catch (e) {
    if (!(e instanceof Error) || !e.message.includes("Duplicate")) throw e;
  }

  try {
    await getVerificationCaseForActor(soleCase.id, intruder);
    throw new Error("Intruder should not read verification case");
  } catch (e) {
    if (!(e instanceof Error) || !e.message.includes("Not authorised")) throw e;
  }

  await expectThrows(
    () => setBusinessVerification("biz-lark-coffee", true, "usr-admin"),
    "legacy bypass",
  );

  await adminGrantVerificationThroughScheme({
    businessId: "biz-lark-coffee",
    actorUserId: admin.id,
    reason: "Test administrator escalation grant",
  });
  if (!readLocalStore().businesses.find((b) => b.id === "biz-lark-coffee")?.badgeVerifiedBusiness) {
    throw new Error("Admin grant should enable badges");
  }

  await adminRevokeVerificationThroughScheme({
    businessId: "biz-lark-coffee",
    actorUserId: admin.id,
    reason: "Test revocation",
  });
  if (readLocalStore().businesses.find((b) => b.id === "biz-lark-coffee")?.badgeVerifiedBusiness) {
    throw new Error("Revocation should remove badges");
  }

  try {
    const s = readLocalStore();
    s.verificationCases.push({ ...s.verificationCases[0], id: "dup", businessId: s.verificationCases[0].businessId });
    assertNoDuplicateVerificationCases(s);
    throw new Error("duplicate cases should fail assert");
  } catch (e) {
    if (!(e instanceof Error) || !e.message.includes("Duplicate")) throw e;
  }

  await submitVerificationAppeal({
    caseId: ltdCase.id,
    applicantUserId: owner.id,
    checkId: "business_existence",
    statement: "Please reconsider — register entry is current.",
  });
  const appeal = readLocalStore().verificationCases.find((c) => c.id === ltdCase.id)?.appeals[0];
  if (!appeal) throw new Error("Appeal not recorded");
  await resolveVerificationAppeal({
    appealId: appeal.id,
    caseId: ltdCase.id,
    accept: true,
    actorUserId: admin.id,
    note: "Fixture test acceptance",
  });

  console.log("All automated verification scheme checks passed.");
}

run().catch((e) => {
  console.error(e);
  process.exit(1);
});