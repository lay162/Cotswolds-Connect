import { readPublicCatalog } from "@/lib/platform/data-access/public-read";
import { logAudit, readLocalStore, updateLocalStore } from "@/lib/platform/local/store";
import type { PlatformReview } from "@/lib/platform/local/types";
import { usesLocalDatabase } from "@/lib/platform/runtime";
import { userOwnsBusiness } from "@/lib/platform/business-ownership";
import { createNotification } from "@/lib/repositories/notifications";

export async function listPublishedReviewsForBusiness(
  businessId: string,
): Promise<PlatformReview[]> {
  const catalog = readPublicCatalog();
  if (!catalog) return [];
  return catalog.reviews
    .filter((r) => r.businessId === businessId && r.status === "published")
    .map((r) => ({
      ...r,
      businessResponse:
        r.businessResponseStatus === "pending" || r.businessResponseStatus === "rejected"
          ? undefined
          : r.businessResponse,
    }))
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function listReviewsForModeration(): Promise<PlatformReview[]> {
  if (!usesLocalDatabase()) return [];
  return readLocalStore()
    .reviews.filter((r) => r.status === "pending" || r.status === "reported")
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function submitReview(input: {
  businessId: string;
  authorUserId: string;
  rating: 1 | 2 | 3 | 4 | 5;
  body: string;
}): Promise<PlatformReview> {
  if (!usesLocalDatabase()) throw new Error("Supabase not implemented");
  const store = readLocalStore();
  if (store.businesses.find((b) => b.id === input.businessId)?.ownerUserId === input.authorUserId) {
    throw new Error("Business owners cannot review their own listing");
  }
  const dup = store.reviews.some(
    (r) => r.businessId === input.businessId && r.authorUserId === input.authorUserId,
  );
  if (dup) throw new Error("You have already submitted a review for this business");

  const now = new Date().toISOString();
  const review: PlatformReview = {
    id: `rev-${Date.now()}`,
    businessId: input.businessId,
    authorUserId: input.authorUserId,
    rating: input.rating,
    body: input.body.trim(),
    status: "pending",
    createdAt: now,
    updatedAt: now,
  };
  await updateLocalStore((s) => {
    s.reviews.unshift(review);
  });
  await logAudit({
    actorUserId: input.authorUserId,
    action: "review_submitted",
    entity: "review",
    entityId: review.id,
  });
  return review;
}

export async function setReviewStatus(
  reviewId: string,
  status: PlatformReview["status"],
  actorUserId?: string,
  rejectedReason?: string,
): Promise<void> {
  if (!usesLocalDatabase()) return;
  await updateLocalStore((s) => {
    const r = s.reviews.find((x) => x.id === reviewId);
    if (!r) return;
    r.status = status;
    r.updatedAt = new Date().toISOString();
    if (rejectedReason) r.rejectedReason = rejectedReason;
  });
  await logAudit({
    actorUserId,
    action: `review_${status}`,
    entity: "review",
    entityId: reviewId,
  });
}

export async function respondToReview(
  reviewId: string,
  actor: { id: string; businessId?: string; role: string },
  response: string,
): Promise<void> {
  if (!usesLocalDatabase()) return;
  const store = readLocalStore();
  const review = store.reviews.find((r) => r.id === reviewId);
  if (!review || review.status !== "published") throw new Error("Review not found");
  const business = store.businesses.find((b) => b.id === review.businessId);
  if (!business || !userOwnsBusiness(actor, business)) throw new Error("Forbidden");
  const now = new Date().toISOString();
  await updateLocalStore((s) => {
    const r = s.reviews.find((x) => x.id === reviewId);
    if (!r) return;
    r.businessResponse = response.trim();
    r.businessResponseAt = now;
    r.businessResponseByUserId = actor.id;
    r.businessResponseStatus = "pending";
    r.updatedAt = now;
  });
  await logAudit({
    actorUserId: actor.id,
    action: "review_response_submitted",
    entity: "review",
    entityId: reviewId,
  });
}

export async function listPublishedReviewsForBusinessOwner(
  businessId: string,
): Promise<PlatformReview[]> {
  if (!usesLocalDatabase()) return [];
  return readLocalStore()
    .reviews.filter((r) => r.businessId === businessId && r.status === "published")
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function listReviewsWithPendingResponses(): Promise<PlatformReview[]> {
  if (!usesLocalDatabase()) return [];
  return readLocalStore().reviews.filter(
    (r) => r.businessResponseStatus === "pending" && r.businessResponse,
  );
}

export async function setReviewResponseStatus(
  reviewId: string,
  status: "published" | "rejected",
  actorUserId?: string,
): Promise<void> {
  if (!usesLocalDatabase()) return;
  await updateLocalStore((s) => {
    const r = s.reviews.find((x) => x.id === reviewId);
    if (!r) return;
    r.businessResponseStatus = status;
    r.updatedAt = new Date().toISOString();
    if (status === "rejected") {
      r.businessResponse = undefined;
      r.businessResponseAt = undefined;
      r.businessResponseByUserId = undefined;
    }
  });
  await logAudit({
    actorUserId,
    action: `review_response_${status}`,
    entity: "review",
    entityId: reviewId,
  });
  const review = readLocalStore().reviews.find((r) => r.id === reviewId);
  const recipient = review?.businessResponseByUserId;
  if (recipient) {
    await createNotification({
      userId: recipient,
      title: status === "published" ? "Review response published" : "Review response declined",
      body:
        status === "published"
          ? "Your reply is now visible on your business profile."
          : "Your reply was not published. You may submit a revised response.",
      href: "/dashboard/reviews",
      category: "moderation",
      preferenceKey: "review_moderation",
    });
  }
}