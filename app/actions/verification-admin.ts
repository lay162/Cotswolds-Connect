"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { canAccessAdmin, getCurrentUser } from "@/lib/platform/session";
import { adminSetCheckOutcome } from "@/lib/repositories/verification";
import type { VerificationCheckId, VerificationCheckOutcome } from "@/lib/verification/types";

const schema = z.object({
  caseId: z.string().min(1),
  checkId: z.string().min(1),
  outcome: z.enum([
    "auto_verified",
    "document_checked_not_independent",
    "further_info_required",
    "admin_review_required",
    "rejected",
    "suspended_revoked",
  ]),
  reason: z.string().trim().min(5).max(500),
});

export async function adminVerificationOverrideAction(formData: FormData) {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/admin/verification");
  if (!canAccessAdmin(user.role)) redirect("/access-denied?reason=verification_admin");

  const parsed = schema.safeParse({
    caseId: formData.get("caseId"),
    checkId: formData.get("checkId"),
    outcome: formData.get("outcome"),
    reason: formData.get("reason"),
  });
  if (!parsed.success) return;

  try {
    await adminSetCheckOutcome({
      caseId: parsed.data.caseId,
      checkId: parsed.data.checkId as VerificationCheckId,
      outcome: parsed.data.outcome as VerificationCheckOutcome,
      reason: parsed.data.reason,
      actorUserId: user.id,
      insuranceBadgeGrant: parsed.data.checkId === "insurance",
    });
  } catch (e) {
    const msg = e instanceof Error ? e.message : "";
    if (msg.includes("Not authorised")) redirect("/access-denied?reason=verification_scope");
    throw e;
  }

  revalidatePath("/admin/verification");
  revalidatePath("/business");
}