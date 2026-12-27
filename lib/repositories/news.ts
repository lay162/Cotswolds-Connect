import { readLocalStore } from "@/lib/platform/local/store";
import type { PlatformNews } from "@/lib/platform/local/types";
import { usesLocalDatabase } from "@/lib/platform/runtime";

export async function listNews(limit?: number): Promise<PlatformNews[]> {
  if (!usesLocalDatabase()) return [];
  const rows = readLocalStore()
    .news.slice()
    .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
  return limit ? rows.slice(0, limit) : rows;
}

export async function getNewsBySlug(slug: string): Promise<PlatformNews | null> {
  if (!usesLocalDatabase()) return null;
  return readLocalStore().news.find((n) => n.slug === slug) ?? null;
}