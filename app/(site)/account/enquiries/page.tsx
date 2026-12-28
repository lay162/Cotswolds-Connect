import Link from "next/link";
import { redirect } from "next/navigation";
import { SectionShell } from "@/components/layout/section-shell";
import { formatTownLabel } from "@/lib/format/town";
import { getBusinessById, listCategories } from "@/lib/repositories/businesses";
import { listLeadsForResident } from "@/lib/repositories/leads";
import { getCurrentUser } from "@/lib/platform/session";
import { localDevAuthEnabled } from "@/lib/platform/runtime";

export const metadata = { title: "Your enquiries" };

export default async function AccountEnquiriesPage() {
  if (!localDevAuthEnabled()) redirect("/account");
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/account/enquiries");

  const [leads, categories] = await Promise.all([
    listLeadsForResident(user.id),
    listCategories(),
  ]);

  const enriched = await Promise.all(
    leads.map(async (lead) => {
      const businesses = await Promise.all(
        lead.assignedBusinessIds.map((id) => getBusinessById(id)),
      );
      return { lead, businesses: businesses.filter(Boolean) };
    }),
  );

  return (
    <SectionShell
      title="Your service enquiries"
      description="Track enquiries you submitted while signed in."
    >
      <Link href="/account" className="text-sm text-primary hover:underline">
        ← Account
      </Link>
      <ul className="mt-8 space-y-4 text-sm">
        {enriched.length === 0 ? (
          <li className="text-muted-foreground">
            No linked enquiries yet. Submit a request from{" "}
            <Link href="/services/request" className="text-primary underline">
              Request a service
            </Link>{" "}
            while signed in to track it here.
          </li>
        ) : (
          enriched.map(({ lead, businesses }) => {
            const cat = categories.find((c) => c.slug === lead.serviceCategorySlug)?.name;
            return (
              <li key={lead.id} className="rounded-xl border bg-card p-4">
                <p className="font-medium">{cat ?? lead.serviceCategorySlug}</p>
                <p className="text-muted-foreground">
                  {formatTownLabel(lead.townSlug)} · Status:{" "}
                  <span className="capitalize">{lead.status.replace("_", " ")}</span>
                </p>
                <p className="mt-2 whitespace-pre-wrap">{lead.description}</p>
                {businesses.length > 0 && (
                  <p className="mt-3 text-muted-foreground">
                    Matched businesses: {businesses.map((b) => b!.name).join(", ")}
                  </p>
                )}
                {lead.audit.length > 1 && (
                  <p className="mt-2 text-xs text-muted-foreground">
                    Latest update: {lead.audit[lead.audit.length - 1]?.action}
                  </p>
                )}
              </li>
            );
          })
        )}
      </ul>
    </SectionShell>
  );
}