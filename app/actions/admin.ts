"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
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
import { setBusinessMembershipCode } from "@/lib/repositories/businesses";
import { setJobStatus } from "@/lib/repositories/jobs";
import {
  listReviewsWithPendingResponses,
  setReviewResponseStatus,
} from "@/lib/repositories/reviews";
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
import { assertSuperAdmin } from "@/lib/admin/access";
import {
  assertRegionalScopeForApplicationId,
  assertRegionalScopeForBusinessId,
  assertRegionalScopeForClaimId,
  assertRegionalScopeForCommunityPostId,
  assertRegionalScopeForEventId,
  assertRegionalScopeForFoundingAppId,
  assertRegionalScopeForJobId,
  assertRegionalScopeForLeadId,
  assertRegionalScopeForNewsId,
  assertRegionalScopeForOfferId,
  assertRegionalScopeForReportId,
  assertRegionalScopeForReviewId,
} from "@/lib/admin/scope-guard";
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
  assertRegionalScopeForApplicationId(user, applicationId);
  await approveBusinessApplication(applicationId, user.id);
  revalidatePath("/admin");
}

export async function rejectBusinessAppAction(applicationId: string) {
  const user = await assertAdmin();
  assertRegionalScopeForApplicationId(user, applicationId);
  await rejectBusinessApplication(applicationId, user.id);
  revalidatePath("/admin");
}

export async function approveEventAction(eventId: string) {
  const user = await assertModerator();
  assertRegionalScopeForEventId(user, eventId);
  await setEventStatus(eventId, "approved", user.id);
  revalidatePath("/admin");
  revalidatePath("/whats-on");
}

export async function rejectEventAction(eventId: string) {
  const user = await assertModerator();
  assertRegionalScopeForEventId(user, eventId);
  await setEventStatus(eventId, "rejected", user.id, "Does not meet moderation guidelines");
  revalidatePath("/admin");
  revalidatePath("/whats-on");
}

export async function approveOfferAction(offerId: string) {
  const user = await assertModerator();
  assertRegionalScopeForOfferId(user, offerId);
  await setOfferStatus(offerId, "approved", user.id);
  revalidatePath("/admin");
  revalidatePath("/offers");
}

export async function rejectOfferAction(offerId: string) {
  const user = await assertModerator();
  assertRegionalScopeForOfferId(user, offerId);
  await setOfferStatus(offerId, "rejected", user.id, "Offer not approved");
  revalidatePath("/admin");
}

export async function approveBusinessClaimAction(claimId: string) {
  const user = await assertAdmin();
  assertRegionalScopeForClaimId(user, claimId);
  await approveBusinessClaim(claimId, user.id);
  revalidatePath("/admin");
  revalidatePath("/dashboard");
}

export async function rejectBusinessClaimAction(claimId: string) {
  const user = await assertAdmin();
  assertRegionalScopeForClaimId(user, claimId);
  await rejectBusinessClaim(claimId, user.id, "Claim not substantiated");
  revalidatePath("/admin");
}

export async function requestBusinessClaimInfoAction(claimId: string, formData: FormData) {
  const user = await assertAdmin();
  assertRegionalScopeForClaimId(user, claimId);
  const message = String(formData.get("message") ?? "").trim();
  if (message.length < 5) return;
  await requestBusinessClaimInfo(claimId, user.id, message);
  revalidatePath("/admin");
}

export async function requestBusinessAppInfoAction(applicationId: string, formData: FormData) {
  const user = await assertAdmin();
  assertRegionalScopeForApplicationId(user, applicationId);
  const message = String(formData.get("message") ?? "").trim();
  if (message.length < 5) return;
  await setBusinessApplicationInfoRequested(applicationId, user.id, message);
  revalidatePath("/admin");
}

export async function verifyBusinessAction(businessId: string, formData: FormData) {
  const user = await assertAdmin();
  assertRegionalScopeForBusinessId(user, businessId);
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
  assertRegionalScopeForBusinessId(user, businessId);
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
  assertRegionalScopeForBusinessId(user, businessId);
  await markBusinessVerificationPending(businessId, user.id);
  revalidatePath("/admin");
}

