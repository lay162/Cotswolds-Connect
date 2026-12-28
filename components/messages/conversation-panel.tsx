import Link from "next/link";
import { replyMessageAction } from "@/app/actions/messages";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { PlatformMessage, PlatformMessageThread } from "@/lib/platform/local/types";

export function ConversationPanel({
  threads,
  active,
  messages,
  viewerUserId,
  counterpartyLabel,
  backHref,
  backLabel,
  inboxBasePath,
}: {
  threads: PlatformMessageThread[];
  active: PlatformMessageThread | undefined;
  messages: PlatformMessage[];
  viewerUserId: string;
  counterpartyLabel: string;
  backHref: string;
  backLabel: string;
  inboxBasePath: string;
}) {
  return (
    <>
      <Link href={backHref} className="text-sm text-primary hover:underline">
        ← {backLabel}
      </Link>
      <div className="mt-8 grid gap-8 lg:grid-cols-[240px_1fr]">
        <nav className="space-y-2 text-sm">
          {threads.length === 0 ? (
            <p className="text-muted-foreground">No conversations yet.</p>
          ) : (
            threads.map((t) => (
              <Link
                key={t.id}
                href={`${inboxBasePath}?thread=${t.id}`}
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
              <p className="text-sm text-muted-foreground">{counterpartyLabel}</p>
              <ul className="mt-4 space-y-3 text-sm">
                {messages.map((m) => (
                  <li
                    key={m.id}
                    className={`rounded-xl border p-3 ${m.senderUserId === viewerUserId ? "bg-muted/40" : ""}`}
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
    </>
  );
}