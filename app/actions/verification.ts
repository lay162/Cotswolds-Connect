"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { getCurrentUser } from "@/lib/platform/session";
import { localDevAuthEnabled } from "@/lib/platform/runtime";
import { userOwnsBusiness } from "@/lib/platform/business-ownership";
import { getBusinessById } from "@/lib/repositories/businesses";
import {
  addVerificationDocument,
  startOrUpdateVerificationIntake,
  submitVerificationAppeal,
} from "@/lib/repositories/verification";
import type { BusinessStructure, VerificationDocumentType } from "@/lib/verification/types";

export type VerificationActionResult =
  | { ok: true; message: string }
  | { ok: false; message: string };

const intakeSchema = z.object({
  tradingName: z.string().trim().min(2),
  applicantLegalName: z.string().trim().min(2),
  applicantEmail: z.string().email(),
  structure: z.enum([
    "limited_company",
    "sole_trader",
    "self_employed",
    "partnership",
    "other",
  ]),
  structureOtherDetail: z.string().optional(),
  companyNumber: z.string().optional(),
  primaryCategorySlug: z.string().optional(),
});

const docTypeSchema = z.enum([
  "companies_house_snapshot",
  "hmrc_self_assessment",
  "trading_invoice",
  "trading_contract",
  "partnership_agreement",
  "identity_evidence",
  "authority_letter",
  "bank_statement_excerpt",
  "insurance_certificate",
  "other",
]);

export async function submitVerificationIntakeAction(
  businessId: string,
  _prev: VerificationActionResult | null,
  formData: FormData,
): Promise<VerificationActionResult> {
  if (!localDevAuthEnabled()) {
    return { ok: false, message: "Verification is not available in this environment yet." };
  }
  const user = await getCurrentUser();
  if (!user) redirect(`/login?next=/dashboard/verification`);

  const business = await getBusinessById(businessId);
  if (!business || !userOwnsBusiness(user, business)) {
    return { ok: false, message: "You must own this listing to verify." };
  }

  const parsed = intakeSchema.safeParse({
    tradingName: formData.get("tradingName"),
    applicantLegalName: formData.get("applicantLegalName"),
    applicantEmail: formData.get("applicantEmail"),
    structure: formData.get("structure"),
    structureOtherDetail: formData.get("structureOtherDetail") || undefined,
    companyNumber: formData.get("companyNumber") || undefined,
    primaryCategorySlug: formData.get("primaryCategorySlug") || undefined,
  });
  if (!parsed.success) return { ok: false, message: "Check required fields." };

  try {
    await startOrUpdateVerificationIntake({
      businessId,
      applicantUserId: user.id,
      structure: parsed.data.structure as BusinessStructure,
      structureOtherDetail: parsed.data.structureOtherDetail,
      companyNumber: parsed.data.companyNumber,
      tradingName: parsed.data.tradingName,
      applicantLegalName: parsed.data.applicantLegalName,
      applicantEmail: parsed.data.applicantEmail,
      primaryCategorySlug:
        parsed.data.primaryCategorySlug || business.categorySlugs[0],
    });
  } catch (e) {
    return {
      ok: false,
      message: e instanceof Error ? e.message : "Could not save verification intake.",
    };
  }

  revalidatePath("/dashboard/verification");
  revalidatePath("/admin/verification");
  return { ok: true, message: "Automated checks complete — add documents if prompted." };
}

export async function submitVerificationDocumentAction(
  caseId: string,
  _prev: VerificationActionResult | null,
  formData: FormData,
): Promise<VerificationActionResult> {
  if (!localDevAuthEnabled()) {
    return { ok: false, message: "Verification is not available in this environment yet." };
  }
  const user = await getCurrentUser();
  if (!user) redirect(`/login?next=/dashboard/verification`);

  const documentType = docTypeSchema.safeParse(formData.get("documentType"));
  if (!documentType.success) return { ok: false, message: "Invalid document type." };

  const fields: Record<string, string> = {};
  for (const [key, value] of formData.entries()) {
    if (key === "documentType") continue;
    if (typeof value === "string" && value.trim()) fields[key] = value.trim();
  }

  try {
    await addVerificationDocument({
      caseId,
      actor: user,
      intake: {
        documentType: documentType.data as VerificationDocumentType,
        fields,
      },
    });
  } catch (e) {
    return {
      ok: false,
      message: e instanceof Error ? e.message : "Could not process document.",
    };
  }

  revalidatePath("/dashboard/verification");
  revalidatePath("/admin/verification");
  return { ok: true, message: "Document processed — checks re-run." };
}

export async function submitVerificationAppealAction(
  caseId: string,
  statement: string,
  checkId?: string,
): Promise<{ ok: boolean }> {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  await submitVerificationAppeal({
    caseId,
    applicantUserId: user.id,
    checkId: checkId as import("@/lib/verification/types").VerificationCheckId | undefined,
    statement,
  });
  revalidatePath("/dashboard/verification");
  return { ok: true };
}