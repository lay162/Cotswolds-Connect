import { readLocalStore } from "@/lib/platform/local/store";
import type { PlatformOffer } from "@/lib/platform/local/types";
import { usesLocalDatabase } from "@/lib/platform/runtime";

export async function listOffers(limit?: number): Promise<PlatformOffer[]> {
  if (!usesLocalDatabase()) return [];
  const rows = readLocalStore()
    .offers.slice()
    .sort((a, b) => a.expiresAt.localeCompare(b.expiresAt));
  return limit ? rows.slice(0, limit) : rows;
}

export async function getOfferBySlug(slug: string): Promise<PlatformOffer | null> {
  if (!usesLocalDatabase()) return null;
  return readLocalStore().offers.find((o) => o.slug === slug) ?? null;
}