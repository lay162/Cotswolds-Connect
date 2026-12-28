import { createInitialLocalStore } from "@/lib/platform/local/seed";
import type { PlatformStore } from "@/lib/platform/local/types";

let cached: PlatformStore | null = null;

/**
 * Immutable seed snapshot for browse-only hosting (no Supabase, no writable JSON).
 * All rows are marked `isSample` in seed data where applicable.
 */
export function getBundledReadOnlyStore(): PlatformStore {
  if (!cached) {
    cached = createInitialLocalStore();
  }
  return cached;
}