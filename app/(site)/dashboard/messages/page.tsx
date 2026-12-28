import { redirect } from "next/navigation";
import { SectionShell } from "@/components/layout/section-shell";
import { ConversationPanel } from "@/components/messages/conversation-panel";
import { getBusinessById } from "@/lib/repositories/businesses";
import { getCurrentUser } from "@/lib/platform/session";
import { listMessagesInThread, listThreadsForUser } from "@/lib/repositories/messages";

export const metadata = { title: "Messages" };

export default async function DashboardMessagesPage({
  searchParams,
}: {
  searchParams: Promise<{ thread?: string }>;
}) {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/dashboard/messages");
  const { thread: threadId } = await searchParams;

  const threads = await listThreadsForUser(user.id);
  const active = threadId ? threads.find((t) => t.id === threadId) : threads[0];
  const messages = active ? await listMessagesInThread(active.id, user.id) : [];

  const bizName = active
    ? (await getBusinessById(active.businessId))?.name ?? "Business"
    : "";

  return (
    <SectionShell title="Messages" description="Resident and business conversations (local dev).">
      <ConversationPanel
        threads={threads}
        active={active}
        messages={messages}
        viewerUserId={user.id}
        counterpartyLabel={active ? `With ${bizName}` : ""}
        backHref="/dashboard"
        backLabel="Dashboard"
        inboxBasePath="/dashboard/messages"
      />
    </SectionShell>
  );
}