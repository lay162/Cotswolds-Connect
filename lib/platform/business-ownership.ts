import type { PlatformBusiness, PlatformUser } from "@/lib/platform/local/types";

export type VerificationBadgeKey = "business" | "owner" | "insurance";

/** @deprecated Use per-badge flags — retained for gradual UI migration */
export function isPubliclyVerified(business: PlatformBusiness): boolean {
  return (
    business.badgeVerifiedBusiness === true &&
    business.badgeVerifiedOwner === true &&
    Boolean(business.ownerUserId)
  );
}

export function businessHasBadge(
  business: PlatformBusiness,
  badge: VerificationBadgeKey,
): boolean {
  switch (badge) {
    case "business":
      return business.badgeVerifiedBusiness === true;
    case "owner":
      return business.badgeVerifiedOwner === true;
    case "insurance":
      return business.badgeInsuranceVerified === true;
    default:
      return false;
  }
}

export function userOwnsBusiness(
  user: Pick<PlatformUser, "id" | "businessId">,
  business: PlatformBusiness,
): boolean {
  return user.businessId === business.id && business.ownerUserId === user.id;
}

export function normalizeBusinessName(name: string): string {
  return name.toLowerCase().replace(/[^a-z0-9]+/g, "");
}