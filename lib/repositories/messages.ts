import { logAudit, readLocalStore, updateLocalStore } from "@/lib/platform/local/store";
import type { PlatformMessage, PlatformMessageThread } from "@/lib/platform/local/types";
import { usesLocalDatabase } from "@/lib/platform/runtime";
import { createNotification } from "@/lib/repositories/notifications";
import { getUserById } from "@/lib/repositories/users";

export function messageInboxHrefForUserId(userId: string): string {
  const user = getUserById(userId);
  if (user?.role === "business_owner" && user.businessId) {
    return "/dashboard/messages";
  }
  return "/account/messages";
}

export async function listThreadsForUser(userId: string): Promise<PlatformMessageThread[]> {
  if (!usesLocalDatabase()) return [];
  return readLocalStore()
    .messageThreads.filter(
      (t) => t.residentUserId === userId || userIsBusinessOwner(userId, t.businessId),
    )
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
}

function userIsBusinessOwner(userId: string, businessId: string): boolean {
  const store = readLocalStore();
  const biz = store.businesses.find((b) => b.id === businessId);
  return biz?.ownerUserId === userId;
}

export async function listMessagesInThread(
  threadId: string,
  viewerUserId: string,
): Promise<PlatformMessage[]> {
  if (!usesLocalDatabase()) return [];
  const store = readLocalStore();
  const thread = store.messageThreads.find((t) => t.id === threadId);
  if (!thread) return [];
  const allowed =
    thread.residentUserId === viewerUserId ||
    userIsBusinessOwner(viewerUserId, thread.businessId);
  if (!allowed) throw new Error("Forbidden");
  return store.messages
    .filter((m) => m.threadId === threadId)
    .sort((a, b) => a.createdAt.localeCompare(b.createdAt));
}

export async function startThread(input: {
  residentUserId: string;
  businessId: string;
  subject: string;
  body: string;
  leadId?: string;
}): Promise<PlatformMessageThread> {
  if (!usesLocalDatabase()) throw new Error("Supabase not implemented");
  const store = readLocalStore();
  const biz = store.businesses.find((b) => b.id === input.businessId);
  if (!biz?.ownerUserId) throw new Error("Business is not message-enabled yet");
  const now = new Date().toISOString();
  const thread: PlatformMessageThread = {
    id: `mth-${Date.now()}`,
    businessId: input.businessId,
    residentUserId: input.residentUserId,
    leadId: input.leadId,
    subject: input.subject,
    status: "open",
    createdAt: now,
    updatedAt: now,
  };
  const msg: PlatformMessage = {
    id: `msg-${Date.now()}`,
    threadId: thread.id,
    senderUserId: input.residentUserId,
    body: input.body,
    createdAt: now,
  };
  await updateLocalStore((s) => {
    s.messageThreads.unshift(thread);
    s.messages.push(msg);
  });
  await createNotification({
    userId: biz.ownerUserId,
    title: "New message",
    body: input.subject,
    href: messageInboxHrefForUserId(biz.ownerUserId),
    category: "message",
    preferenceKey: "messages",
  });
  await logAudit({
    actorUserId: input.residentUserId,
    action: "message_thread_started",
    entity: "message_thread",
    entityId: thread.id,
  });
  return thread;
}

export async function replyToThread(
  threadId: string,
  senderUserId: string,
  body: string,
): Promise<void> {
  if (!usesLocalDatabase()) return;
  const store = readLocalStore();
  const thread = store.messageThreads.find((t) => t.id === threadId);
  if (!thread || thread.status === "closed") throw new Error("Thread not available");
  const allowed =
    thread.residentUserId === senderUserId ||
    userIsBusinessOwner(senderUserId, thread.businessId);
  if (!allowed) throw new Error("Forbidden");
  const now = new Date().toISOString();
  const msg: PlatformMessage = {
    id: `msg-${Date.now()}`,
    threadId,
    senderUserId,
    body,
    createdAt: now,
  };
  await updateLocalStore((s) => {
    s.messages.push(msg);
    const t = s.messageThreads.find((x) => x.id === threadId);
    if (t) t.updatedAt = now;
  });
  const recipient =
    thread.residentUserId === senderUserId
      ? store.businesses.find((b) => b.id === thread.businessId)?.ownerUserId
      : thread.residentUserId;
  if (recipient) {
    await createNotification({
      userId: recipient,
      title: "New reply",
      body: thread.subject,
      href: `${messageInboxHrefForUserId(recipient)}?thread=${threadId}`,
      category: "message",
      preferenceKey: "messages",
    });
  }
}