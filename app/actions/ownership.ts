"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { getCurrentUser } from "@/lib/platform/session";
import { localDevAuthEnabled } from "@/lib/platform/runtime";
import { submitBusinessClaim } from "@/lib/repositories/ownership";

const claimSchema = z.object({
  claimantName: z.string().trim().min(2).max(120),
  claimantEmail: z.string().email(),
  role: z.enum(["owner", "authorized_rep"]),
  businessStructure: z.enum([
    "limited_company",
    "sole_trader",
    "self_employed",
    "partnership",
    "other",
  ]),
  companyNumber: z.string().trim().max(12).optional(),
  evidenceSummary: z.string().trim().min(20).max(4000),
  evidenceUrls: z.string().trim().max(2000).optional(),
});

export type ClaimActionResult =
  | { ok: true; message: string }
  | { ok: false; message: string };

export async function submitBusinessClaimAction(
  businessId: string,
  _prev: ClaimActionResult | null,
  formData: FormData,
): Promise<ClaimActionResult> {
  if (!localDevAuthEnabled()) {
    return { ok: false, message: "Claims are not available in this environment yet." };
  }
  const user = await getCurrentUser();
  if (!user) redirect(`/login?next=/business`);

  const parsed = claimSchema.safeParse({
    claimantName: formData.get("claimantName"),
    claimantEmail: formData.get("claimantEmail"),
    role: formData.get("role"),
    businessStructure: formData.get("businessStructure"),
    companyNumber: formData.get("companyNumber") || undefined,
    evidenceSummary: formData.get("evidenceSummary"),
    evidenceUrls: formData.get("evidenceUrls") || undefined,
  });
  if (!parsed.success) {
    return { ok: false, message: "Check your evidence and contact details." };
  }

  const urls =
    parsed.data.evidenceUrls
      ?.split(/\n|,/)
      .map((u) => u.trim())
      .filter((u) => u.startsWith("http")) ?? [];

  try {
    await submitBusinessClaim({
      businessId,
      applicantUserId: user.id,
      claimantName: parsed.data.claimantName,
      claimantEmail: parsed.data.claimantEmail,
      role: parsed.data.role,
      businessStructure: parsed.data.businessStructure,
      companyNumber: parsed.data.companyNumber,
      evidenceSummary: parsed.data.evidenceSummary,
      evidenceUrls: urls,
    });
  } catch (e) {
    return {
      ok: false,
      message: e instanceof Error ? e.message : "Could not submit claim.",
    };
  }

  revalidatePath("/admin");
  revalidatePath("/dashboard");
  return {
    ok: true,
    message:
      "Claim submitted. An administrator will review your evidence before linking your account.",
  };
}