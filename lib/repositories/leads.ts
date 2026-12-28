import { logAudit, readLocalStore, updateLocalStore } from "@/lib/platform/local/store";
import { matchBusinessesForLeadFromStore } from "@/lib/platform/local/lead-matching";
import type { PlatformLead } from "@/lib/platform/local/types";
import { usesLocalDatabase } from "@/lib/platform/runtime";
import { createNotification } from "@/lib/repositories/notifications";

export {
  matchBusinessesForLead,
  matchBusinessesForLeadFromStore,
} from "@/lib/platform/local/lead-matching";

export async function listLeads(): Promise<PlatformLead[]> {
  if (!usesLocalDatabase()) return [];
  return readLocalStore()
    .leads.slice()
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function getLeadById(id: string): Promise<PlatformLead | null> {
  if (!usesLocalDatabase()) return null;
  return readLocalStore().leads.find((l) => l.id === id) ?? null;
}

export async function getLeadForBusiness(
  leadId: string,
  businessId: string,
): Promise<PlatformLead | null> {
  const lead = await getLeadById(leadId);
  if (!lead || !lead.assignedBusinessIds.includes(businessId)) return null;
  return lead;
}

export async function listLeadsForResident(residentUserId: string): Promise<PlatformLead[]> {
  if (!usesLocalDatabase()) return [];
  return readLocalStore()
    .leads.filter((l) => l.residentUserId === residentUserId)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function getLeadForResident(
  leadId: string,
  residentUserId: string,
): Promise<PlatformLead | null> {
  const lead = await getLeadById(leadId);
  if (!lead || lead.residentUserId !== residentUserId) return null;
  return lead;
}

export async function listLeadsForBusiness(
  businessId: string,
): Promise<PlatformLead[]> {
  if (!usesLocalDatabase()) return [];
  return readLocalStore()
    .leads.filter((l) => l.assignedBusinessIds.includes(businessId))
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export type CreateLeadInput = {
  serviceCategorySlug: string;
  townSlug: string;
  description: string;
  contactName: string;
  contactEmail: string;
  contactPhone?: string;
  consentVersion: string;
  sharedDistribution: boolean;
  residentUserId?: string;
};

export async function createLead(input: CreateLeadInput): Promise<PlatformLead> {
  if (!usesLocalDatabase()) {
    throw new Error("Supabase lead creation not implemented");
  }
  const now = new Date().toISOString();
  const store = readLocalStore();
  const assignedBusinessIds = input.sharedDistribution
    ? matchBusinessesForLeadFromStore(
        store,
        input.serviceCategorySlug,
        input.townSlug,
      )
    : matchBusinessesForLeadFromStore(
        store,
        input.serviceCategorySlug,
        input.townSlug,
        1,
      );

  const lead: PlatformLead = {
    id: `lead-${Date.now()}`,
    serviceCategorySlug: input.serviceCategorySlug,
    townSlug: input.townSlug,
    description: input.description,
    contactName: input.contactName,
    contactEmail: input.contactEmail,
    contactPhone: input.contactPhone,
    consentVersion: input.consentVersion,
    consentAt: now,
    sharedDistribution: input.sharedDistribution,
    status: assignedBusinessIds.length ? "assigned" : "new",
    assignedBusinessIds,
    residentUserId: input.residentUserId,
    createdAt: now,
    updatedAt: now,
    audit: [{ at: now, action: "created", byUserId: input.residentUserId }],
  };

  await updateLocalStore((s) => {
    s.leads.unshift(lead);
  });
  await logAudit({
    actorUserId: input.residentUserId,
    action: "lead_created",
    entity: "lead",
    entityId: lead.id,
    detail: `assigned:${assignedBusinessIds.join(",")}`,
  });
  return lead;
}

export async function reassignLead(
  leadId: string,
  businessIds: string[],
  actorUserId?: string,
): Promise<void> {
  if (!usesLocalDatabase()) return;
  const now = new Date().toISOString();
  const store = readLocalStore();
  for (const id of businessIds) {
    const biz = store.businesses.find((b) => b.id === id);
    if (!biz || biz.status !== "approved") {
      throw new Error(`Invalid business: ${id}`);
    }
  }
  await updateLocalStore((s) => {
    const lead = s.leads.find((l) => l.id === leadId);
    if (!lead) throw new Error("Lead not found");
    lead.assignedBusinessIds = businessIds;
    lead.status = businessIds.length ? "assigned" : "new";
    lead.updatedAt = now;
    lead.audit.push({
      at: now,
      action: `reassigned:${businessIds.join(",")}`,
      byUserId: actorUserId,
    });
  });
  await logAudit({
    actorUserId,
    action: "lead_reassigned",
    entity: "lead",
    entityId: leadId,
    detail: businessIds.join(","),
  });
}

export async function updateLeadStatus(
  leadId: string,
  status: PlatformLead["status"],
  actorUserId?: string,
  opts?: { businessId?: string },
): Promise<void> {
  if (!usesLocalDatabase()) return;
  const lead = await getLeadById(leadId);
  if (!lead) throw new Error("Lead not found");
  if (opts?.businessId && !lead.assignedBusinessIds.includes(opts.businessId)) {
    throw new Error("Forbidden");
  }
  const now = new Date().toISOString();
  await updateLocalStore((s) => {
    const row = s.leads.find((l) => l.id === leadId);
    if (!row) return;
    row.status = status;
    row.updatedAt = now;
    row.audit.push({ at: now, action: `status:${status}`, byUserId: actorUserId });
  });
  await logAudit({
    actorUserId,
    action: "lead_status",
    entity: "lead",
    entityId: leadId,
    detail: status,
  });
  if (lead.residentUserId) {
    await createNotification({
      userId: lead.residentUserId,
      title: "Enquiry update",
      body: `Your service enquiry status is now: ${status.replace("_", " ")}.`,
      href: "/account/enquiries",
      category: "lead",
      preferenceKey: "enquiry_updates",
    });
  }
}