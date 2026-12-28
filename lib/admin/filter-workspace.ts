import type { CommunityReport, PlatformBusiness, PlatformUser } from "@/lib/platform/local/types";
import { businessCounty, filterByCountyScope, filterByTownScope } from "@/lib/admin/access";

/** Apply regional administrator visibility to admin hub lists (super/moderator unchanged). */
export function scopeAdminHubData<
  T extends {
    businesses: PlatformBusiness[];
    leads: { townSlug: string }[];
    events: { townSlug?: string }[];
    allOffers: { townSlug?: string }[];
    allJobs: { townSlug?: string }[];
    news: { townSlug?: string }[];
    pendingNews: { townSlug?: string }[];
    pendingPosts: { townSlug?: string }[];
    openReports: CommunityReport[];
    applications: { townSlug: string }[];
    founding: { townSlug?: string }[];
    moderationReviews: { businessId: string }[];
    pendingReviewResponses: { businessId: string }[];
    claims: { businessId: string }[];
  },
>(user: Pick<PlatformUser, "role" | "adminRegionSlugs">, data: T) {
  const businesses = filterByCountyScope(user, data.businesses, businessCounty);
  const businessIds = new Set(businesses.map((b) => b.id));

  return {
    ...data,
    businesses,
    leads: filterByTownScope(user, data.leads, (l) => l.townSlug),
    events: filterByTownScope(user, data.events, (e) => e.townSlug),
    allOffers: filterByTownScope(user, data.allOffers, (o) => o.townSlug),
    allJobs: filterByTownScope(user, data.allJobs, (j) => j.townSlug),
    news: filterByTownScope(user, data.news, (n) => n.townSlug),
    pendingNews: filterByTownScope(user, data.pendingNews, (n) => n.townSlug),
    pendingPosts: filterByTownScope(user, data.pendingPosts, (p) => p.townSlug),
    applications: filterByTownScope(user, data.applications, (a) => a.townSlug),
    founding: filterByTownScope(user, data.founding, (f) => f.townSlug),
    openReports: data.openReports,
    moderationReviews: data.moderationReviews.filter((r) => businessIds.has(r.businessId)),
    pendingReviewResponses: data.pendingReviewResponses.filter((r) =>
      businessIds.has(r.businessId),
    ),
    claims: data.claims.filter((c) => businessIds.has(c.businessId)),
  };
}