export async function publishNewsAction(newsId: string) {
  const user = await assertModerator();
  assertRegionalScopeForNewsId(user, newsId);
  await setNewsStatus(newsId, "published", user.id);
  revalidatePath("/admin");
  revalidatePath("/news");
}

export async function rejectNewsAction(newsId: string) {
  const user = await assertModerator();
  assertRegionalScopeForNewsId(user, newsId);
  await setNewsStatus(newsId, "rejected", user.id, {
    rejectedReason: "Did not meet editorial guidelines",
  });
  revalidatePath("/admin");
}

export async function approveReviewAction(reviewId: string) {
  const user = await assertModerator();
  assertRegionalScopeForReviewId(user, reviewId);
  await setReviewStatus(reviewId, "published", user.id);
  revalidatePath("/admin");
}

export async function rejectReviewAction(reviewId: string) {
  const user = await assertModerator();
  assertRegionalScopeForReviewId(user, reviewId);
  await setReviewStatus(reviewId, "rejected", user.id, "Review not approved");
  revalidatePath("/admin");
}

export async function reassignLeadAction(leadId: string, formData: FormData) {
  const user = await assertAdmin();
  assertRegionalScopeForLeadId(user, leadId);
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
  assertSuperAdmin(user);
  const raw = formData.get("pence");
  const pence = Number(raw);
  if (raw === "" || !Number.isFinite(pence) || pence < 0) {
    redirect(`/admin?planPriceError=invalid&plan=${encodeURIComponent(code)}`);
  }
  await updateMembershipPlanPrice(code as MembershipCode, pence, user.id);
  revalidatePath("/admin");
  redirect(`/admin?planPriceSaved=1&plan=${encodeURIComponent(code)}`);
}

export async function acceptFoundingApplicationAction(applicationId: string) {
  const user = await assertAdmin();
  assertRegionalScopeForFoundingAppId(user, applicationId);
  await acceptFoundingApplication(applicationId, user.id);
  revalidatePath("/admin");
  revalidatePath("/for-businesses/recruit");
}

export async function approveJobAction(jobId: string) {
  const user = await assertModerator();
  assertRegionalScopeForJobId(user, jobId);
  await setJobStatus(jobId, "approved", user.id);
  revalidatePath("/admin");
  revalidatePath("/jobs");
}

export async function rejectJobAction(jobId: string, formData: FormData) {
  const user = await assertModerator();
  assertRegionalScopeForJobId(user, jobId);
  const reason = String(formData.get("reason") ?? "").trim() || "Not approved";
  await setJobStatus(jobId, "rejected", user.id, reason);
  revalidatePath("/admin");
  revalidatePath("/jobs");
}

export async function removeJobAdminAction(jobId: string) {
  const user = await assertModerator();
  assertRegionalScopeForJobId(user, jobId);
  await setJobStatus(jobId, "rejected", user.id, "Removed by administrator");
  revalidatePath("/admin");
  revalidatePath("/jobs");
}

export async function publishReviewResponseAction(reviewId: string) {
  const user = await assertModerator();
  assertRegionalScopeForReviewId(user, reviewId);
  await setReviewResponseStatus(reviewId, "published", user.id);
  revalidatePath("/admin");
  revalidatePath("/business");
}

export async function rejectReviewResponseAction(reviewId: string) {
  const user = await assertModerator();
  assertRegionalScopeForReviewId(user, reviewId);
  await setReviewResponseStatus(reviewId, "rejected", user.id);
  revalidatePath("/admin");
}

export async function assignBusinessMembershipAction(businessId: string, formData: FormData) {
  const user = await assertAdmin();
  assertRegionalScopeForBusinessId(user, businessId);
  const code = String(formData.get("membershipCode") ?? "").trim();
  if (!code) return;
  await setBusinessMembershipCode(businessId, code as MembershipCode, user.id);
  revalidatePath("/admin");
}

export async function rejectFoundingApplicationAction(
  applicationId: string,
  formData: FormData,
) {
  const user = await assertAdmin();
  assertRegionalScopeForFoundingAppId(user, applicationId);
  const reason = String(formData.get("reason") ?? "").trim();
  await rejectFoundingApplication(applicationId, user.id, reason || undefined);
  revalidatePath("/admin");
}