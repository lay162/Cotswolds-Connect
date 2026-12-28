import type { PlatformBusiness, PlatformLead, PlatformUser } from "@/lib/platform/local/types";
import {
  adminCountyScope,
  countyInAdminScope,
  countySlugForTown,
  townInAdminScope,
} from "@/lib/admin/regions";
import { isSuperAdmin } from "@/lib/platform/session";
import type { UserRole } from "@/lib/platform/local/types";
import { canAccessAdmin } from "@/lib/platform/session";

export class AdminAccessError extends Error {
  constructor(message = "Forbidden") {
    super(message);
    this.name = "AdminAccessError";
  }
}

export function assertSuperAdmin(user: Pick<PlatformUser, "role">): void {
  if (!isSuperAdmin(user.role)) throw new AdminAccessError();
}

export function assertAdminRole(role: UserRole): void {
  if (!canAccessAdmin(role)) throw new AdminAccessError();
}

export function assertCountyInScope(
  user: Pick<PlatformUser, "role" | "adminRegionSlugs">,
  countySlug: string | undefined,
): void {
  if (!countyInAdminScope(user, countySlug)) throw new AdminAccessError();
}

export function assertTownInScope(
  user: Pick<PlatformUser, "role" | "adminRegionSlugs">,
  townSlug: string | undefined,
): void {
  if (!townInAdminScope(user, townSlug)) throw new AdminAccessError();
}

export function businessCounty(business: PlatformBusiness): string | undefined {
  return business.countySlug || countySlugForTown(business.primaryTownSlug);
}

export function assertBusinessInAdminScope(
  user: Pick<PlatformUser, "role" | "adminRegionSlugs">,
  business: PlatformBusiness | undefined,
): void {
  if (!business) throw new AdminAccessError("Not found");
  assertCountyInScope(user, businessCounty(business));
}

export function assertLeadInAdminScope(
  user: Pick<PlatformUser, "role" | "adminRegionSlugs">,
  lead: PlatformLead | undefined,
): void {
  if (!lead) throw new AdminAccessError("Not found");
  assertTownInScope(user, lead.townSlug);
}

export function filterByCountyScope<T>(
  user: Pick<PlatformUser, "role" | "adminRegionSlugs">,
  items: T[],
  countyOf: (item: T) => string | undefined,
): T[] {
  const scope = adminCountyScope(user);
  if (scope === null) return items;
  return items.filter((item) => {
    const county = countyOf(item);
    return county ? scope.has(county) : false;
  });
}

export function filterByTownScope<T>(
  user: Pick<PlatformUser, "role" | "adminRegionSlugs">,
  items: T[],
  townOf: (item: T) => string | undefined,
): T[] {
  const scope = adminCountyScope(user);
  if (scope === null) return items;
  return items.filter((item) => {
    const county = countySlugForTown(townOf(item));
    return county ? scope.has(county) : false;
  });
}