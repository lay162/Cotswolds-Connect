import { getBundledReadOnlyStore } from "@/lib/platform/bundled-catalog";
import { readLocalStore } from "@/lib/platform/local/store";
import type { PlatformStore } from "@/lib/platform/local/types";
import { usesLocalDatabase } from "@/lib/platform/runtime";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { toSessionUser } from "@/lib/security/public-user";

/** Strip sensitive verification / claim evidence from catalog views */
export function sanitizeForPublicCatalog(store: PlatformStore): PlatformStore {
  return {
    ...store,
    verificationCases: [],
    auditLog: [],
    businessClaims: store.businessClaims.map((c) => ({
      ...c,
      evidenceSummary: "[redacted]",
      evidenceUrls: [],
    })),
    businessApplications: store.businessApplications.map((a) => ({
      ...a,
      evidenceSummary: a.evidenceSummary ? "[redacted]" : undefined,
      evidenceUrls: [],
    })),
    users: store.users.map((u) => toSessionUser(u)),
    foundingApplications: [],
  };
}

/**
 * Public catalog reads (businesses, events, news, etc.).
 * Sensitive verification cases and claim evidence are never exposed here.
 */
export function readPublicCatalog(): PlatformStore | null {
  let raw: PlatformStore | null = null;
  if (usesLocalDatabase()) raw = readLocalStore();
  else if (!isSupabaseConfigured()) raw = getBundledReadOnlyStore();
  if (!raw) return null;
  return sanitizeForPublicCatalog(raw);
}