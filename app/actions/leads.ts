"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createLead, getLeadById, updateLeadStatus } from "@/lib/repositories/leads";
import {
  canAccessAdmin,
  canModerate,
  getCurrentUser,
} from "@/lib/platform/session";
import { localDevAuthEnabled, usesLocalDatabase } from "@/lib/platform/runtime";
import { LEAD_CONSENT_VERSION } from "@/lib/data/consent";

const leadSchema = z.object({
  serviceCategorySlug: z.string().min(1),
  townSlug: z.string().min(1),
  description: z.string().trim().min(10).max(4000),
  contactName: z.string().trim().min(1).max(120),
  contactEmail: z.string().trim().email(),
  contactPhone: z.string().trim().max(40).optional(),
  sharedDistribution: z.boolean(),
  consent: z.literal(true),
  consentVersion: z.string().min(1),
});

export type LeadActionResult =
  | { ok: true; message: string; leadId?: string }
  | { ok: false; message: string; fieldErrors?: Record<string, string[]> };

export async function submitServiceRequest(
  _prev: LeadActionResult | null,
  formData: FormData,
): Promise<LeadActionResult> {
  const parsed = leadSchema.safeParse({
    serviceCategorySlug: formData.get("serviceCategorySlug"),
    townSlug: formData.get("townSlug"),
    description: formData.get("description"),
    contactName: formData.get("contactName"),
    contactEmail: formData.get("contactEmail"),
    contactPhone: formData.get("contactPhone") || undefined,
    sharedDistribution: formData.get("sharedDistribution") === "on",
    consent: formData.get("consent") === "on" ? true : undefined,
    consentVersion: formData.get("consentVersion") || LEAD_CONSENT_VERSION,
  });

  if (!parsed.success) {
    return {
      ok: false,
      message: "Check the form fields.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  if (!usesLocalDatabase()) {
    return {
      ok: false,
      message: "Service requests require the database — configure Supabase or use local mode.",
    };
  }

  const user = await getCurrentUser();
  const lead = await createLead({
    ...parsed.data,
    residentUserId: user?.id,
  });

  revalidatePath("/admin");
  revalidatePath("/dashboard/leads");
  return {
    ok: true,
    message:
      lead.assignedBusinessIds.length > 0
        ? "Thank you — your enquiry has been sent to matching member businesses."
        : "Thank you — we received your enquiry. A moderator will follow up if no members match yet.",
    leadId: lead.id,
  };
}

export async function setLeadStatusAction(
  leadId: string,
  formData: FormData,
): Promise<void> {
  const status = String(formData.get("status") ?? "").trim();
  if (!status) return;
  if (!localDevAuthEnabled()) throw new Error("Forbidden");
  const user = await getCurrentUser();
  if (!user) throw new Error("Unauthorized");
  const lead = await getLeadById(leadId);
  if (!lead) throw new Error("Not found");
  const isStaff = canAccessAdmin(user.role) || canModerate(user.role);
  const isAssigned =
    user.businessId != null &&
    lead.assignedBusinessIds.includes(user.businessId);
  if (!isStaff && !isAssigned) throw new Error("Forbidden");
  await updateLeadStatus(
    leadId,
    status as Parameters<typeof updateLeadStatus>[1],
    user.id,
    user.businessId ? { businessId: user.businessId } : undefined,
  );
  revalidatePath("/dashboard/leads");
  revalidatePath("/admin");
}