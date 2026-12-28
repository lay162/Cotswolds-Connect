import { readLocalStore } from "@/lib/platform/local/store";
import type { PlatformUser } from "@/lib/platform/local/types";
import {
  assertBusinessInAdminScope,
  assertCountyInScope,
  assertLeadInAdminScope,
  assertTownInScope,
  businessCounty,
} from "@/lib/admin/access";
import { countySlugForTown } from "@/lib/admin/regions";

type Actor = Pick<PlatformUser, "id" | "role" | "adminRegionSlugs">;

function skipScope(actor: Actor): boolean {
  return actor.role === "super_admin" || actor.role === "moderator";
}

export function assertRegionalScopeForBusinessId(actor: Actor, businessId: string): void {
  if (skipScope(actor)) return;
  const business = readLocalStore().businesses.find((b) => b.id === businessId);
  assertBusinessInAdminScope(actor, business);
}

export function assertRegionalScopeForTown(actor: Actor, townSlug: string | undefined): void {
  if (skipScope(actor)) return;
  assertTownInScope(actor, townSlug);
}

export function assertRegionalScopeForLeadId(actor: Actor, leadId: string): void {
  if (skipScope(actor)) return;
  const lead = readLocalStore().leads.find((l) => l.id === leadId);
  assertLeadInAdminScope(actor, lead);
}

export function assertRegionalScopeForJobId(actor: Actor, jobId: string): void {
  if (skipScope(actor)) return;
  const job = readLocalStore().jobs.find((j) => j.id === jobId);
  assertTownInScope(actor, job?.townSlug);
}

export function assertRegionalScopeForOfferId(actor: Actor, offerId: string): void {
  if (skipScope(actor)) return;
  const offer = readLocalStore().offers.find((o) => o.id === offerId);
  assertTownInScope(actor, offer?.townSlug);
}

export function assertRegionalScopeForEventId(actor: Actor, eventId: string): void {
  if (skipScope(actor)) return;
  const event = readLocalStore().events.find((e) => e.id === eventId);
  assertTownInScope(actor, event?.townSlug);
}

export function assertRegionalScopeForNewsId(actor: Actor, newsId: string): void {
  if (skipScope(actor)) return;
  const article = readLocalStore().news.find((n) => n.id === newsId);
  assertTownInScope(actor, article?.townSlug);
}

export function assertRegionalScopeForCommunityPostId(actor: Actor, postId: string): void {
  if (skipScope(actor)) return;
  const post = readLocalStore().communityPosts.find((p) => p.id === postId);
  assertTownInScope(actor, post?.townSlug);
}

export function assertRegionalScopeForReviewId(actor: Actor, reviewId: string): void {
  if (skipScope(actor)) return;
  const review = readLocalStore().reviews.find((r) => r.id === reviewId);
  if (!review) throw new Error("Not found");
  assertRegionalScopeForBusinessId(actor, review.businessId);
}

export function assertRegionalScopeForClaimId(actor: Actor, claimId: string): void {
  if (skipScope(actor)) return;
  const claim = readLocalStore().businessClaims.find((c) => c.id === claimId);
  if (!claim) throw new Error("Not found");
  assertRegionalScopeForBusinessId(actor, claim.businessId);
}

export function assertRegionalScopeForApplicationId(actor: Actor, applicationId: string): void {
  if (skipScope(actor)) return;
  const app = readLocalStore().businessApplications.find((a) => a.id === applicationId);
  assertTownInScope(actor, app?.townSlug);
}

export function assertRegionalScopeForFoundingAppId(actor: Actor, applicationId: string): void {
  if (skipScope(actor)) return;
  const app = readLocalStore().foundingApplications.find((a) => a.id === applicationId);
  if (!app) throw new Error("Not found");
  const store = readLocalStore();
  const linked =
    app.linkedBusinessId ??
    store.businesses.find((b) => b.foundingApplicationId === applicationId)?.id;
  if (linked) {
    assertRegionalScopeForBusinessId(actor, linked);
    return;
  }
  assertTownInScope(actor, app.townSlug);
}

export function assertRegionalScopeForReportId(actor: Actor, reportId: string): void {
  if (skipScope(actor)) return;
  const store = readLocalStore();
  const report = store.communityReports.find((r) => r.id === reportId);
  if (!report) throw new Error("Not found");
  const postId =
    report.targetType === "post"
      ? report.targetId
      : store.comments.find((c) => c.id === report.targetId)?.postId;
  if (!postId) throw new Error("Not found");
  assertRegionalScopeForCommunityPostId(actor, postId);
}

export function assertRegionalScopeForTownOverride(actor: Actor, townSlug: string): void {
  if (skipScope(actor)) return;
  assertCountyInScope(actor, countySlugForTown(townSlug));
}

export function countyForBusinessId(businessId: string): string | undefined {
  const business = readLocalStore().businesses.find((b) => b.id === businessId);
  return business ? businessCounty(business) : undefined;
}