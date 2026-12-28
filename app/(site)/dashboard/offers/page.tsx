import Link from "next/link";
import { redirect } from "next/navigation";
import { SectionShell } from "@/components/layout/section-shell";
import { OfferEditForm } from "@/components/offers/offer-edit-form";
import { OfferSubmitForm } from "@/components/offers/offer-submit-form";
import { listOffersForBusiness } from "@/lib/repositories/offers";
import { getBusinessById } from "@/lib/repositories/businesses";
import { getCurrentUser } from "@/lib/platform/session";
import { formatTownLabel } from "@/lib/format/town";
import { cotswoldsTowns } from "@/lib/navigation";

export const metadata = { title: "Your offers" };

function statusLabel(status: string) {
  return status.replace("_", " ");
}

export default async function DashboardOffersPage() {
  const user = await getCurrentUser();
  if (!user?.businessId) redirect("/login?next=/dashboard/offers");

  const [business, offers] = await Promise.all([
    getBusinessById(user.businessId),
    listOffersForBusiness(user.businessId),
  ]);

  const groups = {
    pending: offers.filter((o) => o.status === "pending"),
    approved: offers.filter((o) => o.status === "approved"),
    rejected: offers.filter((o) => o.status === "rejected"),
    expired: offers.filter((o) => o.status === "expired"),
  };

  return (
    <SectionShell
      title="Offers & promotions"
      description="Submit member offers for moderation. Approved offers appear until their expiry date."
    >
      <div className="mb-6 flex flex-wrap gap-4 text-sm">
        <Link href="/dashboard" className="text-primary hover:underline">
          ← Dashboard
        </Link>
        <Link href="/dashboard/events" className="text-muted-foreground hover:underline">
          Events
        </Link>
      </div>
      <div className="grid gap-10 lg:grid-cols-2">
        <OfferSubmitForm
          towns={[...cotswoldsTowns]}
          defaultTownSlug={business?.primaryTownSlug}
        />
        <section className="space-y-6 text-sm">
          {(
            [
              ["Pending review", groups.pending],
              ["Live", groups.approved],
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
                  {items.map((o) => (
                    <li key={o.id} className="rounded-xl border p-4">
                      <p className="font-medium">{o.title}</p>
                      <p className="text-muted-foreground">
                        {formatTownLabel(o.townSlug)} · expires{" "}
                        {new Date(o.expiresAt).toLocaleDateString("en-GB")} ·{" "}
                        <span className="capitalize">{statusLabel(o.status)}</span>
                      </p>
                      {o.rejectedReason && (
                        <p className="mt-1 text-destructive">{o.rejectedReason}</p>
                      )}
                      {o.status === "pending" && (
                        <OfferEditForm offer={o} towns={[...cotswoldsTowns]} />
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