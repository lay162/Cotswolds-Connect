import type { PlatformBusiness, PlatformStore } from "@/lib/platform/local/types";
import { applyBadgesToBusiness, computePublicBadges } from "./badges";
import { refreshExpiredInsurance } from "./engine";

/** Recompute public badges from verification cases — sole source of truth */
export function syncAllBusinessBadgesFromVerificationCases(store: PlatformStore): void {
  const caseByBusiness = new Map<string, (typeof store.verificationCases)[0]>();
  const sorted = [...store.verificationCases].sort((a, b) =>
    b.updatedAt.localeCompare(a.updatedAt),
  );
  for (const c of sorted) {
    if (!caseByBusiness.has(c.businessId)) {
      refreshExpiredInsurance(c);
      caseByBusiness.set(c.businessId, c);
    }
  }

  for (const business of store.businesses) {
    const verificationCase = caseByBusiness.get(business.id) ?? null;
    const badges = computePublicBadges(verificationCase);
    applyBadgesToBusiness(business, badges);
    if (verificationCase) {
      business.verificationCheckedAt = verificationCase.updatedAt;
    }
  }
}

export function assertNoDuplicateVerificationCases(store: PlatformStore): void {
  const seen = new Set<string>();
  for (const c of store.verificationCases) {
    if (seen.has(c.businessId)) {
      throw new Error(`Duplicate verification case for business ${c.businessId}`);
    }
    seen.add(c.businessId);
  }
}

export function clearBadgesWithoutVerificationCase(store: PlatformStore): void {
  const withCase = new Set(store.verificationCases.map((c) => c.businessId));
  for (const b of store.businesses) {
    if (!withCase.has(b.id)) {
      applyBadgesToBusiness(b, {
        verifiedBusiness: false,
        verifiedOwner: false,
        insuranceVerified: false,
      });
    }
  }
}