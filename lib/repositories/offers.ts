import { readPublicCatalog } from "@/lib/platform/data-access/public-read";
import type { PlatformOffer } from "@/lib/platform/local/types";

export async function listOffers(limit?: number): Promise<PlatformOffer[]> {
  const catalog = readPublicCatalog();
  if (!catalog) return [];
  const rows = catalog.offers
    .slice()
    .sort((a, b) => a.expiresAt.localeCompare(b.expiresAt));
  return limit ? rows.slice(0, limit) : rows;
}

export async function getOfferBySlug(slug: string): Promise<PlatformOffer | null> {
  const catalog = readPublicCatalog();
  if (!catalog) return null;
  return catalog.offers.find((o) => o.slug === slug) ?? null;
}