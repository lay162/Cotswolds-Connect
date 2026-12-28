import Link from "next/link";
import { redirect } from "next/navigation";
import { SectionShell } from "@/components/layout/section-shell";
import { EventSubmitForm } from "@/components/events/event-submit-form";
import { listEventsForBusiness } from "@/lib/repositories/events";
import { getCurrentUser } from "@/lib/platform/session";
import { formatTownLabel } from "@/lib/format/town";
import { cotswoldsTowns } from "@/lib/navigation";

export const metadata = { title: "Your events" };

export default async function DashboardEventsPage() {
  const user = await getCurrentUser();
  if (!user?.businessId) redirect("/login?next=/dashboard/events");

  const events = await listEventsForBusiness(user.businessId);

  const groups = {
    pending: events.filter((e) => e.status === "pending"),
    approved: events.filter((e) => e.status === "approved"),
    rejected: events.filter((e) => e.status === "rejected"),
    expired: events.filter((e) => e.status === "expired"),
  };

  return (
    <SectionShell
      title="Events"
      description="Submit events for moderation before they appear on What's On."
    >
      <div className="mb-6 flex flex-wrap gap-4 text-sm">
        <Link href="/dashboard" className="text-primary hover:underline">
          ← Dashboard
        </Link>
        <Link href="/dashboard/offers" className="text-muted-foreground hover:underline">
          Offers
        </Link>
      </div>
      <div className="mt-4 grid gap-10 lg:grid-cols-2">
        <EventSubmitForm towns={[...cotswoldsTowns]} />
        <section className="space-y-6 text-sm">
          {(
            [
              ["Pending review", groups.pending],
              ["Approved / live", groups.approved],
              ["Rejected", groups.rejected],
              ["Expired", groups.expired],
            ] as const
          ).map(([label, items]) => (
            <div key={label}>
              <h2 className="font-heading text-lg font-semibold">
                {label} ({items.length})
              </h2>
              {items.length === 0 ? (
                <p className="mt-2 text-muted-foreground">None</p>
              ) : (
                <ul className="mt-3 space-y-3">
                  {items.map((e) => (
                    <li key={e.id} className="rounded-xl border p-4">
                      <p className="font-medium">{e.title}</p>
                      <p className="text-muted-foreground">
                        {formatTownLabel(e.townSlug)} ·{" "}
                        {new Date(e.startsAt).toLocaleString("en-GB")} ·{" "}
                        <span className="capitalize">{e.status}</span>
                      </p>
                      {e.rejectedReason && (
                        <p className="mt-1 text-destructive">{e.rejectedReason}</p>
                      )}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          ))}
        </section>
      </div>
    </SectionShell>
  );
}