import { readLocalStore, updateLocalStore } from "@/lib/platform/local/store";
import type { NotificationCategory, PlatformNotification } from "@/lib/platform/local/types";
import { usesLocalDatabase } from "@/lib/platform/runtime";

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
}): Promise<PlatformNotification> {
  if (!usesLocalDatabase()) throw new Error("Supabase not implemented");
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