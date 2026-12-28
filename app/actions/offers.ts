"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { createOffer, updateOffer } from "@/lib/repositories/offers";
import { getCurrentUser } from "@/lib/platform/session";
import { localDevAuthEnabled } from "@/lib/platform/runtime";
import { validationFailure } from "@/lib/form/zod-feedback";

const offerSchema = z.object({
  title: z.string().trim().min(4).max(160),
  description: z.string().trim().min(10).max(2000),
  townSlug: z.string().min(1),
  expiresAt: z.string().min(1),
  redemptionHint: z.string().trim().min(4).max(500),
});

export type OfferActionResult =
  | { ok: true; message: string }
  | { ok: false; message: string; fieldErrors?: Record<string, string[]> };

export async function submitOfferAction(
  _prev: OfferActionResult | null,
  formData: FormData,
): Promise<OfferActionResult> {
  if (!localDevAuthEnabled()) {
    return { ok: false, message: "Sign-in is not available in this environment yet." };
  }
  const user = await getCurrentUser();
  if (!user?.businessId) redirect("/login?next=/dashboard/offers");

  const parsed = offerSchema.safeParse({
    title: formData.get("title"),
    description: formData.get("description"),
    townSlug: formData.get("townSlug"),
    expiresAt: formData.get("expiresAt"),
    redemptionHint: formData.get("redemptionHint"),
  });
  if (!parsed.success) {
    return validationFailure(parsed.error, "Check all offer fields.");
  }

  try {
    await createOffer(
      {
        businessId: user.businessId,
        ...parsed.data,
        expiresAt: new Date(parsed.data.expiresAt).toISOString(),
      },
      user,
    );
  } catch (e) {
    return {
      ok: false,
      message: e instanceof Error ? e.message : "Could not save offer.",
    };
  }

  revalidatePath("/dashboard/offers");
  revalidatePath("/admin");
  revalidatePath("/offers");
  return {
    ok: true,
    message: "Offer submitted for approval before it appears publicly.",
  };
}

export async function updateOfferAction(offerId: string, formData: FormData) {
  if (!localDevAuthEnabled()) throw new Error("Forbidden");
  const user = await getCurrentUser();
  if (!user?.businessId) throw new Error("Forbidden");

  const parsed = offerSchema.safeParse({
    title: formData.get("title"),
    description: formData.get("description"),
    townSlug: formData.get("townSlug"),
    expiresAt: formData.get("expiresAt"),
    redemptionHint: formData.get("redemptionHint"),
  });
  if (!parsed.success) return;

  await updateOffer(
    offerId,
    {
      ...parsed.data,
      expiresAt: new Date(parsed.data.expiresAt).toISOString(),
    },
    user,
  );
  revalidatePath("/dashboard/offers");
  revalidatePath("/admin");
  revalidatePath("/offers");
}