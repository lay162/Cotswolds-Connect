import type { PlatformBusiness, PlatformUser } from "@/lib/platform/local/types";

/** Public “Verified member” badge — all checks must be complete */
export function isPubliclyVerified(business: PlatformBusiness): boolean {
  return (
    business.verified === true &&
    business.verificationStatus === "verified" &&
    Boolean(business.ownerUserId)
  );
}

export function userOwnsBusiness(
  user: Pick<PlatformUser, "id" | "businessId">,
  business: PlatformBusiness,
): boolean {
  return (
    user.businessId === business.id &&
    business.ownerUserId === user.id
  );
}

export function normalizeBusinessName(name: string): string {
  return name.toLowerCase().replace(/[^a-z0-9]+/g, "");
}