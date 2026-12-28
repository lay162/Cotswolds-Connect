import Link from "next/link";
import { redirect } from "next/navigation";
import { SectionShell } from "@/components/layout/section-shell";
import { markNotificationReadAction } from "@/app/actions/notifications";
import { Button } from "@/components/ui/button";
import { getCurrentUser } from "@/lib/platform/session";
import { listNotificationsForUser } from "@/lib/repositories/notifications";
import { localDevAuthEnabled } from "@/lib/platform/runtime";

export const metadata = { title: "Notifications" };

export default async function NotificationsPage() {
  if (!localDevAuthEnabled()) {
    return (
      <SectionShell title="Notifications" description="Available in local development.">
        <Link href="/account" className="text-sm text-primary hover:underline">
          ← Account
        </Link>
      </SectionShell>
    );
  }
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/account/notifications");

  const notes = await listNotificationsForUser(user.id);

  return (
    <SectionShell title="Notifications" description="In-app alerts for leads, messages, and moderation.">
      <Link href="/account" className="text-sm text-primary hover:underline">
        ← Account
      </Link>
      <ul className="mt-8 space-y-3 text-sm">
        {notes.length === 0 ? (
          <li className="text-muted-foreground">No notifications.</li>
        ) : (
          notes.map((n) => (
            <li
              key={n.id}
              className={`rounded-xl border p-4 ${n.readAt ? "opacity-70" : ""}`}
            >
              <p className="font-medium">{n.title}</p>
              <p className="text-muted-foreground">{n.body}</p>
              <div className="mt-2 flex flex-wrap gap-2">
                {n.href && (
                  <Link href={n.href} className="text-primary hover:underline">
                    Open
                  </Link>
                )}
                {!n.readAt && (
                  <form action={markNotificationReadAction.bind(null, n.id)}>
                    <Button type="submit" size="sm" variant="outline">
                      Mark read
                    </Button>
                  </form>
                )}
              </div>
            </li>
          ))
        )}
      </ul>
    </SectionShell>
  );
}