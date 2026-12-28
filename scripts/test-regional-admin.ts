/**
 * Regional admin RBAC, audit log, and analytics (npm run test:regional-admin)
 */
import { AdminAccessError } from "../lib/admin/access";
import { computePlatformAnalytics } from "../lib/admin/analytics";
import {
  assertRegionalScopeForBusinessId,
  assertRegionalScopeForJobId,
} from "../lib/admin/scope-guard";
import { readLocalStore, resetLocalStore, updateLocalStore } from "../lib/platform/local/store";
import { actorCanViewAuditEntry, searchAuditLog } from "../lib/repositories/audit-log";
import { assignAdminRegions } from "../lib/repositories/users";
import { listAllBusinesses } from "../lib/repositories/businesses";
import { filterByCountyScope, businessCounty } from "../lib/admin/access";
import { logAudit } from "../lib/platform/local/store";
import { sanitizeForAudit } from "../lib/admin/audit-sanitize";

function assert(cond: boolean, msg: string) {
  if (!cond) throw new Error(msg);
}

async function expectForbidden(fn: () => void | Promise<void>, label: string) {
  try {
    await Promise.resolve(fn());
    throw new Error(`Expected forbidden: ${label}`);
  } catch (e) {
    if (e instanceof AdminAccessError) return;
    if (e instanceof Error && e.message.startsWith("Expected forbidden")) throw e;
    if (e instanceof Error && (e.message === "Forbidden" || e.message === "Not found")) return;
    throw e;
  }
}

async function main() {
  resetLocalStore();

  const superUser = { id: "usr-admin", role: "super_admin" as const, adminRegionSlugs: undefined };
  const regionalGlos = {
    id: "usr-regional",
    role: "regional_admin" as const,
    adminRegionSlugs: ["cotswolds-gloucestershire"],
  };
  const regionalOx = {
    id: "usr-regional-ox",
    role: "regional_admin" as const,
    adminRegionSlugs: ["cotswolds-oxfordshire"],
  };

  const allBiz = await listAllBusinesses();
  const glosBiz = allBiz.find((b) => b.countySlug === "gloucestershire");
  if (!glosBiz) throw new Error("Seed needs a Gloucestershire business");

  let nonGlos = allBiz.find((b) => b.countySlug && b.countySlug !== "gloucestershire");
  if (!nonGlos) {
    await updateLocalStore((s) => {
      s.businesses.push({
        ...glosBiz,
        id: "biz-test-oxfordshire",
        slug: "test-oxfordshire-biz",
        name: "Test Oxfordshire Biz",
        countySlug: "oxfordshire",
        primaryTownSlug: "chipping-norton",
        serviceTownSlugs: ["chipping-norton"],
      });
    });
    nonGlos = readLocalStore().businesses.find((b) => b.id === "biz-test-oxfordshire")!;
  }

  assertRegionalScopeForBusinessId(regionalGlos, glosBiz.id);
  await expectForbidden(
    () => assertRegionalScopeForBusinessId(regionalGlos, nonGlos.id),
    "cross-county business",
  );

  const jobInGlos = readLocalStore().jobs.find(
    (j) => j.townSlug && readLocalStore().businesses.some((b) => b.countySlug === "gloucestershire"),
  );
  if (!jobInGlos) {
    await updateLocalStore((s) => {
      s.jobs.push({
        id: "job-test-glos",
        slug: "job-test-glos",
        title: "Glos test job",
        employer: "Test",
        businessId: glosBiz.id,
        townSlug: glosBiz.primaryTownSlug,
        employmentType: "Full-time",
        description: "Regional scope test job in Gloucestershire.",
        closesAt: new Date(Date.now() + 86400000 * 30).toISOString(),
        status: "approved",
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      });
    });
  }
  const jobOutTown = "chipping-norton";
  await updateLocalStore((s) => {
    if (!s.jobs.some((j) => j.townSlug === jobOutTown)) {
      s.jobs.push({
        id: "job-test-ox",
        slug: "job-test-ox",
        title: "Oxfordshire test job",
        employer: "Test",
        businessId: nonGlos.id,
        townSlug: jobOutTown,
        employmentType: "Full-time",
        description: "Regional scope test job outside Gloucestershire.",
        closesAt: new Date(Date.now() + 86400000 * 30).toISOString(),
        status: "approved",
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      });
    }
  });
  const glosJob = readLocalStore().jobs.find((j) => j.id === "job-test-glos" || j.businessId === glosBiz.id)!;
  const oxJob = readLocalStore().jobs.find((j) => j.townSlug === jobOutTown)!;
  assertRegionalScopeForJobId(regionalGlos, glosJob.id);
  await expectForbidden(() => assertRegionalScopeForJobId(regionalGlos, oxJob.id), "cross-region job");

  await expectForbidden(
    async () => assignAdminRegions(regionalGlos, "usr-regional", ["cotswolds-oxfordshire"]),
    "regional cannot assign regions",
  );

  await expectForbidden(
    async () => assignAdminRegions(superUser, superUser.id, ["cotswolds-gloucestershire"]),
    "super cannot assign own regions when not regional_admin",
  );

  await assignAdminRegions(superUser, "usr-regional", [
    "cotswolds-gloucestershire",
    "cotswolds-wiltshire",
  ]);

  const scoped = filterByCountyScope(regionalGlos, allBiz, businessCounty);
  assert(scoped.every((b) => businessCounty(b) === "gloucestershire"), "Glos filter");

  await logAudit({
    actorUserId: superUser.id,
    action: "test_action_glos",
    entity: "business",
    entityId: glosBiz.id,
    countySlug: "gloucestershire",
    before: { membershipCode: "free", passwordHash: "secret" },
    after: { membershipCode: "local" },
  });
  await logAudit({
    actorUserId: superUser.id,
    action: "test_action_ox",
    entity: "business",
    entityId: nonGlos.id,
    countySlug: nonGlos.countySlug,
  });

  const regionalRows = await searchAuditLog(regionalGlos, { actionPrefix: "test_action" });
  assert(regionalRows.length === 1 && regionalRows[0]!.action === "test_action_glos", "Audit scope");
  const superRows = await searchAuditLog(superUser, { actionPrefix: "test_action" });
  assert(superRows.length >= 2, "Super sees all test actions");

  const row = regionalRows[0]!;
  assert(!JSON.stringify(row).includes("secret"), "No password in audit UI");
  assert(JSON.stringify(sanitizeForAudit({ passwordHash: "x" })).includes("redacted"), "Sanitizer");

  assert(actorCanViewAuditEntry(regionalOx, row) === false, "Oxford admin blocked on Glos entry");

  const analyticsSuper = await computePlatformAnalytics(superUser, {});
  const analyticsRegional = await computePlatformAnalytics(regionalGlos, {});
  assert(analyticsSuper.businesses >= analyticsRegional.businesses, "Analytics scoped");

  console.log("All regional admin checks passed.");
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});