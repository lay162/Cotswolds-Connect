import { readLocalStore } from "@/lib/platform/local/store";
import type { PlatformJob } from "@/lib/platform/local/types";
import { usesLocalDatabase } from "@/lib/platform/runtime";

export async function listJobs(limit?: number): Promise<PlatformJob[]> {
  if (!usesLocalDatabase()) return [];
  const rows = readLocalStore()
    .jobs.filter((j) => j.status === "approved")
    .sort((a, b) => a.closesAt.localeCompare(b.closesAt));
  return limit ? rows.slice(0, limit) : rows;
}

export async function getJobBySlug(slug: string): Promise<PlatformJob | null> {
  if (!usesLocalDatabase()) return null;
  return (
    readLocalStore().jobs.find((j) => j.slug === slug && j.status === "approved") ??
    null
  );
}