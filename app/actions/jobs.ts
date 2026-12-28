"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { createJob, removeJob, updateJob } from "@/lib/repositories/jobs";
import { getCurrentUser } from "@/lib/platform/session";
import { localDevAuthEnabled } from "@/lib/platform/runtime";
import { assertSafeServerActionOrigin } from "@/lib/security/server-action-origin";
import { validationFailure } from "@/lib/form/zod-feedback";

const jobSchema = z.object({
  title: z.string().trim().min(4).max(160),
  employmentType: z.string().trim().min(2).max(80),
  description: z.string().trim().min(10).max(4000),
  townSlug: z.string().min(1),
  closesAt: z.string().min(1),
  salaryHint: z.string().trim().max(120).optional(),
  applyEmail: z.string().trim().email().optional().or(z.literal("")),
  applyUrl: z.string().trim().url().optional().or(z.literal("")),
});

export type JobActionResult =
  | { ok: true; message: string }
  | { ok: false; message: string; fieldErrors?: Record<string, string[]> };

export async function submitJobAction(
  _prev: JobActionResult | null,
  formData: FormData,
): Promise<JobActionResult> {
  await assertSafeServerActionOrigin();
  if (!localDevAuthEnabled()) {
    return { ok: false, message: "Sign-in is not available in this environment yet." };
  }
  const user = await getCurrentUser();
  if (!user?.businessId) redirect("/login?next=/dashboard/jobs");

  const parsed = jobSchema.safeParse({
    title: formData.get("title"),
    employmentType: formData.get("employmentType"),
    description: formData.get("description"),
    townSlug: formData.get("townSlug"),
    closesAt: formData.get("closesAt"),
    salaryHint: formData.get("salaryHint") || undefined,
    applyEmail: formData.get("applyEmail") || "",
    applyUrl: formData.get("applyUrl") || "",
  });
  if (!parsed.success) {
    return validationFailure(parsed.error, "Check all job fields.");
  }

  try {
    await createJob(
      {
        businessId: user.businessId,
        title: parsed.data.title,
        employmentType: parsed.data.employmentType,
        description: parsed.data.description,
        townSlug: parsed.data.townSlug,
        closesAt: new Date(parsed.data.closesAt).toISOString(),
        salaryHint: parsed.data.salaryHint,
        applyEmail: parsed.data.applyEmail || undefined,
        applyUrl: parsed.data.applyUrl || undefined,
      },
      user,
    );
  } catch (e) {
    return {
      ok: false,
      message: e instanceof Error ? e.message : "Could not save job.",
    };
  }

  revalidatePath("/dashboard/jobs");
  revalidatePath("/admin");
  revalidatePath("/jobs");
  return { ok: true, message: "Vacancy submitted for approval." };
}

export async function updateJobAction(jobId: string, formData: FormData) {
  await assertSafeServerActionOrigin();
  if (!localDevAuthEnabled()) throw new Error("Forbidden");
  const user = await getCurrentUser();
  if (!user?.businessId) throw new Error("Forbidden");

  const parsed = jobSchema.safeParse({
    title: formData.get("title"),
    employmentType: formData.get("employmentType"),
    description: formData.get("description"),
    townSlug: formData.get("townSlug"),
    closesAt: formData.get("closesAt"),
    salaryHint: formData.get("salaryHint") || undefined,
    applyEmail: formData.get("applyEmail") || "",
    applyUrl: formData.get("applyUrl") || "",
  });
  if (!parsed.success) return;

  await updateJob(
    jobId,
    {
      title: parsed.data.title,
      employmentType: parsed.data.employmentType,
      description: parsed.data.description,
      townSlug: parsed.data.townSlug,
      closesAt: new Date(parsed.data.closesAt).toISOString(),
      salaryHint: parsed.data.salaryHint,
      applyEmail: parsed.data.applyEmail || undefined,
      applyUrl: parsed.data.applyUrl || undefined,
    },
    user,
  );
  revalidatePath("/dashboard/jobs");
  revalidatePath("/admin");
  revalidatePath("/jobs");
}

export async function removeJobAction(jobId: string) {
  await assertSafeServerActionOrigin();
  if (!localDevAuthEnabled()) throw new Error("Forbidden");
  const user = await getCurrentUser();
  if (!user?.businessId) throw new Error("Forbidden");
  await removeJob(jobId, user);
  revalidatePath("/dashboard/jobs");
  revalidatePath("/admin");
  revalidatePath("/jobs");
}