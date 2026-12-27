"use server";

import { revalidatePath } from "next/cache";
import {
  approveBusinessApplication,
  rejectBusinessApplication,
  setBusinessApplicationStatus,
} from "@/lib/repositories/admin";
import { setEventStatus } from "@/lib/repositories/events";
import { updateMembershipPlanPrice } from "@/lib/repositories/membership";
import { canAccessAdmin, canModerate, getCurrentUser } from "@/lib/platform/session";
import { localDevAuthEnabled } from "@/lib/platform/runtime";
import type { MembershipCode } from "@/lib/platform/local/types";

async function assertAdmin() {
  if (!localDevAuthEnabled()) throw new Error("Forbidden");
  const user = await getCurrentUser();
  if (!user || !canAccessAdmin(user.role)) throw new Error("Forbidden");
  return user;
}

async function assertModerator() {
  if (!localDevAuthEnabled()) throw new Error("Forbidden");
  const user = await getCurrentUser();
  if (!user || !canModerate(user.role)) throw new Error("Forbidden");
  return user;
}

export async function approveBusinessAppAction(applicationId: string) {
  const user = await assertAdmin();
  await approveBusinessApplication(applicationId, user.id);
  revalidatePath("/admin");
}

export async function rejectBusinessAppAction(applicationId: string) {
  const user = await assertAdmin();
  await rejectBusinessApplication(applicationId, user.id);
  revalidatePath("/admin");
}

export async function approveEventAction(eventId: string) {
  const user = await assertModerator();
  await setEventStatus(eventId, "approved", user.id);
  revalidatePath("/admin");
  revalidatePath("/whats-on");
}

export async function rejectEventAction(eventId: string) {
  const user = await assertModerator();
  await setEventStatus(eventId, "pending", user.id);
  revalidatePath("/admin");
}

export async function updatePlanPriceAction(code: string, formData: FormData) {
  const user = await assertAdmin();
  const pence = Number(formData.get("pence"));
  if (!Number.isFinite(pence) || pence < 0) return;
  await updateMembershipPlanPrice(code as MembershipCode, pence, user.id);
  revalidatePath("/admin");
}