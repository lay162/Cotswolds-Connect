import type { PlatformBusiness } from "@/lib/platform/local/types";
import type {
  BusinessStructure,
  BusinessVerificationCase,
  VerificationCheckOutcome,
  VerificationCheckRecord,
} from "./types";
import { STRUCTURE_REQUIREMENTS } from "./structures";

const BADGE_ELIGIBLE: VerificationCheckOutcome[] = [
  "auto_verified",
  "document_checked_not_independent",
];

const REGISTER_CHECK_IDS = new Set<VerificationCheckRecord["checkId"]>([
  "business_existence",
  "legal_registration",
]);

function checkPassesForBadge(
  checks: VerificationCheckRecord[],
  ids: VerificationCheckRecord["checkId"][],
  structure: BusinessStructure,
  allowDocumentConfidenceMin: number,
): boolean {
  for (const id of ids) {
    const c = checks.find((x) => x.checkId === id);
    if (!c) return false;
    if (["expired", "suspended_revoked", "rejected"].includes(c.outcome)) return false;

    if (c.decidedByUserId && BADGE_ELIGIBLE.includes(c.outcome)) {
      continue;
    }

    if (
      structure === "limited_company" &&
      REGISTER_CHECK_IDS.has(id)
    ) {
      if (c.outcome !== "auto_verified") return false;
      if (c.externalLookup?.dataSource !== "companies_house_api") return false;
      continue;
    }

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
    verificationCase.structure,
    0.85,
  );

  const verifiedOwner = checkPassesForBadge(
    checks,
    req.checksRequiredForOwnerBadge,
    verificationCase.structure,
    0.85,
  );

  const insuranceCheck = checks.find((c) => c.checkId === "insurance");
  const insuranceVerified = insuranceCheck?.outcome === "auto_verified";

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
  } else if (badges.verifiedBusiness || badges.verifiedOwner || badges.insuranceVerified) {
    business.verificationStatus = "pending";
  } else {
    business.verificationStatus = "unverified";
  }
}

/** Plain-language summary for public trust page (no government endorsement) */
export function badgeExplanationForCase(
  verificationCase: BusinessVerificationCase | null,
): { business: string; owner: string; insurance: string } {
  if (!verificationCase) {
    return {
      business: "Checks not completed on this listing.",
      owner: "Owner authority not yet confirmed.",
      insurance: "Insurance not verified.",
    };
  }
  const ex = (id: VerificationCheckRecord["checkId"]) =>
    verificationCase.checks.find((c) => c.checkId === id);
  const fmt = (c?: VerificationCheckRecord) =>
    c ? `${c.outcome.replace(/_/g, " ")}${c.reason ? ` — ${c.reason}` : ""}` : "not run";

  return {
    business: `Existence: ${fmt(ex("business_existence"))}; Registration: ${fmt(ex("legal_registration"))}`,
    owner: `Identity: ${fmt(ex("applicant_identity"))}; Authority: ${fmt(ex("representative_authority"))}`,
    insurance: fmt(ex("insurance")),
  };
}