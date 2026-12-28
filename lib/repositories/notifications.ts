import { logAudit, readLocalStore, updateLocalStore } from "@/lib/platform/local/store";
import type { NotificationCategory, PlatformNotification } from "@/lib/platform/local/types";
import type { NotificationPreferenceKey } from "@/lib/platform/local/types";
import { usesLocalDatabase } from "@/lib/platform/runtime";
import { isNotificationPreferenceEnabled } from "@/lib/repositories/notification-preferences";

export async function listNotificationsForUser(
  userId: string,
): Promise<PlatformNotification[]> {
  if (!usesLocalDatabase()) return [];
  return readLocalStore()
    .notifications.filter((n) => n.userId === userId)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function createNotification(input: {
  userId: string;
  title: string;
  body: string;
  href?: string;
  category: NotificationCategory;
  preferenceKey?: NotificationPreferenceKey;
}): Promise<PlatformNotification | null> {
  if (!usesLocalDatabase()) throw new Error("Supabase not implemented");
  const user = readLocalStore().users.find((u) => u.id === input.userId);
  if (input.preferenceKey && !isNotificationPreferenceEnabled(user, input.preferenceKey)) {
    return null;
  }

  const note: PlatformNotification = {
    id: `ntf-${Date.now()}`,
    userId: input.userId,
    title: input.title,
    body: input.body,
    href: input.href,
    category: input.category,
    createdAt: new Date().toISOString(),
  };
  await updateLocalStore((s) => {
    s.notifications.unshift(note);
    if (s.notifications.length > 200) s.notifications.length = 200;
  });
  return note;
}

export async function markNotificationRead(
  notificationId: string,
  userId: string,
): Promise<void> {
  if (!usesLocalDatabase()) return;
  await updateLocalStore((s) => {
    const n = s.notifications.find((x) => x.id === notificationId && x.userId === userId);
    if (n) n.readAt = new Date().toISOString();
  });
}

export async function markAllNotificationsRead(userId: string): Promise<void> {
  if (!usesLocalDatabase()) return;
  const now = new Date().toISOString();
  await updateLocalStore((s) => {
    for (const n of s.notifications) {
      if (n.userId === userId && !n.readAt) n.readAt = now;
    }
  });
  await logAudit({
    actorUserId: userId,
    action: "notifications_mark_all_read",
    entity: "user",
    entityId: userId,
  });
}