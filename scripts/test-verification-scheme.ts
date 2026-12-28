/**
 * Automated business verification scheme tests (local JSON store).
 * Run after: node scripts/ci-prepare-local-store.mjs
 */
import { resetLocalStore, readLocalStore, updateLocalStore } from "../lib/platform/local/store";
import {
  addVerificationDocument,
  adminSetCheckOutcome,
  getVerificationCaseForActor,
  startOrUpdateVerificationIntake,
  submitVerificationAppeal,
} from "../lib/repositories/verification";
import { resolveVerificationAppeal } from "../lib/repositories/verification";
import type { PlatformUser } from "../lib/platform/local/types";

resetLocalStore();

const owner: PlatformUser = readLocalStore().users.find((u) => u.id === "usr-business")!;
const intruder: PlatformUser = readLocalStore().users.find((u) => u.id === "usr-resident")!;
const admin: PlatformUser = readLocalStore().users.find((u) => u.id === "usr-admin")!;

async function run() {
  // Ltd auto verification via Companies House fixtures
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
  if (exist?.outcome !== "auto_verified") {
    throw new Error(`Expected ltd auto existence, got ${exist?.outcome}`);
  }
  let bizPlumb = readLocalStore().businesses.find((x) => x.id === "biz-cotswold-plumbing");
  if (!bizPlumb?.badgeVerifiedBusiness) {
    throw new Error("Ltd register match should enable Verified Business badge");
  }

  // Failed register lookup (after linking owner)
  await updateLocalStore((s) => {
    const b = s.businesses.find((x) => x.id === "biz-lark-coffee");
    if (b) {
      b.ownerUserId = "usr-mod";
      s.users.find((u) => u.id === "usr-mod")!.businessId = "biz-lark-coffee";
    }
  });
  const failCase = await startOrUpdateVerificationIntake({
    businessId: "biz-lark-coffee",
    applicantUserId: "usr-mod",
    structure: "limited_company",
    companyNumber: "00000099",
    tradingName: "Lark Coffee",
    applicantLegalName: "Alex Lark",
    applicantEmail: "mod@example.cotswoldsconnect.local",
    primaryCategorySlug: "food-drink",
  });
  const legal = failCase.checks.find((c) => c.checkId === "legal_registration");
  if (legal?.outcome !== "rejected") {
    throw new Error(`Expected rejected legal check for missing company, got ${legal?.outcome}`);
  }

  // Sole trader document path (reuse case, new structure)
  const mod = readLocalStore().users.find((u) => u.id === "usr-mod")!;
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
      documentType: "trading_invoice",
      fields: {
        business_name: "Lark Coffee House",
        legal_name: "Alex Lark",
      },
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
  const trade = soleCase.checks.find((c) => c.checkId === "trading_evidence");
  if (!trade || trade.outcome === "not_started") {
    throw new Error("Sole trader trading evidence should progress");
  }

  // Name mismatch → admin review
  soleCase = await addVerificationDocument({
    caseId: soleCase.id,
    actor: mod,
    intake: {
      documentType: "insurance_certificate",
      fields: {
        business_name: "Totally Different Ltd",
        policyholder: "Alex Lark",
        expiry_date: new Date(Date.now() + 86400000 * 90).toISOString().slice(0, 10),
        insurer: "Demo Insurer",
      },
    },
  });
  const ins = soleCase.checks.find((c) => c.checkId === "insurance");
  if (ins?.outcome !== "admin_review_required") {
    throw new Error(`Expected insurance admin review on name mismatch, got ${ins?.outcome}`);
  }

  // Expired insurance
  soleCase = await addVerificationDocument({
    caseId: soleCase.id,
    actor: mod,
    intake: {
      documentType: "insurance_certificate",
      fields: {
        business_name: "Lark Coffee House",
        policyholder: "Alex Lark",
        expiry_date: "2020-01-01",
        insurer: "Demo Insurer",
      },
    },
  });
  const insExp = soleCase.checks.find((c) => c.checkId === "insurance");
  if (insExp?.outcome !== "expired") throw new Error("Expected expired insurance outcome");

  // Duplicate document rejection
  try {
    await addVerificationDocument({
      caseId: soleCase.id,
      actor: mod,
      intake: {
        documentType: "trading_invoice",
        fields: {
          business_name: "Lark Coffee House",
          legal_name: "Alex Lark",
        },
      },
    });
    throw new Error("Duplicate document should throw");
  } catch (e) {
    if (!(e instanceof Error) || !e.message.includes("Duplicate")) {
      throw e;
    }
  }

  // Unauthorised evidence access
  try {
    await getVerificationCaseForActor(soleCase.id, intruder);
    throw new Error("Intruder should not read verification case");
  } catch (e) {
    if (!(e instanceof Error) || !e.message.includes("Not authorised")) {
      throw e;
    }
  }

  // Admin revocation
  await adminSetCheckOutcome({
    caseId: ltdCase.id,
    checkId: "business_existence",
    outcome: "suspended_revoked",
    reason: "Test revocation",
    actorUserId: admin.id,
  });
  const b2 = readLocalStore().businesses.find((x) => x.id === "biz-cotswold-plumbing");
  if (b2?.badgeVerifiedBusiness) {
    throw new Error("Badge should clear when existence suspended");
  }

  // Appeal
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