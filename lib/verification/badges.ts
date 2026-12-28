import type { PlatformBusiness } from "@/lib/platform/local/types";
import type { BusinessVerificationCase, VerificationCheckOutcome, VerificationCheckRecord } from "./types";
import { STRUCTURE_REQUIREMENTS } from "./structures";

const BADGE_ELIGIBLE: VerificationCheckOutcome[] = [
  "auto_verified",
  "document_checked_not_independent",
];

function checkPassesForBadge(
  checks: VerificationCheckRecord[],
  ids: VerificationCheckRecord["checkId"][],
  allowDocumentConfidenceMin: number,
): boolean {
  for (const id of ids) {
    const c = checks.find((x) => x.checkId === id);
    if (!c) return false;
    if (c.outcome === "auto_verified") continue;
    if (
      c.outcome === "document_checked_not_independent" &&
      c.confidence >= allowDocumentConfidenceMin
    ) {
      continue;
    }
    return false;
  }
  return true;
}

export type PublicVerificationBadges = {
  verifiedBusiness: boolean;
  verifiedOwner: boolean;
  insuranceVerified: boolean;
};

export function computePublicBadges(
  verificationCase: BusinessVerificationCase | null,
): PublicVerificationBadges {
  if (!verificationCase) {
    return { verifiedBusiness: false, verifiedOwner: false, insuranceVerified: false };
  }
  const req = STRUCTURE_REQUIREMENTS[verificationCase.structure];
  const checks = verificationCase.checks;

  const verifiedBusiness = checkPassesForBadge(
    checks,
    req.checksRequiredForBusinessBadge,
    0.85,
  );

  const verifiedOwner = checkPassesForBadge(
    checks,
    req.checksRequiredForOwnerBadge,
    0.85,
  );

  const insuranceCheck = checks.find((c) => c.checkId === "insurance");
  const insuranceVerified =
    insuranceCheck?.outcome === "auto_verified" ||
    (insuranceCheck?.outcome === "document_checked_not_independent" &&
      insuranceCheck.confidence >= 0.88 &&
      !insuranceCheck.reason?.includes("uncertain"));

  return { verifiedBusiness, verifiedOwner, insuranceVerified };
}

export function applyBadgesToBusiness(
  business: PlatformBusiness,
  badges: PublicVerificationBadges,
): void {
  business.badgeVerifiedBusiness = badges.verifiedBusiness;
  business.badgeVerifiedOwner = badges.verifiedOwner;
  business.badgeInsuranceVerified = badges.insuranceVerified;
  business.verified = badges.verifiedBusiness && badges.verifiedOwner;
  if (business.verified) {
    business.verificationStatus = "verified";
  } else if (badges.verifiedBusiness || badges.verifiedOwner) {
    business.verificationStatus = "pending";
  } else {
    business.verificationStatus = "unverified";
  }
}