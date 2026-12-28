import { readPublicCatalog } from "@/lib/platform/data-access/public-read";
import { logAudit, readLocalStore, updateLocalStore } from "@/lib/platform/local/store";
import type { PlatformJob, PlatformUser } from "@/lib/platform/local/types";
import { usesLocalDatabase } from "@/lib/platform/runtime";
import { assertUserCanEditBusiness } from "@/lib/repositories/ownership";
import { createNotification } from "@/lib/repositories/notifications";

function isClosed(job: PlatformJob): boolean {
  return new Date(job.closesAt).getTime() < Date.now();
}

export async function listJobs(limit?: number): Promise<PlatformJob[]> {
  const catalog = readPublicCatalog();
  if (!catalog) return [];
  const rows = catalog.jobs
    .filter((j) => {
      if (j.status !== "approved") return false;
      return usesLocalDatabase() ? !isClosed(j) : true;
    })
    .sort((a, b) => a.closesAt.localeCompare(b.closesAt));
  return limit ? rows.slice(0, limit) : rows;
}

export async function getJobBySlug(slug: string): Promise<PlatformJob | null> {
  const catalog = readPublicCatalog();
  if (!catalog) return null;
  const job = catalog.jobs.find((j) => j.slug === slug);
  if (!job || job.status !== "approved") return null;
  if (usesLocalDatabase() && isClosed(job)) return null;
  return job;
}

export async function listAllJobs(): Promise<PlatformJob[]> {
  if (!usesLocalDatabase()) return [];
  return readLocalStore()
    .jobs.slice()
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
}

export async function listJobsForBusiness(businessId: string): Promise<PlatformJob[]> {
  return (await listAllJobs()).filter((j) => j.businessId === businessId);
}

export async function createJob(
  input: {
    businessId: string;
    title: string;
    employmentType: string;
    description: string;
    townSlug: string;
    closesAt: string;
    salaryHint?: string;
    applyEmail?: string;
    applyUrl?: string;
  },
  actor: Pick<PlatformUser, "id" | "businessId" | "role">,
): Promise<PlatformJob> {
  if (!usesLocalDatabase()) throw new Error("Supabase not implemented");
  const business = readLocalStore().businesses.find((b) => b.id === input.businessId);
  if (!business) throw new Error("Business not found");
  assertUserCanEditBusiness(actor, business);

  const slugBase = input.title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 48);
  const now = new Date().toISOString();
  const job: PlatformJob = {
    id: `job-${Date.now()}`,
    slug: `${slugBase}-${Date.now().toString(36).slice(-4)}`,
    title: input.title,
    employer: business.name,
    businessId: input.businessId,
    townSlug: input.townSlug,
    employmentType: input.employmentType,
    description: input.description,
    salaryHint: input.salaryHint,
    applyEmail: input.applyEmail,
    applyUrl: input.applyUrl,
    closesAt: input.closesAt,
    status: "pending",
    createdAt: now,
    updatedAt: now,
  };
  await updateLocalStore((s) => {
    s.jobs.unshift(job);
  });
  await logAudit({
    actorUserId: actor.id,
    action: "job_created",
    entity: "job",
    entityId: job.id,
  });
  return job;
}

export async function updateJob(
  jobId: string,
  patch: Partial<
    Pick<
      PlatformJob,
      | "title"
      | "employmentType"
      | "description"
      | "townSlug"
      | "closesAt"
      | "salaryHint"
      | "applyEmail"
      | "applyUrl"
    >
  >,
  actor: Pick<PlatformUser, "id" | "businessId" | "role">,
): Promise<void> {
  if (!usesLocalDatabase()) return;
  const store = readLocalStore();
  const job = store.jobs.find((j) => j.id === jobId);
  if (!job?.businessId) throw new Error("Job not found");
  const business = store.businesses.find((b) => b.id === job.businessId);
  if (!business) throw new Error("Business not found");
  assertUserCanEditBusiness(actor, business);
  if (job.status === "approved") {
    throw new Error("Approved jobs cannot be edited — submit a new listing");
  }

  await updateLocalStore((s) => {
    const j = s.jobs.find((x) => x.id === jobId);
    if (!j) return;
    Object.assign(j, patch, { updatedAt: new Date().toISOString(), status: "pending" });
  });
  await logAudit({
    actorUserId: actor.id,
    action: "job_updated",
    entity: "job",
    entityId: jobId,
  });
}

export async function setJobStatus(
  jobId: string,
  status: PlatformJob["status"],
  actorUserId?: string,
  rejectedReason?: string,
): Promise<void> {
  if (!usesLocalDatabase()) return;
  await updateLocalStore((s) => {
    const j = s.jobs.find((x) => x.id === jobId);
    if (!j) return;
    j.status = status;
    j.updatedAt = new Date().toISOString();
    if (rejectedReason) j.rejectedReason = rejectedReason;
  });
  await logAudit({
    actorUserId,
    action: `job_${status}`,
    entity: "job",
    entityId: jobId,
  });
  const job = readLocalStore().jobs.find((j) => j.id === jobId);
  const ownerId = job?.businessId
    ? readLocalStore().businesses.find((b) => b.id === job.businessId)?.ownerUserId
    : undefined;
  if (ownerId && (status === "approved" || status === "rejected")) {
    await createNotification({
      userId: ownerId,
      title: status === "approved" ? "Job approved" : "Job not approved",
      body: job?.title ?? "Your vacancy",
      href: "/dashboard/jobs",
      category: "moderation",
      preferenceKey: "job_updates",
    });
  }
}

export async function removeJob(
  jobId: string,
  actor: Pick<PlatformUser, "id" | "businessId" | "role">,
): Promise<void> {
  if (!usesLocalDatabase()) return;
  const store = readLocalStore();
  const job = store.jobs.find((j) => j.id === jobId);
  if (!job?.businessId) throw new Error("Job not found");
  const business = store.businesses.find((b) => b.id === job.businessId);
  if (!business) throw new Error("Business not found");
  assertUserCanEditBusiness(actor, business);

  await updateLocalStore((s) => {
    s.jobs = s.jobs.filter((j) => j.id !== jobId);
  });
  await logAudit({
    actorUserId: actor.id,
    action: "job_removed",
    entity: "job",
    entityId: jobId,
  });
}