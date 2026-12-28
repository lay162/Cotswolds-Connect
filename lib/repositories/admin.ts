import { logAudit, readLocalStore, updateLocalStore } from "@/lib/platform/local/store";
import type {
  AuditLogEntry,
  BusinessApplication,
  FoundingApplication,
} from "@/lib/platform/local/types";
import { usesLocalDatabase } from "@/lib/platform/runtime";
import { getAllLocationSlugs } from "@/lib/data/cotswolds-locations";
import {
  findSimilarBusinesses,
  linkApplicantToNewBusiness,
} from "@/lib/repositories/ownership";
import {
  addCalendarMonths,
  applyFoundingStatusToBusiness,
  assertFoundingAcceptAllowed,
  resolveFoundingBusinessId,
  syncFoundingSlotsUsed,
} from "@/lib/founding/programme";
import { FOUNDING_PRICE_PROTECTION_MONTHS } from "@/lib/founding/constants";
import { createNotification } from "@/lib/repositories/notifications";

export async function listBusinessApplications(): Promise<BusinessApplication[]> {
  if (!usesLocalDatabase()) return [];
  return readLocalStore()
    .businessApplications.slice()
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function listFoundingApplications(): Promise<FoundingApplication[]> {
  if (!usesLocalDatabase()) return [];
  return readLocalStore().foundingApplications;
}

export async function tailAuditLog(limit = 20): Promise<AuditLogEntry[]> {
  if (!usesLocalDatabase()) return [];
  return readLocalStore().auditLog.slice(0, limit);
}

export async function geographySettlementCount(): Promise<number> {
  return getAllLocationSlugs().length;
}

export async function getTownOverride(slug: string) {
  if (!usesLocalDatabase()) return null;
  return readLocalStore().townOverrides[slug] ?? null;
}

export async function listTownOverrides() {
  if (!usesLocalDatabase()) return [];
  const store = readLocalStore();
  return Object.entries(store.townOverrides).map(([slug, value]) => ({
    slug,
    ...value,
  }));
}

export async function upsertTownAdminNotes(
  slug: string,
  adminNotes: string,
  actorUserId?: string,
): Promise<void> {
  if (!usesLocalDatabase()) return;
  if (!getAllLocationSlugs().includes(slug)) {
    throw new Error("Unknown settlement slug");
  }
  await updateLocalStore((s) => {
    s.townOverrides[slug] = {
      adminNotes,
      updatedAt: new Date().toISOString(),
      updatedByUserId: actorUserId,
    };
  });
  await logAudit({
    actorUserId,
    action: "town_override_updated",
    entity: "town",
    entityId: slug,
  });
}

export async function setBusinessApplicationStatus(
  applicationId: string,
  status: BusinessApplication["status"],
  actorUserId?: string,
): Promise<void> {
  if (!usesLocalDatabase()) return;
  await updateLocalStore((s) => {
    const app = s.businessApplications.find((a) => a.id === applicationId);
    if (app) app.status = status;
  });
  await logAudit({
    actorUserId,
    action: `business_application_${status}`,
    entity: "business_application",
    entityId: applicationId,
  });
}

export async function approveBusinessApplication(
  applicationId: string,
  actorUserId?: string,
): Promise<void> {
  if (!usesLocalDatabase()) return;
  const store = readLocalStore();
  const app = store.businessApplications.find((a) => a.id === applicationId);
  if (!app || app.status !== "pending") return;

  const slugBase = app.businessName
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 48);
  const id = `biz-app-${applicationId}`;
  const now = new Date().toISOString();

  await updateLocalStore((s) => {
    const application = s.businessApplications.find((a) => a.id === applicationId);
    if (!application) return;
    application.status = "approved";
    if (!s.businesses.some((b) => b.id === id)) {
      s.businesses.push({
        id,
        slug: `${slugBase}-${applicationId.slice(-4)}`,
        name: app.businessName,
        tagline: "",
        description: app.message ?? "New member — profile pending completion.",
        categorySlugs: app.categorySlug ? [app.categorySlug] : ["other"],
        primaryTownSlug: app.townSlug,
        serviceTownSlugs: [app.townSlug],
        countySlug: "gloucestershire",
        email: app.email,
        galleryUrls: [],
        membershipCode: app.wantsFounding ? "growth" : "free",
        verified: false,
        verificationStatus: "unverified",
        featured: false,
        status: "approved",
        createdAt: now,
      });
    }
  });

  const dupes = await findSimilarBusinesses(app.businessName, app.townSlug, id);
  if (dupes.length > 0) {
    await logAudit({
      actorUserId,
      action: "business_possible_duplicate",
      entity: "business",
      entityId: id,
      detail: dupes.map((d) => d.id).join(","),
    });
  }

  await linkApplicantToNewBusiness(app, id, actorUserId);

  await logAudit({
    actorUserId,
    action: "business_application_approved",
    entity: "business_application",
    entityId: applicationId,
    detail: id,
  });
}

export async function rejectBusinessApplication(
  applicationId: string,
  actorUserId?: string,
): Promise<void> {
  await setBusinessApplicationStatus(applicationId, "rejected", actorUserId);
}

