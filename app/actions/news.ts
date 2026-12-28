"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { createNewsSubmission } from "@/lib/repositories/news";
import { getCurrentUser } from "@/lib/platform/session";
import { localDevAuthEnabled } from "@/lib/platform/runtime";
import { validationFailure } from "@/lib/form/zod-feedback";

const schema = z.object({
  title: z.string().trim().min(4).max(160),
  excerpt: z.string().trim().min(10).max(400),
  body: z.string().trim().min(40).max(12000),
  category: z.string().trim().min(2).max(60),
  townSlug: z.string().optional(),
  expiresAt: z.string().optional(),
});

export type NewsActionResult =
  | { ok: true; message: string }
  | { ok: false; message: string; fieldErrors?: Record<string, string[]> };

export async function submitNewsAction(
  _prev: NewsActionResult | null,
  formData: FormData,
): Promise<NewsActionResult> {
  if (!localDevAuthEnabled()) {
    return { ok: false, message: "Sign-in required for news submissions." };
  }
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/news/submit");

  const parsed = schema.safeParse({
    title: formData.get("title"),
    excerpt: formData.get("excerpt"),
    body: formData.get("body"),
    category: formData.get("category"),
    townSlug: formData.get("townSlug") || undefined,
    expiresAt: formData.get("expiresAt") || undefined,
  });
  if (!parsed.success) {
    return validationFailure(parsed.error, "Check title, excerpt, and body length.");
  }

  await createNewsSubmission({
    ...parsed.data,
    authorUserId: user.id,
    authorName: user.displayName,
    expiresAt: parsed.data.expiresAt
      ? new Date(parsed.data.expiresAt).toISOString()
      : undefined,
  });
  revalidatePath("/admin");
  revalidatePath("/news");
  return {
    ok: true,
    message: "Article submitted for editorial review (pending).",
  };
}