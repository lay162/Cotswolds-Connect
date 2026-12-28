import { readPublicCatalog } from "@/lib/platform/data-access/public-read";
import type { PlatformProperty } from "@/lib/platform/local/types";

export async function listProperties(limit?: number): Promise<PlatformProperty[]> {
  const catalog = readPublicCatalog();
  if (!catalog) return [];
  const rows = catalog.properties.filter((p) => p.status === "approved");
  return limit ? rows.slice(0, limit) : rows;
}

export async function getPropertyBySlug(
  slug: string,
): Promise<PlatformProperty | null> {
  const catalog = readPublicCatalog();
  if (!catalog) return null;
  return (
    catalog.properties.find((p) => p.slug === slug && p.status === "approved") ??
    null
  );
}