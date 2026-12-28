import { normalizeBusinessName, userOwnsBusiness } from "@/lib/platform/business-ownership";
import { logAudit, readLocalStore, updateLocalStore } from "@/lib/platform/local/store";
import type {
  BusinessApplication,
  BusinessClaim,
  BusinessClaimRole,
  PlatformBusiness,
  PlatformUser,
} from "@/lib/platform/local/types";
import { assertBusinessInAdminScope, businessCounty } from "@/lib/admin/access";
import { usesLocalDatabase } from "@/lib/platform/runtime";

function linkUserToBusinessInStore(
  s: { users: PlatformUser[]; businesses: PlatformBusiness[] },
  userId: string,
  businessId: string,
) {
  const business = s.businesses.find((b) => b.id === businessId);
  if (!business) throw new Error("Business not found");
  if (business.ownerUserId && business.ownerUserId !== userId) {
    throw new Error("Business already has an approved owner");
  }
  for (const u of s.users) {
    if (u.businessId === businessId && u.id !== userId) {
      u.businessId = undefined;
    }
  }
  const user = s.users.find((u) => u.id === userId);
  if (!user) throw new Error("User not found");
  user.businessId = businessId;
  user.role = "business_owner";
  business.ownerUserId = userId;
  business.verified = false;
  business.verificationStatus = "unverified";
  business.verificationCheckedAt = undefined;
  business.verificationCheckedByUserId = undefined;
  business.badgeVerifiedBusiness = false;
  business.badgeVerifiedOwner = false;
  business.badgeInsuranceVerified = false;
}

export async function findSimilarBusinesses(
  businessName: string,
  townSlug: string,
  excludeId?: string,
): Promise<PlatformBusiness[]> {
  if (!usesLocalDatabase()) return [];
  const needle = normalizeBusinessName(businessName);
  if (needle.length < 4) return [];
  return readLocalStore().businesses.filter((b) => {
    if (excludeId && b.id === excludeId) return false;
    if (b.primaryTownSlug !== townSlug) return false;
    const norm = normalizeBusinessName(b.name);
    return norm.includes(needle.slice(0, 8)) || needle.includes(norm.slice(0, 8));
  });
}

