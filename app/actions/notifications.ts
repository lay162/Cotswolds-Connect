"use server";

import { revalidatePath } from "next/cache";
import { markNotificationRead } from "@/lib/repositories/notifications";
import { getCurrentUser } from "@/lib/platform/session";
import { localDevAuthEnabled } from "@/lib/platform/runtime";

export async function markNotificationReadAction(notificationId: string) {
  if (!localDevAuthEnabled()) return;
  const user = await getCurrentUser();
  if (!user) return;
  await markNotificationRead(notificationId, user.id);
  revalidatePath("/account/notifications");
}