import Link from "next/link";
import { redirect } from "next/navigation";
import { SectionShell } from "@/components/layout/section-shell";
import { EventSubmitForm } from "@/components/events/event-submit-form";
import { listAllEvents } from "@/lib/repositories/events";
import { getCurrentUser } from "@/lib/platform/session";
import { formatTownLabel } from "@/lib/format/town";
import { cotswoldsTowns } from "@/lib/navigation";

export const metadata = { title: "Your events" };

export default async function DashboardEventsPage() {
  const user = await getCurrentUser();
  if (!user?.businessId) redirect("/login?next=/dashboard/events");

  const events = (await listAllEvents()).filter((e) => e.businessId === user.businessId);

  return (
    <SectionShell
      title="Events"
      description="Submit events for moderation before they appear on What's On."
    >
      <Link href="/dashboard" className="text-sm text-primary hover:underline">
        ← Dashboard
      </Link>
      <div className="mt-8 grid gap-10 lg:grid-cols-2">
        <EventSubmitForm towns={[...cotswoldsTowns]} />
        <section className="space-y-4">
          <h2 className="font-heading text-lg font-semibold">Your submissions</h2>
          {events.length === 0 ? (
            <p className="text-sm text-muted-foreground">No events yet.</p>
          ) : (
            <ul className="space-y-3 text-sm">
              {events.map((e) => (
                <li key={e.id} className="rounded-xl border p-4">
                  <p className="font-medium">{e.title}</p>
                  <p className="text-muted-foreground">
                    {formatTownLabel(e.townSlug)} ·{" "}
                    {new Date(e.startsAt).toLocaleString("en-GB")} ·{" "}
                    <span className="capitalize">{e.status}</span>
                  </p>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </SectionShell>
  );
}