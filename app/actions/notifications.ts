"use server";

import { revalidatePath } from "next/cache";
import { getCurrentUser } from "@/lib/platform/session";
import { localDevAuthEnabled } from "@/lib/platform/runtime";
import {
  markAllNotificationsRead,
  markNotificationRead,
} from "@/lib/repositories/notifications";
import type { NotificationPreferenceKey } from "@/lib/platform/local/types";
import { NOTIFICATION_PREFERENCE_META } from "@/lib/repositories/notification-preferences";
import { updateNotificationPreferences } from "@/lib/repositories/users";
import { assertSafeServerActionOrigin } from "@/lib/security/server-action-origin";

export async function markNotificationReadAction(notificationId: string) {
  await assertSafeServerActionOrigin();
  if (!localDevAuthEnabled()) return;
  const user = await getCurrentUser();
  if (!user) return;
  await markNotificationRead(notificationId, user.id);
  revalidatePath("/account/notifications");
}

export async function markAllNotificationsReadAction() {
  await assertSafeServerActionOrigin();
  if (!localDevAuthEnabled()) return;
  const user = await getCurrentUser();
  if (!user) return;
  await markAllNotificationsRead(user.id);
  revalidatePath("/account/notifications");
}

export async function updateNotificationPreferencesAction(formData: FormData) {
  await assertSafeServerActionOrigin();
  if (!localDevAuthEnabled()) return;
  const user = await getCurrentUser();
  if (!user) return;

  const preferences: Partial<Record<NotificationPreferenceKey, boolean>> = {};
  for (const meta of NOTIFICATION_PREFERENCE_META) {
    preferences[meta.key] = formData.get(`pref_${meta.key}`) === "on";
  }
  await updateNotificationPreferences(user.id, user.id, preferences);
  revalidatePath("/account/notifications");
  revalidatePath("/account");
}