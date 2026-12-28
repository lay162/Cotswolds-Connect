/**
 * C2 sign-off checks — attention counts, regional isolation, moderator verification deny.
 * npm run test:c2-signoff
 */
import { AdminAccessError } from "../lib/admin/access";
import {
  applicationNeedsAction,
  computeAttentionCounts,
} from "../lib/admin/hub-counts";
import { scopeAdminHubData } from "../lib/admin/filter-workspace";
import {
  assertRegionalScopeForApplicationId,
  assertRegionalScopeForBusinessId,
} from "../lib/admin/scope-guard";
import { canAccessVerificationCase } from "../lib/verification/evidence-access";
import { resetLocalStore, readLocalStore } from "../lib/platform/local/store";
import { listBusinessApplications } from "../lib/repositories/admin";
import { listBusinessClaims } from "../lib/repositories/ownership";
import { listAllNews, listNewsByStatus } from "../lib/repositories/news";
import { listAllEvents } from "../lib/repositories/events";
import { listAllOffers } from "../lib/repositories/offers";
import { listAllJobs } from "../lib/repositories/jobs";
import {
  listReviewsForModeration,
  listReviewsWithPendingResponses,
} from "../lib/repositories/reviews";
import {
  listOpenCommunityReports,
  listPendingCommunityPosts,
} from "../lib/repositories/community";
import { listAllBusinesses } from "../lib/repositories/businesses";
import { listLeads } from "../lib/repositories/leads";
import { listFoundingApplications, approveBusinessApplication } from "../lib/repositories/admin";
import { canAccessAdmin } from "../lib/platform/session";

function user(id: string) {
  const u = readLocalStore().users.find((x) => x.id === id);
  if (!u) throw new Error(`missing user ${id}`);
  return u;
}

async function hub(actorId: string) {
  const actor = user(actorId);
  return scopeAdminHubData(actor, {
    businesses: await listAllBusinesses(),
    leads: await listLeads(),
    events: await listAllEvents(),
    allOffers: await listAllOffers(),
    allJobs: await listAllJobs(),
    news: await listAllNews(),
    pendingNews: await listNewsByStatus("pending"),
    pendingPosts: await listPendingCommunityPosts(),
    openReports: await listOpenCommunityReports(),
    applications: await listBusinessApplications(),
    founding: await listFoundingApplications(),
    moderationReviews: await listReviewsForModeration(),
    pendingReviewResponses: await listReviewsWithPendingResponses(),
    claims: await listBusinessClaims(),
  });
}

async function main() {
  resetLocalStore();
  const superUser = user("usr-admin");
  const regionalUser = user("usr-regional");
  const mod = user("usr-mod");

  const superHub = await hub("usr-admin");
  const counts = computeAttentionCounts(superHub);
  const needApps = superHub.applications.filter(applicationNeedsAction).length;
  if (counts.applications !== needApps) {
    throw new Error(
      `Attention applications ${counts.applications} !== actionable ${needApps}`,
    );
  }
  if (counts.applications !== 2) {
    throw new Error(`Expected 2 actionable applications for super admin, got ${counts.applications}`);
  }

  const regionalHub = await hub("usr-regional");
  const regionalCounts = computeAttentionCounts(regionalHub);
  if (regionalCounts.applications !== 1) {
    throw new Error(`Regional admin expected 1 actionable application, got ${regionalCounts.applications}`);
  }

  try {
    assertRegionalScopeForApplicationId(regionalUser, "bapp-seed-pending-oxon");
    throw new Error("Regional admin must not access Oxfordshire application");
  } catch (e) {
    if (!(e instanceof AdminAccessError)) throw e;
  }

  try {
    assertRegionalScopeForBusinessId(regionalUser, "biz-burford-demo");
    throw new Error("Regional admin must not access Oxfordshire business");
  } catch (e) {
    if (!(e instanceof AdminAccessError)) throw e;
  }

  assertRegionalScopeForApplicationId(superUser, "bapp-seed-pending-oxon");

  if (canAccessAdmin(mod.role)) {
    throw new Error("Moderator must not have canAccessAdmin");
  }
  const vcase = readLocalStore().verificationCases[0]!;
  if (canAccessVerificationCase(mod, vcase)) {
    throw new Error("Moderator must not access verification case evidence");
  }

  await approveBusinessApplication("bapp-seed-pending", superUser.id);
  const afterHub = await hub("usr-admin");
  const afterCounts = computeAttentionCounts(afterHub);
  if (afterCounts.applications !== 1) {
    throw new Error(`After one approval, actionable applications should be 1, got ${afterCounts.applications}`);
  }

  console.log("PASS test:c2-signoff");
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});