export async function addBusinessApplication(
  input: Omit<BusinessApplication, "id" | "status" | "createdAt">,
): Promise<BusinessApplication> {
  if (!usesLocalDatabase()) {
    throw new Error("Supabase not implemented");
  }
  const app: BusinessApplication = {
    ...input,
    id: `bapp-${Date.now()}`,
    status: "pending",
    createdAt: new Date().toISOString(),
  };
  await updateLocalStore((s) => {
    s.businessApplications.unshift(app);
  });
  await logAudit({
    action: "business_application_created",
    entity: "business_application",
    entityId: app.id,
  });
  return app;
}

export async function addFoundingApplication(
  input: Omit<FoundingApplication, "id" | "status" | "createdAt">,
): Promise<FoundingApplication> {
  if (!usesLocalDatabase()) {
    throw new Error("Supabase not implemented");
  }
  const app: FoundingApplication = {
    ...input,
    id: `fapp-${Date.now()}`,
    status: "pending",
    createdAt: new Date().toISOString(),
  };
  await updateLocalStore((s) => {
    s.foundingApplications.unshift(app);
  });
  await logAudit({
    action: "founding_application_created",
    entity: "founding_application",
    entityId: app.id,
  });
  return app;
}

export async function acceptFoundingApplication(
  applicationId: string,
  actorUserId: string,
): Promise<void> {
  if (!usesLocalDatabase()) throw new Error("Supabase not implemented");
  const store = readLocalStore();
  const app = store.foundingApplications.find((a) => a.id === applicationId);
  if (!app) throw new Error("Application not found");
  if (app.status !== "pending" && app.status !== "invited") {
    throw new Error("Application is not awaiting acceptance");
  }
  assertFoundingAcceptAllowed(store, app);

  const acceptedAt = new Date().toISOString();
  const priceProtectedUntil = addCalendarMonths(acceptedAt, FOUNDING_PRICE_PROTECTION_MONTHS);
  const linkedBusinessId = resolveFoundingBusinessId(store, app);

  let accepted = false;
  await updateLocalStore((s) => {
    const target = s.foundingApplications.find((a) => a.id === applicationId);
    if (!target) return;
    assertFoundingAcceptAllowed(s, target);
    target.status = "accepted";
    target.acceptedAt = acceptedAt;
    target.priceProtectedUntil = priceProtectedUntil;
    target.reviewedAt = acceptedAt;
    target.reviewedByUserId = actorUserId;
    if (linkedBusinessId) {
      target.linkedBusinessId = linkedBusinessId;
      const biz = s.businesses.find((b) => b.id === linkedBusinessId);
      if (biz) applyFoundingStatusToBusiness(biz, target, acceptedAt);
    }
    syncFoundingSlotsUsed(s);
    accepted = true;
  });

  if (!accepted) throw new Error("Could not accept application");

  const applicant = store.users.find(
    (u) => u.email.toLowerCase() === app.email.trim().toLowerCase(),
  );
  if (applicant) {
    await createNotification({
      userId: applicant.id,
      title: "Founding application accepted",
      body: `${app.businessName} — an administrator accepted your founding application.`,
      href: "/for-businesses/recruit",
      category: "moderation",
      preferenceKey: "founding",
    });
  }

  await logAudit({
    actorUserId,
    action: "founding_application_accepted",
    entity: "founding_application",
    entityId: applicationId,
    detail: linkedBusinessId
      ? `business:${linkedBusinessId};protected_until:${priceProtectedUntil}`
      : `protected_until:${priceProtectedUntil}`,
  });
}

export async function rejectFoundingApplication(
  applicationId: string,
  actorUserId: string,
  reason?: string,
): Promise<void> {
  if (!usesLocalDatabase()) throw new Error("Supabase not implemented");
  const app = readLocalStore().foundingApplications.find((a) => a.id === applicationId);
  if (!app) throw new Error("Application not found");
  if (app.status === "accepted" || app.status === "rejected") {
    throw new Error("Application is already decided");
  }

  const reviewedAt = new Date().toISOString();
  await updateLocalStore((s) => {
    const target = s.foundingApplications.find((a) => a.id === applicationId);
    if (target && target.status !== "accepted" && target.status !== "rejected") {
      target.status = "rejected";
      target.reviewedAt = reviewedAt;
      target.reviewedByUserId = actorUserId;
    }
    syncFoundingSlotsUsed(s);
  });

  const applicant = readLocalStore().users.find(
    (u) => u.email.toLowerCase() === app.email.trim().toLowerCase(),
  );
  if (applicant) {
    await createNotification({
      userId: applicant.id,
      title: "Founding application update",
      body:
        reason?.trim() ||
        `${app.businessName} — your founding application was not accepted at this time.`,
      href: "/for-businesses/recruit",
      category: "moderation",
      preferenceKey: "founding",
    });
  }

  await logAudit({
    actorUserId,
    action: "founding_application_rejected",
    entity: "founding_application",
    entityId: applicationId,
    detail: reason,
  });
}