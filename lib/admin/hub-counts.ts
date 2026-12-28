import type {
  BusinessApplication,
  BusinessClaim,
  CommunityReport,
  FoundingApplication,
  PlatformCommunityPost,
  PlatformEvent,
  PlatformJob,
  PlatformNews,
  PlatformOffer,
  PlatformReview,
} from "@/lib/platform/local/types";

/** Ownership claims awaiting administrator action. */
export function claimNeedsAction(c: Pick<BusinessClaim, "status">): boolean {
  return c.status === "pending" || c.status === "info_requested";
}

/** Business applications awaiting administrator action. */
export function applicationNeedsAction(a: Pick<BusinessApplication, "status">): boolean {
  return a.status === "pending" || a.status === "info_requested";
}

/** Founding programme rows awaiting decision. */
export function foundingNeedsAction(f: Pick<FoundingApplication, "status">): boolean {
  return f.status === "pending" || f.status === "invited";
}

export type HubQueueSnapshot = {
  claims: BusinessClaim[];
  applications: BusinessApplication[];
  founding: FoundingApplication[];
  pendingNews: PlatformNews[];
  moderationReviews: PlatformReview[];
  events: PlatformEvent[];
  allOffers: PlatformOffer[];
  allJobs: PlatformJob[];
  pendingReviewResponses: PlatformReview[];
  openReports: CommunityReport[];
  pendingPosts: PlatformCommunityPost[];
};

export type AttentionCounts = {
  claims: number;
  applications: number;
  founding: number;
  pendingNews: number;
  moderationReviews: number;
  pendingEvents: number;
  pendingOffers: number;
  pendingJobs: number;
  pendingReviewResponses: number;
  openReports: number;
  pendingPosts: number;
};

export function computeAttentionCounts(data: HubQueueSnapshot): AttentionCounts {
  return {
    claims: data.claims.filter(claimNeedsAction).length,
    applications: data.applications.filter(applicationNeedsAction).length,
    founding: data.founding.filter(foundingNeedsAction).length,
    pendingNews: data.pendingNews.length,
    moderationReviews: data.moderationReviews.length,
    pendingEvents: data.events.filter((e) => e.status === "pending").length,
    pendingOffers: data.allOffers.filter((o) => o.status === "pending").length,
    pendingJobs: data.allJobs.filter((j) => j.status === "pending").length,
    pendingReviewResponses: data.pendingReviewResponses.length,
    openReports: data.openReports.length,
    pendingPosts: data.pendingPosts.length,
  };
}