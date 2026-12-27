import { readLocalStore } from "@/lib/platform/local/store";
import type { PlatformProperty } from "@/lib/platform/local/types";
import { usesLocalDatabase } from "@/lib/platform/runtime";

export async function listProperties(limit?: number): Promise<PlatformProperty[]> {
  if (!usesLocalDatabase()) return [];
  const rows = readLocalStore().properties.filter((p) => p.status === "approved");
  return limit ? rows.slice(0, limit) : rows;
}

export async function getPropertyBySlug(
  slug: string,
): Promise<PlatformProperty | null> {
  if (!usesLocalDatabase()) return null;
  return (
    readLocalStore().properties.find(
      (p) => p.slug === slug && p.status === "approved",
    ) ?? null
  );
}