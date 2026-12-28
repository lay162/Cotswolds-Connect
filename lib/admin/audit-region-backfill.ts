import { businessCounty } from "@/lib/admin/access";
import { auditRegionSlugForCounty, countySlugForTown } from "@/lib/admin/regions";
import type { AuditLogEntry, PlatformStore } from "@/lib/platform/local/types";

function regionFromCounty(countySlug: string | undefined): string | undefined {
  return countySlug ? auditRegionSlugForCounty(countySlug) : undefined;
}

function regionFromTown(townSlug: string | undefined): string | undefined {
  return regionFromCounty(countySlugForTown(townSlug));
}

/**
 * Resolve admin region for an audit row only when geography is certain from store data.
 * Returns undefined when entity cannot be mapped (no guessing).
 */
export function resolveAuditEntryRegionSlug(
  entry: AuditLogEntry,
  store: PlatformStore,
): string | undefined {
  if (entry.regionSlug) return entry.regionSlug;

  const { entity, entityId } = entry;

  switch (entity) {
    case "business": {
      const biz = store.businesses.find((b) => b.id === entityId);
      return biz ? regionFromCounty(businessCounty(biz)) : undefined;
    }
    case "town":
      return getAllLocationKnown(entityId) ? regionFromTown(entityId) : undefined;
    case "job": {
      const job = store.jobs.find((j) => j.id === entityId);
      return job ? regionFromTown(job.townSlug) : undefined;
    }
    case "offer": {
      const offer = store.offers.find((o) => o.id === entityId);
      return offer ? regionFromTown(offer.townSlug) : undefined;
    }
    case "event": {
      const event = store.events.find((e) => e.id === entityId);
      return event ? regionFromTown(event.townSlug) : undefined;
    }
    case "news": {
      const article = store.news.find((n) => n.id === entityId);
      return article?.townSlug ? regionFromTown(article.townSlug) : undefined;
    }
    case "lead": {
      const lead = store.leads.find((l) => l.id === entityId);
      return lead ? regionFromTown(lead.townSlug) : undefined;
    }
    case "business_application": {
      const app = store.businessApplications.find((a) => a.id === entityId);
      return app ? regionFromTown(app.townSlug) : undefined;
    }
    case "founding_application": {
      const app = store.foundingApplications.find((a) => a.id === entityId);
      if (!app) return undefined;
      if (app.townSlug) return regionFromTown(app.townSlug);
      const linked =
        app.linkedBusinessId ??
        store.businesses.find((b) => b.foundingApplicationId === app.id)?.id;
      if (linked) {
        const biz = store.businesses.find((b) => b.id === linked);
        return biz ? regionFromCounty(businessCounty(biz)) : undefined;
      }
      return undefined;
    }
    case "business_claim": {
      const claim = store.businessClaims.find((c) => c.id === entityId);
      if (!claim) return undefined;
      const biz = store.businesses.find((b) => b.id === claim.businessId);
      return biz ? regionFromCounty(businessCounty(biz)) : undefined;
    }
    case "review": {
      const review = store.reviews.find((r) => r.id === entityId);
      if (!review) return undefined;
      const biz = store.businesses.find((b) => b.id === review.businessId);
      return biz ? regionFromCounty(businessCounty(biz)) : undefined;
    }
    case "verification_case": {
      const c = store.verificationCases.find((x) => x.id === entityId);
      if (!c) return undefined;
      const biz = store.businesses.find((b) => b.id === c.businessId);
      return biz ? regionFromCounty(businessCounty(biz)) : undefined;
    }
    case "message_thread": {
      const thread = store.messageThreads.find((t) => t.id === entityId);
      if (!thread?.businessId) return undefined;
      const biz = store.businesses.find((b) => b.id === thread.businessId);
      return biz ? regionFromCounty(businessCounty(biz)) : undefined;
    }
    case "community_post": {
      const post = store.communityPosts.find((p) => p.id === entityId);
      return post?.townSlug ? regionFromTown(post.townSlug) : undefined;
    }
    case "community_comment": {
      const comment = store.comments.find((c) => c.id === entityId);
      if (!comment) return undefined;
      const post = store.communityPosts.find((p) => p.id === comment.postId);
      return post?.townSlug ? regionFromTown(post.townSlug) : undefined;
    }
    case "community_report": {
      const report = store.communityReports.find((r) => r.id === entityId);
      if (!report) return undefined;
      const postId =
        report.targetType === "post"
          ? report.targetId
          : store.comments.find((c) => c.id === report.targetId)?.postId;
      if (!postId) return undefined;
      const post = store.communityPosts.find((p) => p.id === postId);
      return post?.townSlug ? regionFromTown(post.townSlug) : undefined;
    }
    case "user": {
      const user = store.users.find((u) => u.id === entityId);
      if (!user?.homeTownSlug) return undefined;
      return regionFromTown(user.homeTownSlug);
    }
    default:
      return undefined;
  }
}

function getAllLocationKnown(slug: string): boolean {
  return Boolean(countySlugForTown(slug));
}

/** Mutates store audit rows in place. Returns count of rows updated. */
export function backfillAuditLogRegionSlugs(store: PlatformStore): number {
  let updated = 0;
  for (const entry of store.auditLog) {
    if (entry.regionSlug) continue;
    const resolved = resolveAuditEntryRegionSlug(entry, store);
    if (resolved) {
      entry.regionSlug = resolved;
      updated += 1;
    }
  }
  return updated;
}