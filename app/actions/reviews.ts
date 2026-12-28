"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { respondToReview, submitReview } from "@/lib/repositories/reviews";
import { getCurrentUser } from "@/lib/platform/session";
import { localDevAuthEnabled } from "@/lib/platform/runtime";
import { validationFailure } from "@/lib/form/zod-feedback";

const reviewSchema = z.object({
  businessId: z.string().min(1),
  rating: z.coerce.number().int().min(1).max(5),
  body: z.string().trim().min(20).max(2000),
});

export async function submitReviewAction(
  _prev: { ok: boolean; message: string } | null,
  formData: FormData,
) {
  if (!localDevAuthEnabled()) {
    return { ok: false, message: "Reviews require local dev sign-in." };
  }
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const parsed = reviewSchema.safeParse({
    businessId: formData.get("businessId"),
    rating: formData.get("rating"),
    body: formData.get("body"),
  });
  if (!parsed.success) {
    return validationFailure(parsed.error, "Check rating and review text.");
  }

  try {
    await submitReview({
      businessId: parsed.data.businessId,
      authorUserId: user.id,
      rating: parsed.data.rating as 1 | 2 | 3 | 4 | 5,
      body: parsed.data.body,
    });
  } catch (e) {
    return { ok: false, message: e instanceof Error ? e.message : "Could not submit review." };
  }
  revalidatePath("/admin");
  return { ok: true, message: "Review submitted for moderation." };
}

export async function businessReviewResponseAction(reviewId: string, formData: FormData) {
  if (!localDevAuthEnabled()) throw new Error("Forbidden");
  const user = await getCurrentUser();
  if (!user) throw new Error("Unauthorized");
  const response = String(formData.get("response") ?? "").trim();
  if (response.length < 4) return;
  await respondToReview(reviewId, user, response);
  revalidatePath(`/business`);
  revalidatePath("/dashboard");
  revalidatePath("/dashboard/reviews");
  revalidatePath("/admin");
}