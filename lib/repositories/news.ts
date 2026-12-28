import { readPublicCatalog } from "@/lib/platform/data-access/public-read";
import type { PlatformNews } from "@/lib/platform/local/types";

export async function listNews(limit?: number): Promise<PlatformNews[]> {
  const catalog = readPublicCatalog();
  if (!catalog) return [];
  const rows = catalog.news
    .slice()
    .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
  return limit ? rows.slice(0, limit) : rows;
}

export async function getNewsBySlug(slug: string): Promise<PlatformNews | null> {
  const catalog = readPublicCatalog();
  if (!catalog) return null;
  return catalog.news.find((n) => n.slug === slug) ?? null;
}