import { COTSWOLDS_COUNTIES } from "@/lib/data/cotswolds-locations";
import { COTSWOLDS_LOCATIONS } from "@/lib/data/cotswolds-locations";
import type { PlatformUser } from "@/lib/platform/local/types";
import { isSuperAdmin } from "@/lib/platform/session";

/** Admin regions for RBAC — counties within the Cotswolds launch area; add UK regions without schema changes. */
export type AdminRegion = {
  slug: string;
  name: string;
  /** Platform marketing area (e.g. cotswolds) for future multi-area expansion */
  platformAreaSlug: string;
  countySlugs: readonly string[];
};

export const ADMIN_REGIONS: AdminRegion[] = COTSWOLDS_COUNTIES.map((c) => ({
  slug: `cotswolds-${c.slug}`,
  name: `${c.name} (Cotswolds)`,
  platformAreaSlug: "cotswolds",
  countySlugs: [c.slug],
}));

export const COTSWOLDS_PLATFORM_AREA = {
  slug: "cotswolds",
  name: "Cotswolds",
  countySlugs: COTSWOLDS_COUNTIES.map((c) => c.slug),
} as const;

export function getAdminRegion(slug: string): AdminRegion | undefined {
  return ADMIN_REGIONS.find((r) => r.slug === slug);
}

export function listAdminRegions(): AdminRegion[] {
  return ADMIN_REGIONS.slice();
}

export function countySlugForTown(townSlug: string | undefined): string | undefined {
  if (!townSlug) return undefined;
  return COTSWOLDS_LOCATIONS.find((t) => t.slug === townSlug)?.countySlug;
}

export function primaryAdminRegionSlugForCounty(countySlug: string | undefined): string | undefined {
  if (!countySlug) return undefined;
  return ADMIN_REGIONS.find((r) => r.countySlugs.includes(countySlug))?.slug;
}

/** `null` = unrestricted (super admin or national moderator). Empty set = no counties. */
export function adminCountyScope(
  user: Pick<PlatformUser, "role" | "adminRegionSlugs">,
): Set<string> | null {
  if (user.role === "super_admin" || user.role === "moderator") return null;
  if (user.role !== "regional_admin") return new Set();
  const assigned = user.adminRegionSlugs ?? [];
  const counties = new Set<string>();
  for (const slug of assigned) {
    const region = getAdminRegion(slug);
    if (region) region.countySlugs.forEach((c) => counties.add(c));
  }
  return counties;
}

export function adminRegionScope(
  user: Pick<PlatformUser, "role" | "adminRegionSlugs">,
): Set<string> | null {
  if (user.role === "super_admin" || user.role === "moderator") return null;
  if (user.role !== "regional_admin") return new Set();
  return new Set(user.adminRegionSlugs ?? []);
}

export function countyInAdminScope(
  user: Pick<PlatformUser, "role" | "adminRegionSlugs">,
  countySlug: string | undefined,
): boolean {
  if (!countySlug) return false;
  const scope = adminCountyScope(user);
  if (scope === null) return true;
  return scope.has(countySlug);
}

export function townInAdminScope(
  user: Pick<PlatformUser, "role" | "adminRegionSlugs">,
  townSlug: string | undefined,
): boolean {
  return countyInAdminScope(user, countySlugForTown(townSlug));
}

export function auditRegionSlugForCounty(countySlug: string | undefined): string | undefined {
  return primaryAdminRegionSlugForCounty(countySlug);
}