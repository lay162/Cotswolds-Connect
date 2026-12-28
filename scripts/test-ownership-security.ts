/**
 * Security checks for ownership, claims, and profile edits.
 * Run: npx tsx scripts/test-ownership-security.ts (after ci-prepare-local-store)
 */
import { readLocalStore, resetLocalStore } from "../lib/platform/local/store";
import { updateBusinessProfile } from "../lib/repositories/businesses";
import {
  approveBusinessClaim,
  rejectBusinessClaim,
  setBusinessVerification,
  submitBusinessClaim,
} from "../lib/repositories/ownership";
import {
  adminGrantVerificationThroughScheme,
  adminRevokeVerificationThroughScheme,
  startOrUpdateVerificationIntake,
} from "../lib/repositories/verification";

function expectThrows(fn: () => Promise<unknown> | void, label: string) {
  return Promise.resolve()
    .then(fn)
    .then(() => {
      throw new Error(`Expected throw: ${label}`);
    })
    .catch((e) => {
      if (e instanceof Error && e.message.startsWith("Expected throw")) throw e;
    });
}

async function main() {
  resetLocalStore();

  await expectThrows(
    () =>
      updateBusinessProfile(
        "biz-cotswold-plumbing",
        { tagline: "Hacked" },
        "usr-resident",
        { id: "usr-resident", businessId: undefined, role: "resident" },
      ),
    "unauthorised profile edit",
  );

  await submitBusinessClaim({
    businessId: "biz-lark-coffee",
    applicantUserId: "usr-resident",
    claimantName: "Resident",
    claimantEmail: "resident@demo.cotswoldsconnect.local",
    role: "owner",
    businessStructure: "sole_trader",
    evidenceSummary: "First claim with sufficient evidence for review.",
  });

  await expectThrows(
    () =>
      submitBusinessClaim({
        businessId: "biz-lark-coffee",
        applicantUserId: "usr-mod",
        claimantName: "Mod",
        claimantEmail: "moderator@demo.cotswoldsconnect.local",
        role: "owner",
        businessStructure: "sole_trader",
        evidenceSummary: "Conflicting claim that should be blocked while pending.",
      }),
    "conflicting claim while another is pending",
  );

  const claim = readLocalStore().businessClaims.find((c) => c.businessId === "biz-lark-coffee")!;
  await approveBusinessClaim(claim.id, "usr-admin");

  const lark = readLocalStore().businesses.find((b) => b.id === "biz-lark-coffee")!;
  if (lark.verified) throw new Error("Ownership approval must not auto-verify");
  if (lark.badgeVerifiedBusiness || lark.badgeVerifiedOwner) {
    throw new Error("Ownership approval must not award badges");
  }

  await expectThrows(
    () => setBusinessVerification("biz-lark-coffee", true, "usr-admin"),
    "legacy verification bypass",
  );

  await startOrUpdateVerificationIntake({
    businessId: "biz-lark-coffee",
    applicantUserId: "usr-resident",
    structure: "sole_trader",
    tradingName: "Lark Coffee House",
    applicantLegalName: "Jordan Resident",
    applicantEmail: "resident@demo.cotswoldsconnect.local",
    primaryCategorySlug: "food-drink",
  });
  await adminGrantVerificationThroughScheme({
    businessId: "biz-lark-coffee",
    actorUserId: "usr-admin",
    reason: "Security test administrator grant through scheme",
  });
  if (!readLocalStore().businesses.find((b) => b.id === "biz-lark-coffee")?.verified) {
    throw new Error("Scheme grant should set verified badges");
  }

  await adminRevokeVerificationThroughScheme({
    businessId: "biz-lark-coffee",
    actorUserId: "usr-admin",
    reason: "Security test revocation through scheme",
  });
  if (readLocalStore().businesses.find((b) => b.id === "biz-lark-coffee")?.verified) {
    throw new Error("Scheme revocation should clear verified flag");
  }

  await submitBusinessClaim({
    businessId: "biz-campden-build",
    applicantUserId: "usr-mod",
    claimantName: "Mod",
    claimantEmail: "moderator@demo.cotswoldsconnect.local",
    role: "owner",
    businessStructure: "limited_company",
    evidenceSummary: "Claim to be rejected in security test with enough text.",
  });
  const rejectedId = readLocalStore().businessClaims.find(
    (c) => c.businessId === "biz-campden-build" && c.applicantUserId === "usr-mod",
  )!.id;
  await rejectBusinessClaim(rejectedId, "usr-admin", "Insufficient evidence");

  await expectThrows(
    () =>
      submitBusinessClaim({
        businessId: "biz-cotswold-plumbing",
        applicantUserId: "usr-resident",
        claimantName: "Resident",
        claimantEmail: "resident@demo.cotswoldsconnect.local",
        role: "owner",
        businessStructure: "sole_trader",
        evidenceSummary: "Should not claim an already-owned listing with enough chars.",
      }),
    "claim on owned business",
  );

  try {
    const s = readLocalStore();
    if (s.verificationCases[0]) {
      s.verificationCases.push({
        ...s.verificationCases[0],
        id: "vcase-dup",
        businessId: s.verificationCases[0].businessId,
      });
      const { assertNoDuplicateVerificationCases } = await import(
        "../lib/verification/sync-badges"
      );
      assertNoDuplicateVerificationCases(s);
    }
    throw new Error("Expected throw: duplicate verification case guard");
  } catch (e) {
    if (e instanceof Error && e.message.startsWith("Expected throw")) throw e;
    if (!(e instanceof Error) || !e.message.includes("Duplicate")) throw e;
  }

  console.log("All ownership security checks passed.");
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});