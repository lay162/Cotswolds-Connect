/**
 * Admin / regional / moderator operational smoke (local JSON store).
 * Run: npx tsx scripts/test-admin-hub.ts
 */
import { resetLocalStore, readLocalStore } from "../lib/platform/local/store";
import { scopeAdminHubData } from "../lib/admin/filter-workspace";
import { listBusinessApplications, listFoundingApplications } from "../lib/repositories/admin";
import { listAllBusinesses } from "../lib/repositories/businesses";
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
import {
  listCasesByQueue,
  listVerificationCasesForAdmin,
} from "../lib/repositories/verification";
import { approveBusinessClaim } from "../lib/repositories/ownership";
import { approveBusinessApplication } from "../lib/repositories/admin";
import { setNewsStatus } from "../lib/repositories/news";
import { setEventStatus } from "../lib/repositories/events";
import { setOfferStatus } from "../lib/repositories/offers";
import { setJobStatus } from "../lib/repositories/jobs";
import { setReviewStatus, setReviewResponseStatus } from "../lib/repositories/reviews";
import { setCommunityPostStatus, resolveCommunityReport } from "../lib/repositories/community";
import { acceptFoundingApplication } from "../lib/repositories/admin";
import { canAccessAdmin, canModerate } from "../lib/platform/session";
import type { PlatformUser } from "../lib/platform/local/types";
import { listLeads } from "../lib/repositories/leads";
import { businessCounty } from "../lib/admin/access";

function user(id: string): PlatformUser {
  const u = readLocalStore().users.find((x) => x.id === id);
  if (!u) throw new Error(`missing ${id}`);
  return u;
}

async function hubFor(actorId: string) {
  const actor = user(actorId);
  const claimsRaw = await listBusinessClaims();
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
    claims: claimsRaw,
  });
}

async function main() {
  resetLocalStore();
  const seed = readLocalStore();

  const pendingNews = seed.news.filter((n) => n.status === "pending").length;
  const pendingOffers = seed.offers.filter((o) => o.status === "pending").length;
  const pendingJobs = seed.jobs.filter((j) => j.status === "pending").length;
  const pendingReviews = seed.reviews.filter((r) => r.status === "pending").length;
  if (
    !seed.businessClaims.some((c) => c.status === "pending") ||
    !seed.foundingApplications.some((f) => f.status === "pending") ||
    pendingNews < 1 ||
    seed.events.some((e) => e.status === "pending") === false ||
    pendingOffers < 1 ||
    pendingJobs < 1 ||
    pendingReviews < 1 ||
    seed.communityPosts.some((p) => p.status === "pending") === false ||
    seed.communityReports.some((r) => r.status === "open") === false
  ) {
    throw new Error("Seed missing expected demo moderation / admin queues");
  }

  const humanAssist = listCasesByQueue(
    await listVerificationCasesForAdmin(),
    "human_assist",
  );
  if (!humanAssist.some((c) => c.id === "vcase-seed-larks-review")) {
    throw new Error("Expected human_assist verification demo case");
  }

  const mod = user("usr-mod");
  if (canAccessAdmin(mod.role) || !canModerate(mod.role)) {
    throw new Error("Moderator role flags unexpected");
  }

  const superHub = await hubFor("usr-admin");
  if (superHub.applications.length < 2) {
    throw new Error("Super admin should see multiple pending applications");
  }
  if (superHub.claims.length < 1) {
    throw new Error("Super admin should see pending claim");
  }

  const regional = user("usr-regional");
  const regionalHub = await hubFor("usr-regional");
  if (regionalHub.applications.length !== 1) {
    throw new Error(
      `Regional admin should see 1 scoped application, got ${regionalHub.applications.length}`,
    );
  }
  if (regionalHub.claims.length !== 0) {
    throw new Error("Regional Gloucestershire admin should not see Oxfordshire claim");
  }
  const regionalCounties = new Set(
    regionalHub.businesses.map((b) => businessCounty(b)).filter(Boolean),
  );
  if (regionalCounties.size > 1 || (regionalCounties.size === 1 && !regionalCounties.has("gloucestershire"))) {
    throw new Error(`Regional business list out of scope: ${[...regionalCounties].join(", ")}`);
  }

  await approveBusinessClaim("claim-pending-burford", "usr-admin");
  await approveBusinessApplication("bapp-seed-pending", "usr-admin");
  await setNewsStatus("news-pending", "published", "usr-mod");
  await setEventStatus("evt-pending", "approved", "usr-mod");
  await setOfferStatus("off-pending", "approved", "usr-mod");
  await setJobStatus("job-pending", "approved", "usr-mod");
  await setReviewStatus("rev-pending", "published", "usr-mod");
  await setReviewResponseStatus("rev-response-pending", "published", "usr-mod");
  await setCommunityPostStatus("post-pending", "approved", "usr-mod");
  await resolveCommunityReport("crep-open", "no_action", "usr-mod");
  const foundingBefore = (await listFoundingApplications()).find((f) => f.id === "found-pending");
  if (foundingBefore?.status !== "pending") throw new Error("Founding seed missing");
  await acceptFoundingApplication("found-pending", "usr-admin");

  const auditTail = readLocalStore().auditLog.slice(-8);
  if (auditTail.length < 3) {
    throw new Error("Expected audit entries after admin actions");
  }

  console.log("PASS test:admin-hub");
  console.log(
    `  Regional scope: ${regional.adminRegionSlugs?.join(", ")} · apps visible ${regionalHub.applications.length}/2`,
  );
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});