/** Full evidence — admin moderation only (never expose via public catalog reads). */
export async function listBusinessClaimsForAdmin(): Promise<BusinessClaim[]> {
  if (!usesLocalDatabase()) return [];
  return readLocalStore()
    .businessClaims.slice()
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

/** @deprecated Use listBusinessClaimsForAdmin — kept for admin imports */
export async function listBusinessClaims(): Promise<BusinessClaim[]> {
  return listBusinessClaimsForAdmin();
}

export async function listBusinessClaimsForUser(userId: string): Promise<BusinessClaim[]> {
  if (!usesLocalDatabase()) return [];
  return readLocalStore()
    .businessClaims.filter((c) => c.applicantUserId === userId)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function listBusinessApplicationsForUser(
  userId: string,
  email: string,
): Promise<BusinessApplication[]> {
  if (!usesLocalDatabase()) return [];
  const lower = email.toLowerCase();
  return readLocalStore()
    .businessApplications.filter(
      (a) => a.applicantUserId === userId || a.email.toLowerCase() === lower,
    )
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function listOpenBusinessClaims(): Promise<BusinessClaim[]> {
  return (await listBusinessClaims()).filter((c) => c.status === "pending");
}

export async function submitBusinessClaim(input: {
  businessId: string;
  applicantUserId: string;
  claimantName: string;
  claimantEmail: string;
  role: BusinessClaimRole;
  businessStructure?: BusinessClaim["businessStructure"];
  companyNumber?: string;
  evidenceSummary: string;
  evidenceUrls?: string[];
}): Promise<BusinessClaim> {
  if (!usesLocalDatabase()) throw new Error("Supabase not implemented");
  const store = readLocalStore();
  const business = store.businesses.find((b) => b.id === input.businessId);
  if (!business || business.status !== "approved") {
    throw new Error("Listing not available to claim");
  }
  if (business.ownerUserId) {
    throw new Error("This listing already has an approved owner");
  }
  const user = store.users.find((u) => u.id === input.applicantUserId);
  if (!user) throw new Error("Account not found");
  if (user.businessId && user.businessId !== input.businessId) {
    throw new Error("Your account is already linked to another business");
  }
  const openConflict = store.businessClaims.some(
    (c) =>
      c.businessId === input.businessId &&
      c.applicantUserId !== input.applicantUserId &&
      (c.status === "pending" || c.status === "info_requested"),
  );
  if (openConflict) {
    throw new Error("A claim for this listing is already under review");
  }
  const dupClaim = store.businessClaims.some(
    (c) =>
      c.applicantUserId === input.applicantUserId &&
      c.businessId === input.businessId &&
      c.status === "pending",
  );
  if (dupClaim) throw new Error("You already have a pending claim for this listing");

  const claim: BusinessClaim = {
    id: `bclaim-${Date.now()}`,
    businessId: input.businessId,
    applicantUserId: input.applicantUserId,
    claimantName: input.claimantName,
    claimantEmail: input.claimantEmail,
    role: input.role,
    businessStructure: input.businessStructure,
    companyNumber: input.companyNumber?.trim(),
    evidenceSummary: input.evidenceSummary.trim(),
    evidenceUrls: input.evidenceUrls?.filter(Boolean) ?? [],
    status: "pending",
    createdAt: new Date().toISOString(),
  };
  await updateLocalStore((s) => {
    s.businessClaims.unshift(claim);
  });
  await logAudit({
    actorUserId: input.applicantUserId,
    action: "business_claim_submitted",
    entity: "business_claim",
    entityId: claim.id,
    detail: input.businessId,
  });
  return claim;
}

async function resolveClaim(
  claimId: string,
  status: BusinessClaim["status"],
  actorUserId: string | undefined,
  adminMessage?: string,
) {
  const now = new Date().toISOString();
  await updateLocalStore((s) => {
    const claim = s.businessClaims.find((c) => c.id === claimId);
    if (!claim || claim.status === "approved" || claim.status === "rejected") return;
    claim.status = status;
    claim.adminMessage = adminMessage;
    claim.reviewedAt = now;
    claim.reviewedByUserId = actorUserId;
  });
}

export async function approveBusinessClaim(
  claimId: string,
  actorUserId?: string,
): Promise<void> {
  if (!usesLocalDatabase()) return;
  const store = readLocalStore();
  const claim = store.businessClaims.find((c) => c.id === claimId);
  if (
    !claim ||
    (claim.status !== "pending" && claim.status !== "info_requested")
  ) {
    throw new Error("Claim not in reviewable state");
  }
  await updateLocalStore((s) => {
    const biz = s.businesses.find((b) => b.id === claim.businessId);
    if (!biz) throw new Error("Business not found");
    if (biz.ownerUserId && biz.ownerUserId !== claim.applicantUserId) {
      throw new Error("Business already has an approved owner");
    }
    linkUserToBusinessInStore(s, claim.applicantUserId, claim.businessId);
    const c = s.businessClaims.find((x) => x.id === claimId);
    if (c) {
      c.status = "approved";
      c.reviewedAt = new Date().toISOString();
      c.reviewedByUserId = actorUserId;
    }
    for (const other of s.businessClaims) {
      if (
        other.businessId === claim.businessId &&
        other.id !== claimId &&
        (other.status === "pending" || other.status === "info_requested")
      ) {
        other.status = "rejected";
        other.adminMessage = "Another ownership claim was approved for this listing.";
        other.reviewedAt = new Date().toISOString();
        other.reviewedByUserId = actorUserId;
      }
    }
  });
  await logAudit({
    actorUserId,
    action: "business_claim_approved",
    entity: "business_claim",
    entityId: claimId,
    detail: claim.businessId,
  });
}

export async function rejectBusinessClaim(
  claimId: string,
  actorUserId?: string,
  reason?: string,
): Promise<void> {
  await resolveClaim(claimId, "rejected", actorUserId, reason);
  await logAudit({
    actorUserId,
    action: "business_claim_rejected",
    entity: "business_claim",
    entityId: claimId,
    detail: reason,
  });
}

export async function requestBusinessClaimInfo(
  claimId: string,
  actorUserId: string | undefined,
  message: string,
): Promise<void> {
  await resolveClaim(claimId, "info_requested", actorUserId, message);
  await logAudit({
    actorUserId,
    action: "business_claim_info_requested",
    entity: "business_claim",
    entityId: claimId,
    detail: message,
  });
}

export async function setBusinessApplicationInfoRequested(
  applicationId: string,
  actorUserId: string | undefined,
  message: string,
): Promise<void> {
  if (!usesLocalDatabase()) return;
  await updateLocalStore((s) => {
    const app = s.businessApplications.find((a) => a.id === applicationId);
    if (!app || app.status !== "pending") return;
    app.status = "info_requested";
    app.adminMessage = message;
    app.reviewedAt = new Date().toISOString();
    app.reviewedByUserId = actorUserId;
  });
  await logAudit({
    actorUserId,
    action: "business_application_info_requested",
    entity: "business_application",
    entityId: applicationId,
    detail: message,
  });
}

export async function linkApplicantToNewBusiness(
  application: BusinessApplication,
  businessId: string,
  actorUserId?: string,
): Promise<void> {
  if (!usesLocalDatabase()) return;
  const store = readLocalStore();
  let userId = application.applicantUserId;
  if (!userId) {
    const match = store.users.find(
      (u) => u.email.toLowerCase() === application.email.toLowerCase(),
    );
    userId = match?.id;
  }
  if (!userId) return;

  await updateLocalStore((s) => {
    linkUserToBusinessInStore(s, userId!, businessId);
    const app = s.businessApplications.find((a) => a.id === application.id);
    if (app) {
      app.createdBusinessId = businessId;
    }
  });
  await logAudit({
    actorUserId,
    action: "business_owner_linked",
    entity: "business",
    entityId: businessId,
    detail: userId,
  });
}

/**
 * @deprecated Badges are derived only from verification cases.
 * Use `adminGrantVerificationThroughScheme` / `adminRevokeVerificationThroughScheme`.
 */
export async function setBusinessVerification(
  businessId: string,
  _verify: boolean,
  _actorUserId?: string,
): Promise<void> {
  void businessId;
  throw new Error(
    "Direct verification bypass removed. Badges must flow from the verification engine (/admin/verification).",
  );
}

export async function markBusinessVerificationPending(
  businessId: string,
  actorUserId?: string,
): Promise<void> {
  if (!usesLocalDatabase()) return;
  const { getVerificationCaseForBusiness } = await import("@/lib/repositories/verification");
  const { syncAllBusinessBadgesFromVerificationCases } = await import(
    "@/lib/verification/sync-badges"
  );
  const verificationCase = await getVerificationCaseForBusiness(businessId);
  if (!verificationCase) {
    throw new Error("No verification case — cannot mark pending without scheme intake");
  }
  const now = new Date().toISOString();
  await updateLocalStore((s) => {
    const c = s.verificationCases.find((x) => x.id === verificationCase.id);
    if (!c) return;
    for (const check of c.checks) {
      if (check.outcome === "not_started") continue;
      check.outcome = "further_info_required";
      check.reason = "Administrator requested more information";
      check.decidedByUserId = actorUserId;
      check.lastRunAt = now;
      check.history.push({
        at: now,
        outcome: "further_info_required",
        note: "Mark pending",
        actorUserId,
      });
    }
    c.updatedAt = now;
    syncAllBusinessBadgesFromVerificationCases(s);
  });
  await logAudit({
    actorUserId,
    action: "business_verification_pending",
    entity: "verification_case",
    entityId: verificationCase.id,
  });
}

export function assertUserCanEditBusiness(
  user: Pick<PlatformUser, "id" | "businessId" | "role">,
  business: PlatformBusiness,
): void {
  if (user.role === "super_admin") return;
  if (user.role === "regional_admin") {
    assertBusinessInAdminScope(user, business);
    return;
  }
  if (!userOwnsBusiness(user, business)) {
    throw new Error("Not authorised to edit this business profile");
  }
}