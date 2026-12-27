import { SectionShell } from "@/components/layout/section-shell";

export const metadata = { title: "Membership terms" };

export default function MembershipTermsPage() {
  return (
    <SectionShell
      title="Membership terms"
      description="Placeholder commercial terms for businesses joining Cotswolds Connect."
    >
      <div className="max-w-3xl space-y-4 text-sm leading-relaxed text-muted-foreground">
        <p>
          Membership plans, fees, and features are configured by administrators and confirmed at
          checkout or by written agreement. Fees are quoted in GBP and may be subject to VAT where
          applicable. Subscriptions renew according to the plan selected unless cancelled in line
          with the cancellation policy shown at purchase.
        </p>
        <p>
          Members must provide accurate business information, honour published offers, and respond
          to allocated leads in a professional manner. We may verify listings and suspend accounts
          for misuse. These terms sit alongside the website terms of use and any plan-specific
          schedule (placeholder).
        </p>
      </div>
    </SectionShell>
  );
}