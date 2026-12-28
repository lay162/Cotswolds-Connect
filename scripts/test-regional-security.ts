/**
 * Regional admin bypass attempts (forged query params) — npm run test:regional-security
 */
import { AdminAccessError } from "../lib/admin/access";
import { computePlatformAnalytics } from "../lib/admin/analytics";
import {
  backfillAuditLogRegionSlugs,
  resolveAuditEntryRegionSlug,
} from "../lib/admin/audit-region-backfill";
import { assertRegionalScopeForBusinessId } from "../lib/admin/scope-guard";
import { readLocalStore, resetLocalStore, updateLocalStore, logAudit } from "../lib/platform/local/store";
import { searchAuditLog } from "../lib/repositories/audit-log";
import { canModerate } from "../lib/platform/session";

function assert(cond: boolean, msg: string) {
  if (!cond) throw new Error(msg);
}

async function main() {
  resetLocalStore();

  const regionalGlos = {
    id: "usr-regional",
    role: "regional_admin" as const,
    adminRegionSlugs: ["cotswolds-gloucestershire"],
  };
  const nationalMod = {
    id: "usr-mod",
    role: "moderator" as const,
    adminRegionSlugs: undefined,
  };

  assert(canModerate(nationalMod.role), "Moderators remain nationally scoped for moderation role");

  await updateLocalStore((s) => {
    s.auditLog.push({
      id: "aud-hist-biz",
      at: new Date().toISOString(),
      action: "business_updated",
      entity: "business",
      entityId: "biz-cotswold-plumbing",
    });
    s.auditLog.push({
      id: "aud-hist-unknown",
      at: new Date().toISOString(),
      action: "seed_loaded",
      entity: "store",
      entityId: "demo",
    });
  });

  const hist = readLocalStore().auditLog.find((e) => e.id === "aud-hist-biz")!;
  assert(hist.regionSlug === "cotswolds-gloucestershire", "Backfill after store mutation for business entity");
  const unknown = readLocalStore().auditLog.find((e) => e.id === "aud-hist-unknown")!;
  assert(!unknown.regionSlug, "No region for non-geographic entity");
  const store = readLocalStore();

  assert(
    resolveAuditEntryRegionSlug(
      {
        id: "x",
        at: "",
        entity: "town",
        entityId: "stow-on-the-wold",
        action: "town_override_updated",
      },
      store,
    ) === "cotswolds-gloucestershire",
    "Town entity backfill",
  );

  const glos = readLocalStore().businesses.find((b) => b.id === "biz-cotswold-plumbing")!;
  await updateLocalStore((s) => {
    if (!s.businesses.some((b) => b.id === "biz-test-oxfordshire")) {
      s.businesses.push({
        ...glos,
        id: "biz-test-oxfordshire",
        slug: "test-oxfordshire",
        name: "Oxfordshire Test",
        countySlug: "oxfordshire",
        primaryTownSlug: "chipping-norton",
        serviceTownSlugs: ["chipping-norton"],
      });
    }
  });
  await logAudit({
    actorUserId: "usr-admin",
    action: "test_oxford_biz",
    entity: "business",
    entityId: "biz-test-oxfordshire",
    countySlug: "oxfordshire",
  });

  const forgedAuditSearch = await searchAuditLog(regionalGlos, {
    regionSlug: "cotswolds-oxfordshire",
    actionPrefix: "test_oxford",
    limit: 50,
  });
  assert(forgedAuditSearch.length === 0, "Forged regionSlug query must not widen audit results");

  const legit = await searchAuditLog(regionalGlos, {
    actionPrefix: "business_updated",
    entityId: "biz-cotswold-plumbing",
  });
  assert(legit.length >= 1, "Regional admin sees in-scope backfilled row");

  const analyticsForged = await computePlatformAnalytics(regionalGlos, {
    from: undefined,
    to: undefined,
    ...( { regionSlug: "cotswolds-oxfordshire", countySlug: "oxfordshire" } as Record<string, string> ),
  });
  const analyticsScoped = await computePlatformAnalytics(regionalGlos, {});
  assert(
    analyticsForged.businesses === analyticsScoped.businesses,
    "Forged region keys must not change analytics scope",
  );

  try {
    assertRegionalScopeForBusinessId(regionalGlos, "biz-test-oxfordshire");
    throw new Error("Expected cross-region business guard");
  } catch (e) {
    assert(
      e instanceof AdminAccessError || (e instanceof Error && e.message === "Forbidden"),
      "Cross-region business id blocked",
    );
  }

  const directBackfill = backfillAuditLogRegionSlugs(readLocalStore());
  assert(directBackfill === 0, "Idempotent backfill");

  console.log("All regional security checks passed.");
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});