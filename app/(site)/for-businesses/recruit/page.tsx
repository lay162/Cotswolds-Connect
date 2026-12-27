import {
  BusinessInterestForm,
  CallbackForm,
  FoundingApplicationForm,
} from "@/components/acquisition/business-forms";
import { PlanComparison } from "@/components/acquisition/plan-comparison";
import { LinkButton } from "@/components/ui/link-button";
import {
  listCategories,
  listMembershipPlans,
  listTowns,
} from "@/lib/data/catalog";
import { isSupabaseConfigured } from "@/lib/supabase/env";

export const metadata = {
  title: "Business recruitment",
  description:
    "Join the Cotswolds Connect marketplace — compare memberships, register interest, and apply for founding business status.",
};

export default async function BusinessRecruitPage() {
  const [plans, towns, categories] = await Promise.all([
    listMembershipPlans(),
    listTowns(),
    listCategories(),
  ]);
  const townOptions = towns.map((t) => ({ id: t.id, label: t.name }));

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="max-w-3xl">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">
          Business acquisition
        </p>
        <h1 className="mt-2 font-heading text-4xl font-semibold tracking-tight">
          Grow with a local community marketplace
        </h1>
        <p className="mt-4 text-lg text-muted-foreground">
          Cotswolds Connect is more than a directory — residents, enquiries,
          offers, and editorial tools in one premium platform. Membership prices
          are admin-configurable and{" "}
          <strong>not charged until subscriptions are tested</strong> (Stage 4).
        </p>
        {!isSupabaseConfigured() && (
          <p className="mt-4 rounded-lg border border-dashed bg-muted/50 px-4 py-3 text-sm text-muted-foreground">
            Database preview mode: forms validate but need Supabase environment
            variables to persist submissions.
          </p>
        )}
      </div>

      <section className="mt-12">
        <h2 className="font-heading text-2xl font-semibold">Why join?</h2>
        <ul className="mt-4 grid gap-3 sm:grid-cols-2 text-sm text-muted-foreground">
          <li>• Verified profile in a trusted local marketplace</li>
          <li>• Genuine service enquiries with consent and audit trails (Stage 3)</li>
          <li>• Offers, events, and future campaign analytics</li>
          <li>• Founding programme with introductory terms you approve</li>
        </ul>
      </section>

      <section className="mt-14">
        <h2 className="font-heading text-2xl font-semibold">Membership plans</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          Prices shown from admin settings — null prices mean we have not published
          validated rates yet. See exactly what each tier includes below.
        </p>
        <section className="mt-6">
          <PlanComparison plans={plans} />
        </section>
      </section>

      <section className="mt-14 rounded-2xl border bg-muted/40 p-6">
        <h2 className="font-heading text-xl font-semibold">Founding business programme</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          Up to <strong>50 founding businesses</strong> across the entire Cotswolds
          during a <strong>90-day recruitment window</strong>. Preferential pricing is
          protected for <strong>12 months</strong> after you accept membership terms.
          Administrators approve each founder — no automatic payments.
        </p>
      </section>

      <div className="mt-14 grid gap-8 lg:grid-cols-2">
        <BusinessInterestForm towns={townOptions} categories={categories} />
        <div className="space-y-8">
          <CallbackForm />
        </div>
      </div>

      <section className="mt-12">
        <FoundingApplicationForm towns={townOptions} />
      </section>

      <p className="mt-10 text-center text-sm text-muted-foreground">
        Residents joining the community?{" "}
        <LinkButton href="/join" variant="link" className="px-0">
          Register here
        </LinkButton>
      </p>
    </div>
  );
}