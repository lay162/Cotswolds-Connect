import { readPublicCatalog } from "@/lib/platform/data-access/public-read";
import { logAudit, readLocalStore, updateLocalStore } from "@/lib/platform/local/store";
import type { PlatformOffer } from "@/lib/platform/local/types";
import { usesLocalDatabase } from "@/lib/platform/runtime";
import { assertUserCanEditBusiness } from "@/lib/repositories/ownership";
import type { PlatformUser } from "@/lib/platform/local/types";

function isExpired(offer: PlatformOffer): boolean {
  return new Date(offer.expiresAt).getTime() < Date.now();
}

function withExpiryStatus(offer: PlatformOffer): PlatformOffer {
  if (offer.status === "approved" && isExpired(offer)) {
    return { ...offer, status: "expired" };
  }
  return offer;
}

export async function listOffers(limit?: number): Promise<PlatformOffer[]> {
  const catalog = readPublicCatalog();
  if (!catalog) return [];
  const rows = catalog.offers
    .filter((o) => o.status === "approved" && (usesLocalDatabase() ? !isExpired(o) : true))
    .sort((a, b) => a.expiresAt.localeCompare(b.expiresAt));
  return limit ? rows.slice(0, limit) : rows;
}

export async function getOfferBySlug(slug: string): Promise<PlatformOffer | null> {
  const catalog = readPublicCatalog();
  if (!catalog) return null;
  const offer = catalog.offers.find((o) => o.slug === slug);
  if (!offer) return null;
  if (offer.status !== "approved") return null;
  if (usesLocalDatabase() && isExpired(offer)) return null;
  return withExpiryStatus(offer);
}

export async function listAllOffers(): Promise<PlatformOffer[]> {
  if (!usesLocalDatabase()) return listOffers();
  return readLocalStore()
    .offers.map(withExpiryStatus)
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
}

export async function listOffersForBusiness(businessId: string): Promise<PlatformOffer[]> {
  return (await listAllOffers()).filter((o) => o.businessId === businessId);
}

export async function createOffer(
  input: {
    businessId: string;
    title: string;
    description: string;
    townSlug: string;
    expiresAt: string;
    redemptionHint: string;
  },
  actor: Pick<PlatformUser, "id" | "businessId" | "role">,
): Promise<PlatformOffer> {
  if (!usesLocalDatabase()) throw new Error("Supabase not implemented");
  const business = readLocalStore().businesses.find((b) => b.id === input.businessId);
  if (!business) throw new Error("Business not found");
  assertUserCanEditBusiness(actor, business);

  const slugBase = input.title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 48);
  const now = new Date().toISOString();
  const offer: PlatformOffer = {
    id: `off-${Date.now()}`,
    slug: `${slugBase}-${Date.now().toString(36).slice(-4)}`,
    title: input.title,
    description: input.description,
    businessId: input.businessId,
    townSlug: input.townSlug,
    expiresAt: input.expiresAt,
    redemptionHint: input.redemptionHint,
    featured: false,
    sponsored: false,
    status: "pending",
    createdAt: now,
    updatedAt: now,
  };
  await updateLocalStore((s) => {
    s.offers.unshift(offer);
  });
  await logAudit({
    actorUserId: actor.id,
    action: "offer_created",
    entity: "offer",
    entityId: offer.id,
  });
  return offer;
}

export async function updateOffer(
  offerId: string,
  patch: Partial<
    Pick<PlatformOffer, "title" | "description" | "expiresAt" | "redemptionHint" | "townSlug">
  >,
  actor: Pick<PlatformUser, "id" | "businessId" | "role">,
): Promise<void> {
  if (!usesLocalDatabase()) return;
  const store = readLocalStore();
  const offer = store.offers.find((o) => o.id === offerId);
  if (!offer) throw new Error("Offer not found");
  const business = store.businesses.find((b) => b.id === offer.businessId);
  if (!business) throw new Error("Business not found");
  assertUserCanEditBusiness(actor, business);
  if (offer.status === "approved") {
    throw new Error("Approved offers cannot be edited — submit a new offer");
  }

  await updateLocalStore((s) => {
    const o = s.offers.find((x) => x.id === offerId);
    if (!o) return;
    Object.assign(o, patch, { updatedAt: new Date().toISOString(), status: "pending" });
  });
  await logAudit({
    actorUserId: actor.id,
    action: "offer_updated",
    entity: "offer",
    entityId: offerId,
  });
}

export async function setOfferStatus(
  offerId: string,
  status: PlatformOffer["status"],
  actorUserId?: string,
  rejectedReason?: string,
): Promise<void> {
  if (!usesLocalDatabase()) return;
  await updateLocalStore((s) => {
    const o = s.offers.find((x) => x.id === offerId);
    if (!o) return;
    o.status = status;
    o.updatedAt = new Date().toISOString();
    if (status === "rejected") o.rejectedReason = rejectedReason;
  });
  await logAudit({
    actorUserId,
    action: `offer_${status}`,
    entity: "offer",
    entityId: offerId,
    detail: rejectedReason,
  });
}