import Link from "next/link";
import { redirect } from "next/navigation";
import { SectionShell } from "@/components/layout/section-shell";
import { NotificationPreferencesForm } from "@/components/account/notification-preferences-form";
import {
  markAllNotificationsReadAction,
  markNotificationReadAction,
} from "@/app/actions/notifications";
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
  const unread = notes.filter((n) => !n.readAt).length;

  return (
    <SectionShell
      title="Notifications"
      description="In-app alerts for messages, enquiries, jobs, reviews, founding outcomes, and more."
    >
      <div className="flex flex-wrap items-center justify-between gap-4">
        <Link href="/account" className="text-sm text-primary hover:underline">
          ← Account
        </Link>
        {unread > 0 && (
          <form action={markAllNotificationsReadAction}>
            <Button type="submit" size="sm" variant="outline">
              Mark all read ({unread})
            </Button>
          </form>
        )}
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_1fr]">
        <NotificationPreferencesForm preferences={user.notificationPreferences} />
        <ul className="space-y-3 text-sm">
          {notes.length === 0 ? (
            <li className="text-muted-foreground">No notifications yet.</li>
          ) : (
            notes.map((n) => (
              <li
                key={n.id}
                className={`rounded-xl border p-4 ${n.readAt ? "opacity-70" : "border-primary/20"}`}
              >
                <p className="font-medium">{n.title}</p>
                <p className="text-muted-foreground">{n.body}</p>
                <p className="mt-1 text-xs capitalize text-muted-foreground">{n.category}</p>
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
      </div>
    </SectionShell>
  );
}