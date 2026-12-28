import { readPublicCatalog } from "@/lib/platform/data-access/public-read";
import type { PlatformJob } from "@/lib/platform/local/types";

export async function listJobs(limit?: number): Promise<PlatformJob[]> {
  const catalog = readPublicCatalog();
  if (!catalog) return [];
  const rows = catalog.jobs
    .filter((j) => j.status === "approved")
    .sort((a, b) => a.closesAt.localeCompare(b.closesAt));
  return limit ? rows.slice(0, limit) : rows;
}

export async function getJobBySlug(slug: string): Promise<PlatformJob | null> {
  const catalog = readPublicCatalog();
  if (!catalog) return null;
  return catalog.jobs.find((j) => j.slug === slug && j.status === "approved") ?? null;
}