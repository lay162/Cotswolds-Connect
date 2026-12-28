import Link from "next/link";
import { SectionShell } from "@/components/layout/section-shell";
import { AdminSubnav } from "@/components/admin/admin-subnav";
import { computePlatformAnalytics } from "@/lib/admin/analytics";
import { formatTownLabel } from "@/lib/format/town";
import { canAccessAnalytics, getCurrentUser } from "@/lib/platform/session";
import { requireAccess, requireSignedIn } from "@/lib/security/route-guard";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

export const metadata = { title: "Platform analytics" };

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

function param(v: string | string[] | undefined): string {
  if (Array.isArray(v)) return v[0] ?? "";
  return v ?? "";
}

export default async function AdminAnalyticsPage({ searchParams }: Props) {
  const user = requireSignedIn(await getCurrentUser(), "/admin/analytics");
  requireAccess(user, canAccessAnalytics(user.role), {
    nextPath: "/admin/analytics",
    reason: "analytics",
  });

  const sp = await searchParams;
  const from = param(sp.from);
  const to = param(sp.to);
  const range = {
    from: from ? `${from}T00:00:00.000Z` : undefined,
    to: to ? `${to}T23:59:59.999Z` : undefined,
  };
  const stats = await computePlatformAnalytics(user, range);

  return (
    <SectionShell
      title="Platform analytics"
      description="Aggregated activity from the local JSON store — no personal contact details."
    >
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <AdminSubnav user={user} />
        <Link href="/admin" className="text-sm text-primary hover:underline">
          ← Admin hub
        </Link>
      </div>

      <form method="get" className="mb-8 flex flex-wrap items-end gap-3 rounded-2xl border bg-card p-4">
        <label className="text-sm">
          From
          <Input name="from" type="date" defaultValue={from} className="mt-1" />
        </label>
        <label className="text-sm">
          To
          <Input name="to" type="date" defaultValue={to} className="mt-1" />
        </label>
        <Button type="submit">Apply range</Button>
      </form>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Residents" value={stats.residents} />
        <StatCard label="Businesses" value={stats.businesses} />
        <StatCard label="Business owners" value={stats.businessOwners} />
        <StatCard label="Enquiries (in range)" value={stats.enquiries.inRange} />
        <StatCard label="Active jobs" value={stats.jobs.active} />
        <StatCard label="Published jobs" value={stats.jobs.published} />
        <StatCard label="Events live" value={stats.eventsPublished} />
        <StatCard label="Offers live" value={stats.offersPublished} />
        <StatCard label="Community posts" value={stats.communityPosts} />
        <StatCard label="Reviews published" value={stats.reviews.published} />
        <StatCard label="Founding slots used" value={stats.founding.slotsUsed} />
        <StatCard label="Founding slots remaining" value={stats.founding.slotsMax - stats.founding.slotsUsed} />
      </div>

      <section className="mt-10">
        <h2 className="font-heading text-lg font-semibold">Verification badges</h2>
        <ul className="mt-3 grid gap-2 text-sm sm:grid-cols-3">
          <li>Verified business: {stats.verifiedBadges.business}</li>
          <li>Verified owner: {stats.verifiedBadges.owner}</li>
          <li>Insurance verified: {stats.verifiedBadges.insurance}</li>
        </ul>
      </section>

      <section className="mt-10">
        <h2 className="font-heading text-lg font-semibold">New registrations by month</h2>
        <ul className="mt-3 space-y-1 text-sm">
          {stats.registrationsByMonth.length === 0 ? (
            <li className="text-muted-foreground">No registrations in this range.</li>
          ) : (
            stats.registrationsByMonth.map((r) => (
              <li key={r.month}>
                {r.month}: {r.count}
              </li>
            ))
          )}
        </ul>
      </section>

      <section className="mt-10">
        <h2 className="font-heading text-lg font-semibold">Activity by settlement</h2>
        <ul className="mt-3 space-y-1 text-sm">
          {stats.topSettlements.map((s) => (
            <li key={s.townSlug}>
              {formatTownLabel(s.townSlug)} — {s.enquiries} enquiries, {s.businesses} businesses
            </li>
          ))}
        </ul>
      </section>
    </SectionShell>
  );
}

function StatCard({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-2xl border bg-card p-4">
      <p className="text-xs uppercase tracking-wide text-muted-foreground">{label}</p>
      <p className="mt-1 font-heading text-2xl font-semibold">{value}</p>
    </div>
  );
}