"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { createEvent, getEventById, updateEvent } from "@/lib/repositories/events";
import { getCurrentUser } from "@/lib/platform/session";
import { localDevAuthEnabled } from "@/lib/platform/runtime";
import { validationFailure } from "@/lib/form/zod-feedback";

const eventSchema = z.object({
  title: z.string().trim().min(4).max(160),
  description: z.string().trim().min(10).max(4000),
  townSlug: z.string().min(1),
  venue: z.string().trim().max(200).optional(),
  startsAt: z.string().min(1),
});

export type EventActionResult =
  | { ok: true; message: string }
  | { ok: false; message: string; fieldErrors?: Record<string, string[]> };

export async function submitEventAction(
  _prev: EventActionResult | null,
  formData: FormData,
): Promise<EventActionResult> {
  if (!localDevAuthEnabled()) {
    return { ok: false, message: "Sign-in is not available in this environment yet." };
  }
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/dashboard/events");

  const parsed = eventSchema.safeParse({
    title: formData.get("title"),
    description: formData.get("description"),
    townSlug: formData.get("townSlug"),
    venue: formData.get("venue") || undefined,
    startsAt: formData.get("startsAt"),
  });
  if (!parsed.success) {
    return validationFailure(parsed.error, "Check all event fields.");
  }

  await createEvent({
    ...parsed.data,
    businessId: user.businessId,
    submittedByUserId: user.id,
  });
  revalidatePath("/dashboard/events");
  revalidatePath("/admin");
  revalidatePath("/whats-on");
  return {
    ok: true,
    message: "Event saved and sent for moderation before it appears publicly.",
  };
}

export async function updateEventAction(eventId: string, formData: FormData) {
  if (!localDevAuthEnabled()) throw new Error("Forbidden");
  const user = await getCurrentUser();
  if (!user?.businessId) throw new Error("Forbidden");

  const parsed = eventSchema.safeParse({
    title: formData.get("title"),
    description: formData.get("description"),
    townSlug: formData.get("townSlug"),
    venue: formData.get("venue") || undefined,
    startsAt: formData.get("startsAt"),
  });
  if (!parsed.success) return;

  const existing = await getEventById(eventId);
  if (!existing?.businessId || existing.businessId !== user.businessId) {
    throw new Error("Forbidden");
  }

  await updateEvent(eventId, parsed.data, user.id);
  revalidatePath("/dashboard/events");
  revalidatePath("/admin");
}