import Link from "next/link";
import { redirect } from "next/navigation";
import { SectionShell } from "@/components/layout/section-shell";
import { getCurrentUser } from "@/lib/platform/session";
import {
  listBusinessApplicationsForUser,
  listBusinessClaimsForUser,
} from "@/lib/repositories/ownership";
import { getBusinessById } from "@/lib/repositories/businesses";

export const metadata = { title: "Your claims & applications" };

export default async function DashboardClaimsPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/dashboard/claims");

  const [claims, applications] = await Promise.all([
    listBusinessClaimsForUser(user.id),
    listBusinessApplicationsForUser(user.id, user.email),
  ]);

  const claimsDetailed = await Promise.all(
    claims.map(async (c) => ({
      claim: c,
      businessName: (await getBusinessById(c.businessId))?.name ?? c.businessId,
    })),
  );

  return (
    <SectionShell
      title="Ownership claims & applications"
      description="Evidence you submitted is visible only to you and platform administrators."
    >
      <Link href="/dashboard" className="text-sm text-primary hover:underline">
        ← Dashboard
      </Link>
      <section className="mt-8 space-y-4">
        <h2 className="font-heading text-lg font-semibold">Claims</h2>
        {claimsDetailed.length === 0 ? (
          <p className="text-sm text-muted-foreground">No claims submitted.</p>
        ) : (
          <ul className="space-y-4 text-sm">
            {claimsDetailed.map(({ claim: c, businessName }) => (
              <li key={c.id} className="rounded-xl border p-4">
                <p className="font-medium">{businessName}</p>
                <p className="text-muted-foreground">Status: {c.status}</p>
                <p className="mt-2 whitespace-pre-wrap">{c.evidenceSummary}</p>
                {c.evidenceUrls.length > 0 && (
                  <ul className="mt-2 list-inside list-disc text-xs">
                    {c.evidenceUrls.map((u) => (
                      <li key={u}>{u}</li>
                    ))}
                  </ul>
                )}
                {c.adminMessage && (
                  <p className="mt-2 text-primary">Admin: {c.adminMessage}</p>
                )}
              </li>
            ))}
          </ul>
        )}
      </section>
      <section className="mt-10 space-y-4">
        <h2 className="font-heading text-lg font-semibold">Join applications</h2>
        {applications.length === 0 ? (
          <p className="text-sm text-muted-foreground">No applications.</p>
        ) : (
          <ul className="space-y-3 text-sm">
            {applications.map((a) => (
              <li key={a.id} className="rounded-xl border p-4">
                <p className="font-medium">{a.businessName}</p>
                <p className="text-muted-foreground">Status: {a.status}</p>
                {a.evidenceSummary && (
                  <p className="mt-2 whitespace-pre-wrap">{a.evidenceSummary}</p>
                )}
                {a.adminMessage && (
                  <p className="mt-2 text-primary">Admin: {a.adminMessage}</p>
                )}
              </li>
            ))}
          </ul>
        )}
      </section>
    </SectionShell>
  );
}