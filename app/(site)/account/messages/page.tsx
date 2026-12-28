import { redirect } from "next/navigation";
import { SectionShell } from "@/components/layout/section-shell";
import { ConversationPanel } from "@/components/messages/conversation-panel";
import { getBusinessById } from "@/lib/repositories/businesses";
import { getCurrentUser } from "@/lib/platform/session";
import { listMessagesInThread, listThreadsForUser } from "@/lib/repositories/messages";
import { localDevAuthEnabled } from "@/lib/platform/runtime";

export const metadata = { title: "Your messages" };

export default async function AccountMessagesPage({
  searchParams,
}: {
  searchParams: Promise<{ thread?: string }>;
}) {
  if (!localDevAuthEnabled()) {
    redirect("/account");
  }
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/account/messages");
  const { thread: threadId } = await searchParams;

  const threads = await listThreadsForUser(user.id);
  const active = threadId ? threads.find((t) => t.id === threadId) : threads[0];
  const messages = active ? await listMessagesInThread(active.id, user.id) : [];

  const bizName = active
    ? (await getBusinessById(active.businessId))?.name ?? "Business"
    : "";

  return (
    <SectionShell
      title="Your messages"
      description="Conversations with local businesses."
    >
      <ConversationPanel
        threads={threads}
        active={active}
        messages={messages}
        viewerUserId={user.id}
        counterpartyLabel={active ? `With ${bizName}` : ""}
        backHref="/account"
        backLabel="Account"
        inboxBasePath="/account/messages"
      />
    </SectionShell>
  );
}