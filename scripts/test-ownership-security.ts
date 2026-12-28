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
        evidenceSummary: "Conflicting claim that should be blocked while pending.",
      }),
    "conflicting claim while another is pending",
  );

  const claim = readLocalStore().businessClaims.find((c) => c.businessId === "biz-lark-coffee")!;
  await approveBusinessClaim(claim.id, "usr-admin");

  const lark = readLocalStore().businesses.find((b) => b.id === "biz-lark-coffee")!;
  if (lark.verified) throw new Error("Ownership approval must not auto-verify");
  if (lark.verificationStatus !== "unverified") {
    throw new Error("Ownership approval must reset verification status");
  }

  await setBusinessVerification("biz-lark-coffee", true, "usr-admin");
  if (!readLocalStore().businesses.find((b) => b.id === "biz-lark-coffee")?.verified) {
    throw new Error("Verification should set verified flag");
  }

  await setBusinessVerification("biz-lark-coffee", false, "usr-admin");
  if (readLocalStore().businesses.find((b) => b.id === "biz-lark-coffee")?.verified) {
    throw new Error("Revocation should clear verified flag");
  }

  await submitBusinessClaim({
    businessId: "biz-campden-build",
    applicantUserId: "usr-mod",
    claimantName: "Mod",
    claimantEmail: "moderator@demo.cotswoldsconnect.local",
    role: "owner",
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
        evidenceSummary: "Should not claim an already-owned listing with enough chars.",
      }),
    "claim on owned business",
  );

  console.log("All ownership security checks passed.");
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});