import { getBundledReadOnlyStore } from "@/lib/platform/bundled-catalog";
import { readLocalStore } from "@/lib/platform/local/store";
import type { PlatformStore } from "@/lib/platform/local/types";
import { usesLocalDatabase } from "@/lib/platform/runtime";
import { isSupabaseConfigured } from "@/lib/supabase/env";

/**
 * Public catalog reads (businesses, events, news, etc.).
 * - Local dev: writable JSON store.
 * - Supabase configured: callers should query remote adapters (return null here).
 * - Hosted browse-only: bundled seed snapshot.
 */
export function readPublicCatalog(): PlatformStore | null {
  if (usesLocalDatabase()) return readLocalStore();
  if (isSupabaseConfigured()) return null;
  return getBundledReadOnlyStore();
}