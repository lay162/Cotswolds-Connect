"use server";

import { revalidatePath } from "next/cache";
import {
  acceptFoundingApplication,
  approveBusinessApplication,
  rejectBusinessApplication,
  rejectFoundingApplication,
  setBusinessApplicationStatus,
} from "@/lib/repositories/admin";
import { setEventStatus } from "@/lib/repositories/events";
import { setOfferStatus } from "@/lib/repositories/offers";
import { setNewsStatus } from "@/lib/repositories/news";
import { reassignLead } from "@/lib/repositories/leads";
import { setReviewStatus } from "@/lib/repositories/reviews";
import { updateMembershipPlanPrice } from "@/lib/repositories/membership";
import {
  approveBusinessClaim,
  rejectBusinessClaim,
  requestBusinessClaimInfo,
  setBusinessApplicationInfoRequested,
  markBusinessVerificationPending,
} from "@/lib/repositories/ownership";
import {
  adminGrantVerificationThroughScheme,
  adminRevokeVerificationThroughScheme,
} from "@/lib/repositories/verification";
import { canAccessAdmin, canModerate, getCurrentUser } from "@/lib/platform/session";
import { localDevAuthEnabled } from "@/lib/platform/runtime";
import type { MembershipCode } from "@/lib/platform/local/types";

async function assertAdmin() {
  if (!localDevAuthEnabled()) throw new Error("Forbidden");
  const user = await getCurrentUser();
  if (!user || !canAccessAdmin(user.role)) throw new Error("Forbidden");
  return user;
}

async function assertModerator() {
  if (!localDevAuthEnabled()) throw new Error("Forbidden");
  const user = await getCurrentUser();
  if (!user || !canModerate(user.role)) throw new Error("Forbidden");
  return user;
}

export async function approveBusinessAppAction(applicationId: string) {
  const user = await assertAdmin();
  await approveBusinessApplication(applicationId, user.id);
  revalidatePath("/admin");
}

export async function rejectBusinessAppAction(applicationId: string) {
  const user = await assertAdmin();
  await rejectBusinessApplication(applicationId, user.id);
  revalidatePath("/admin");
}

export async function approveEventAction(eventId: string) {
  const user = await assertModerator();
  await setEventStatus(eventId, "approved", user.id);
  revalidatePath("/admin");
  revalidatePath("/whats-on");
}

export async function rejectEventAction(eventId: string) {
  const user = await assertModerator();
  await setEventStatus(eventId, "rejected", user.id, "Does not meet moderation guidelines");
  revalidatePath("/admin");
  revalidatePath("/whats-on");
}

export async function approveOfferAction(offerId: string) {
  const user = await assertModerator();
  await setOfferStatus(offerId, "approved", user.id);
  revalidatePath("/admin");
  revalidatePath("/offers");
}

export async function rejectOfferAction(offerId: string) {
  const user = await assertModerator();
  await setOfferStatus(offerId, "rejected", user.id, "Offer not approved");
  revalidatePath("/admin");
}

export async function approveBusinessClaimAction(claimId: string) {
  const user = await assertAdmin();
  await approveBusinessClaim(claimId, user.id);
  revalidatePath("/admin");
  revalidatePath("/dashboard");
}

export async function rejectBusinessClaimAction(claimId: string) {
  const user = await assertAdmin();
  await rejectBusinessClaim(claimId, user.id, "Claim not substantiated");
  revalidatePath("/admin");
}

export async function requestBusinessClaimInfoAction(claimId: string, formData: FormData) {
  const user = await assertAdmin();
  const message = String(formData.get("message") ?? "").trim();
  if (message.length < 5) return;
  await requestBusinessClaimInfo(claimId, user.id, message);
  revalidatePath("/admin");
}

export async function requestBusinessAppInfoAction(applicationId: string, formData: FormData) {
  const user = await assertAdmin();
  const message = String(formData.get("message") ?? "").trim();
  if (message.length < 5) return;
  await setBusinessApplicationInfoRequested(applicationId, user.id, message);
  revalidatePath("/admin");
}

export async function verifyBusinessAction(businessId: string, formData: FormData) {
  const user = await assertAdmin();
  const reason = String(formData.get("reason") ?? "").trim();
  if (reason.length < 10) return;
  await adminGrantVerificationThroughScheme({
    businessId,
    actorUserId: user.id,
    reason,
  });
  revalidatePath("/admin");
  revalidatePath("/admin/verification");
  revalidatePath("/business");
}

export async function revokeBusinessVerificationAction(
  businessId: string,
  formData: FormData,
) {
  const user = await assertAdmin();
  const reason = String(formData.get("reason") ?? "").trim();
  if (reason.length < 10) return;
  await adminRevokeVerificationThroughScheme({
    businessId,
    actorUserId: user.id,
    reason,
  });
  revalidatePath("/admin");
  revalidatePath("/admin/verification");
  revalidatePath("/business");
}

export async function markBusinessVerificationPendingAction(businessId: string) {
  const user = await assertAdmin();
  await markBusinessVerificationPending(businessId, user.id);
  revalidatePath("/admin");
}

export async function publishNewsAction(newsId: string) {
  const user = await assertModerator();
  await setNewsStatus(newsId, "published", user.id);
  revalidatePath("/admin");
  revalidatePath("/news");
}

export async function rejectNewsAction(newsId: string) {
  const user = await assertModerator();
  await setNewsStatus(newsId, "rejected", user.id, {
    rejectedReason: "Did not meet editorial guidelines",
  });
  revalidatePath("/admin");
}

export async function approveReviewAction(reviewId: string) {
  const user = await assertModerator();
  await setReviewStatus(reviewId, "published", user.id);
  revalidatePath("/admin");
}

export async function rejectReviewAction(reviewId: string) {
  const user = await assertModerator();
  await setReviewStatus(reviewId, "rejected", user.id, "Review not approved");
  revalidatePath("/admin");
}

export async function reassignLeadAction(leadId: string, formData: FormData) {
  const user = await assertAdmin();
  const raw = String(formData.get("businessIds") ?? "");
  const businessIds = raw
    .split(/[,\s]+/)
    .map((s) => s.trim())
    .filter(Boolean);
  if (!businessIds.length) return;
  await reassignLead(leadId, businessIds, user.id);
  revalidatePath("/admin");
  revalidatePath("/dashboard/leads");
}

export async function updatePlanPriceAction(code: string, formData: FormData) {
  const user = await assertAdmin();
  const pence = Number(formData.get("pence"));
  if (!Number.isFinite(pence) || pence < 0) return;
  await updateMembershipPlanPrice(code as MembershipCode, pence, user.id);
  revalidatePath("/admin");
}

export async function acceptFoundingApplicationAction(applicationId: string) {
  const user = await assertAdmin();
  await acceptFoundingApplication(applicationId, user.id);
  revalidatePath("/admin");
  revalidatePath("/for-businesses/recruit");
}

export async function rejectFoundingApplicationAction(
  applicationId: string,
  formData: FormData,
) {
  const user = await assertAdmin();
  const reason = String(formData.get("reason") ?? "").trim();
  await rejectFoundingApplication(applicationId, user.id, reason || undefined);
  revalidatePath("/admin");
}