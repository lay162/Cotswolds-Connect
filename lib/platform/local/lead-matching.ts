import type {
  MembershipPlan,
  PlatformBusiness,
  PlatformStore,
} from "./types";

/** Match approved member businesses for a service enquiry (exported for tests). */
export function matchBusinessesForLead(
  businesses: PlatformBusiness[],
  membershipPlans: MembershipPlan[],
  serviceCategorySlug: string,
  townSlug: string,
  max = 5,
): string[] {
  const eligible = new Set(
    membershipPlans.filter((p) => p.leadEligible).map((p) => p.code),
  );
  return businesses
    .filter(
      (b) =>
        b.status === "approved" &&
        eligible.has(b.membershipCode) &&
        b.categorySlugs.includes(serviceCategorySlug) &&
        (b.primaryTownSlug === townSlug ||
          b.serviceTownSlugs.includes(townSlug)),
    )
    .map((b) => b.id)
    .slice(0, max);
}

export function matchBusinessesForLeadFromStore(
  store: PlatformStore,
  serviceCategorySlug: string,
  townSlug: string,
  max = 5,
): string[] {
  return matchBusinessesForLead(
    store.businesses,
    store.membershipPlans,
    serviceCategorySlug,
    townSlug,
    max,
  );
}