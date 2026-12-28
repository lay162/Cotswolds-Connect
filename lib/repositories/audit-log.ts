import { adminRegionScope } from "@/lib/admin/regions";
import { sanitizeAuditDetail } from "@/lib/admin/audit-sanitize";
import { readLocalStore } from "@/lib/platform/local/store";
import type { AuditLogEntry, PlatformUser } from "@/lib/platform/local/types";
import { usesLocalDatabase } from "@/lib/platform/runtime";
import { isSuperAdmin } from "@/lib/platform/session";

export type AuditLogSearchParams = {
  q?: string;
  actorUserId?: string;
  entity?: string;
  entityId?: string;
  actionPrefix?: string;
  from?: string;
  to?: string;
  limit?: number;
  /** Ignored — regional scope is always derived from the signed-in administrator, never request params. */
  regionSlug?: string;
};

function sanitiseEntry(entry: AuditLogEntry): AuditLogEntry {
  return {
    ...entry,
    detail: sanitizeAuditDetail(entry.detail),
    beforeState: entry.beforeState,
    afterState: entry.afterState,
  };
}

export function actorCanViewAuditEntry(
  user: Pick<PlatformUser, "role" | "adminRegionSlugs">,
  entry: AuditLogEntry,
): boolean {
  if (isSuperAdmin(user.role) || user.role === "moderator") return true;
  if (user.role !== "regional_admin") return false;
  const scope = adminRegionScope(user);
  if (!scope || scope.size === 0) return false;
  if (!entry.regionSlug) return false;
  return scope.has(entry.regionSlug);
}

export async function searchAuditLog(
  user: Pick<PlatformUser, "role" | "adminRegionSlugs">,
  params: AuditLogSearchParams,
): Promise<AuditLogEntry[]> {
  if (!usesLocalDatabase()) return [];
  const limit = Math.min(params.limit ?? 100, 500);
  const q = params.q?.trim().toLowerCase();
  const rows = readLocalStore().auditLog.filter((entry) => {
    if (!actorCanViewAuditEntry(user, entry)) return false;
    if (params.actorUserId && entry.actorUserId !== params.actorUserId) return false;
    if (params.entity && entry.entity !== params.entity) return false;
    if (params.entityId && entry.entityId !== params.entityId) return false;
    if (params.actionPrefix && !entry.action.startsWith(params.actionPrefix)) return false;
    if (params.from && entry.at < params.from) return false;
    if (params.to && entry.at > params.to) return false;
    if (q) {
      const hay = `${entry.action} ${entry.entity} ${entry.entityId} ${entry.detail ?? ""} ${entry.actorUserId ?? ""}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
  return rows.slice(0, limit).map(sanitiseEntry);
}

/** Recent entries for dashboards — same filter rules as search. */
export async function tailAuditLog(
  user: Pick<PlatformUser, "role" | "adminRegionSlugs">,
  limit = 20,
): Promise<AuditLogEntry[]> {
  return searchAuditLog(user, { limit });
}