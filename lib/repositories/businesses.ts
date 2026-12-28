import { listCategories as listCategoriesFromCatalog } from "@/lib/data/catalog";
import { readPublicCatalog } from "@/lib/platform/data-access/public-read";
import { logAudit, readLocalStore, updateLocalStore } from "@/lib/platform/local/store";
import type { MembershipCode, PlatformBusiness, PlatformCategory } from "@/lib/platform/local/types";
import { usesLocalDatabase } from "@/lib/platform/runtime";
import { assertUserCanEditBusiness } from "@/lib/repositories/ownership";
import type { PlatformUser } from "@/lib/platform/local/types";

export async function listPublishedBusinesses(filters?: {
  q?: string;
  category?: string;
  townSlug?: string;
  featuredOnly?: boolean;
  categorySlugs?: string[];
}): Promise<PlatformBusiness[]> {
  const catalog = readPublicCatalog();
  if (!catalog) {
    // TODO: Supabase — query businesses with status approved + filters
    return [];
  }
  let rows = catalog.businesses.filter((b) => b.status === "approved");
  if (filters?.featuredOnly) rows = rows.filter((b) => b.featured);
  if (filters?.category) {
    rows = rows.filter((b) => b.categorySlugs.includes(filters.category!));
  }
  if (filters?.categorySlugs?.length) {
    const set = new Set(filters.categorySlugs);
    rows = rows.filter((b) => b.categorySlugs.some((c) => set.has(c)));
  }
  if (filters?.townSlug) {
    rows = rows.filter(
      (b) =>
        b.primaryTownSlug === filters.townSlug ||
        b.serviceTownSlugs.includes(filters.townSlug!),
    );
  }
  if (filters?.q) {
    const q = filters.q.toLowerCase();
    rows = rows.filter(
      (b) =>
        b.name.toLowerCase().includes(q) ||
        b.description.toLowerCase().includes(q) ||
        b.tagline.toLowerCase().includes(q),
    );
  }
  return rows;
}

export async function getBusinessBySlug(
  slug: string,
): Promise<PlatformBusiness | null> {
  const catalog = readPublicCatalog();
  if (!catalog) return null;
  return (
    catalog.businesses.find((b) => b.slug === slug && b.status === "approved") ??
    null
  );
}

export async function getBusinessById(id: string): Promise<PlatformBusiness | null> {
  if (!usesLocalDatabase()) return null;
  return readLocalStore().businesses.find((b) => b.id === id) ?? null;
}

export async function listAllBusinesses(): Promise<PlatformBusiness[]> {
  if (!usesLocalDatabase()) return [];
  return readLocalStore().businesses;
}

export async function updateBusinessProfile(
  businessId: string,
  patch: Partial<
    Pick<
      PlatformBusiness,
      | "tagline"
      | "description"
      | "phone"
      | "email"
      | "website"
      | "openingHours"
      | "addressLine"
      | "postcode"
      | "categorySlugs"
      | "serviceTownSlugs"
      | "primaryTownSlug"
      | "logoUrl"
      | "coverUrl"
      | "galleryUrls"
    >
  >,
  actorUserId?: string,
  actor?: Pick<PlatformUser, "id" | "businessId" | "role">,
): Promise<PlatformBusiness | null> {
  if (!usesLocalDatabase()) return null;
  let updated: PlatformBusiness | null = null;
  await updateLocalStore((s) => {
    const idx = s.businesses.findIndex((b) => b.id === businessId);
    if (idx === -1) return;
    const current = s.businesses[idx];
    if (!actor) throw new Error("Actor required");
    assertUserCanEditBusiness(actor, current);
    s.businesses[idx] = { ...current, ...patch };
    updated = s.businesses[idx];
  });
  if (updated) {
    await logAudit({
      actorUserId,
      action: "business_updated",
      entity: "business",
      entityId: businessId,
    });
  }
  return updated;
}

export async function listCategories(): Promise<PlatformCategory[]> {
  if (usesLocalDatabase()) return readLocalStore().categories;
  const rows = await listCategoriesFromCatalog();
  return rows.map((c) => ({ slug: c.slug, name: c.name }));
}

export async function setBusinessMembershipCode(
  businessId: string,
  membershipCode: MembershipCode,
  actorUserId: string,
): Promise<void> {
  if (!usesLocalDatabase()) throw new Error("Unavailable");
  const plans = readLocalStore().membershipPlans.map((p) => p.code);
  if (!plans.includes(membershipCode)) throw new Error("Invalid membership tier");

  const before = readLocalStore().businesses.find((b) => b.id === businessId);
  if (!before) throw new Error("Business not found");

  await updateLocalStore((s) => {
    const biz = s.businesses.find((b) => b.id === businessId);
    if (!biz) throw new Error("Business not found");
    biz.membershipCode = membershipCode;
    if (before.foundingMember) {
      biz.foundingMember = true;
      biz.foundingAcceptedAt = before.foundingAcceptedAt;
      biz.foundingPriceProtectedUntil = before.foundingPriceProtectedUntil;
      biz.foundingApplicationId = before.foundingApplicationId;
    }
  });
  const after = readLocalStore().businesses.find((b) => b.id === businessId);
  await logAudit({
    actorUserId,
    action: "business_membership_assigned",
    entity: "business",
    entityId: businessId,
    countySlug: before.countySlug,
    detail: before.foundingMember
      ? `${membershipCode};founding_price_protection_retained`
      : membershipCode,
    before: {
      id: before.id,
      membershipCode: before.membershipCode,
      foundingMember: before.foundingMember,
      foundingPriceProtectedUntil: before.foundingPriceProtectedUntil,
    },
    after: after
      ? {
          id: after.id,
          membershipCode: after.membershipCode,
          foundingMember: after.foundingMember,
          foundingPriceProtectedUntil: after.foundingPriceProtectedUntil,
        }
      : undefined,
  });
}