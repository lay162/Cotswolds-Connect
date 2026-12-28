import Link from "next/link";
import { SectionShell } from "@/components/layout/section-shell";
import { formatTownLabel } from "@/lib/format/town";
import { listCategories } from "@/lib/repositories/businesses";
import { listLeadsForBusiness } from "@/lib/repositories/leads";
import { getCurrentUser } from "@/lib/platform/session";
import { EmptyState } from "@/components/shared/empty-state";
import { LeadStatusForm } from "@/components/dashboard/lead-status-form";

export const metadata = { title: "Leads" };

export default async function DashboardLeadsPage() {
  const user = await getCurrentUser();
  const businessId = user?.businessId;
  const leads = businessId ? await listLeadsForBusiness(businessId) : [];
  const categories = await listCategories();

  return (
    <SectionShell
      title="Lead inbox"
      description="Enquiries matched to your membership and service categories."
    >
      <p className="mb-6 text-sm">
        <Link href="/dashboard" className="text-primary hover:underline">
          ← Dashboard
        </Link>
      </p>
      {!businessId ? (
        <p className="text-muted-foreground">No business linked to this account.</p>
      ) : leads.length === 0 ? (
        <EmptyState
          title="No leads yet"
          description="When residents request services you are eligible for, enquiries appear here."
        />
      ) : (
        <ul className="space-y-4">
          {leads.map((lead) => (
            <li key={lead.id} className="rounded-2xl border bg-card p-5 text-sm">
              <p className="font-medium">{lead.contactName}</p>
              <p className="text-muted-foreground">
                {lead.contactEmail}
                {lead.contactPhone ? ` · ${lead.contactPhone}` : ""}
              </p>
              <p className="mt-2">
                {categories.find((c) => c.slug === lead.serviceCategorySlug)?.name ??
                  lead.serviceCategorySlug}{" "}
                · {formatTownLabel(lead.townSlug)}
              </p>
              <p className="mt-3 whitespace-pre-wrap">{lead.description}</p>
              <LeadStatusForm leadId={lead.id} currentStatus={lead.status} />
              <details className="mt-3 text-xs text-muted-foreground">
                <summary>Enquiry history</summary>
                <ul className="mt-2 space-y-1">
                  {lead.audit.map((a, i) => (
                    <li key={i}>
                      {new Date(a.at).toLocaleString("en-GB")} — {a.action}
                    </li>
                  ))}
                </ul>
              </details>
            </li>
          ))}
        </ul>
      )}
    </SectionShell>
  );
}