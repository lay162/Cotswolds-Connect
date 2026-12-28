"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import {
  messageInboxHrefForUserId,
  replyToThread,
  startThread,
} from "@/lib/repositories/messages";
import { getCurrentUser } from "@/lib/platform/session";
import { localDevAuthEnabled } from "@/lib/platform/runtime";
import { assertSafeServerActionOrigin } from "@/lib/security/server-action-origin";
import { validationFailure } from "@/lib/form/zod-feedback";

const startSchema = z.object({
  businessId: z.string().min(1),
  subject: z.string().trim().min(4).max(160),
  body: z.string().trim().min(4).max(4000),
  leadId: z.string().optional(),
});

export async function startMessageThreadAction(
  _prev: { ok: boolean; message: string; fieldErrors?: Record<string, string[]> } | null,
  formData: FormData,
) {
  await assertSafeServerActionOrigin();
  if (!localDevAuthEnabled()) {
    return { ok: false, message: "Messaging unavailable." };
  }
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  if (user.businessId && user.businessId === String(formData.get("businessId"))) {
    return { ok: false, message: "You cannot message your own business listing." };
  }

  const parsed = startSchema.safeParse({
    businessId: formData.get("businessId"),
    subject: formData.get("subject"),
    body: formData.get("body"),
    leadId: formData.get("leadId") || undefined,
  });
  if (!parsed.success) {
    return validationFailure(parsed.error, "Check message fields.");
  }

  let thread;
  try {
    thread = await startThread({
      residentUserId: user.id,
      ...parsed.data,
    });
  } catch (e) {
    return {
      ok: false,
      message: e instanceof Error ? e.message : "Could not start conversation.",
    };
  }
  revalidatePath("/dashboard/messages");
  revalidatePath("/account/messages");
  redirect(`${messageInboxHrefForUserId(user.id)}?thread=${thread.id}`);
}

export async function replyMessageAction(threadId: string, formData: FormData) {
  await assertSafeServerActionOrigin();
  if (!localDevAuthEnabled()) throw new Error("Forbidden");
  const user = await getCurrentUser();
  if (!user) throw new Error("Unauthorized");
  const body = String(formData.get("body") ?? "").trim();
  if (body.length < 2) return;
  await replyToThread(threadId, user.id, body);
  revalidatePath("/dashboard/messages");
  revalidatePath("/account/messages");
}