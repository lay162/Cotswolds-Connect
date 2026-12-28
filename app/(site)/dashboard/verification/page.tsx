import { redirect } from "next/navigation";
import { SectionShell } from "@/components/layout/section-shell";
import { VerificationIntakeForm } from "@/components/verification/verification-intake-form";
import { VerificationBadgeExplainer } from "@/components/verification/verification-badges";
import { getCurrentUser } from "@/lib/platform/session";
import { localDevAuthEnabled } from "@/lib/platform/runtime";
import { userOwnsBusiness } from "@/lib/platform/business-ownership";
import { getBusinessById } from "@/lib/repositories/businesses";
import { getVerificationCaseForBusiness } from "@/lib/repositories/verification";

export default async function DashboardVerificationPage() {
  if (!localDevAuthEnabled()) {
    return (
      <SectionShell
        title="Verification"
        description="Automated checks are available in local development."
      >
        <p className="text-muted-foreground text-sm">
          Automated verification runs in local development with the JSON store.
        </p>
      </SectionShell>
    );
  }
  const user = await getCurrentUser();
  if (!user?.businessId) redirect("/dashboard");
  const business = await getBusinessById(user.businessId);
  if (!business || !userOwnsBusiness(user, business)) redirect("/dashboard");

  const verificationCase = await getVerificationCaseForBusiness(business.id);

  return (
    <SectionShell title="Automated verification" description={business.name}>
      <div className="grid gap-8 lg:grid-cols-2">
        <VerificationIntakeForm
          businessId={business.id}
          businessName={business.name}
          categorySlug={business.categorySlugs[0]}
          defaultName={user.displayName}
          defaultEmail={user.email}
          caseId={verificationCase?.id}
        />
        <div className="space-y-6">
          <div className="rounded-2xl border bg-card p-6">
            <h2 className="font-heading text-lg font-semibold mb-3">Check status</h2>
            {verificationCase ? (
              <ul className="space-y-2 text-sm">
                {verificationCase.checks.map((c) => (
                  <li key={c.checkId} className="flex justify-between gap-2 border-b border-border/50 py-2">
                    <span className="font-mono text-xs">{c.checkId}</span>
                    <span className="text-right text-muted-foreground">{c.outcome}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-muted-foreground">No verification case yet.</p>
            )}
          </div>
          <div className="rounded-2xl border bg-card p-6">
            <h2 className="font-heading text-lg font-semibold mb-3">What badges mean</h2>
            <VerificationBadgeExplainer />
          </div>
        </div>
      </div>
    </SectionShell>
  );
}