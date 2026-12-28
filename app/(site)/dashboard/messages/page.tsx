import Link from "next/link";
import { redirect } from "next/navigation";
import { SectionShell } from "@/components/layout/section-shell";
import { replyMessageAction } from "@/app/actions/messages";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { getCurrentUser } from "@/lib/platform/session";
import { listMessagesInThread, listThreadsForUser } from "@/lib/repositories/messages";
import { getBusinessById } from "@/lib/repositories/businesses";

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

  return (
    <SectionShell title="Messages" description="Resident and business conversations (local dev).">
      <Link href="/dashboard" className="text-sm text-primary hover:underline">
        ← Dashboard
      </Link>
      <div className="mt-8 grid gap-8 lg:grid-cols-[240px_1fr]">
        <nav className="space-y-2 text-sm">
          {threads.length === 0 ? (
            <p className="text-muted-foreground">No conversations yet.</p>
          ) : (
            threads.map((t) => (
              <Link
                key={t.id}
                href={`/dashboard/messages?thread=${t.id}`}
                className={`block rounded-lg border px-3 py-2 ${active?.id === t.id ? "bg-muted" : ""}`}
              >
                {t.subject}
              </Link>
            ))
          )}
        </nav>
        <div>
          {active ? (
            <>
              <p className="text-sm text-muted-foreground">
                With{" "}
                {(await getBusinessById(active.businessId))?.name ?? active.businessId}
              </p>
              <ul className="mt-4 space-y-3 text-sm">
                {messages.map((m) => (
                  <li
                    key={m.id}
                    className={`rounded-xl border p-3 ${m.senderUserId === user.id ? "bg-muted/40" : ""}`}
                  >
                    {m.body}
                  </li>
                ))}
              </ul>
              <form
                action={replyMessageAction.bind(null, active.id)}
                className="mt-4 flex gap-2"
              >
                <Input name="body" required placeholder="Reply…" className="flex-1" />
                <Button type="submit" size="sm">
                  Send
                </Button>
              </form>
            </>
          ) : (
            <p className="text-sm text-muted-foreground">Select a conversation.</p>
          )}
        </div>
      </div>
    </SectionShell>
  );
}