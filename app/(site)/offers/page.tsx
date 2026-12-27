import Link from "next/link";
import { SectionShell } from "@/components/layout/section-shell";
import { SampleBadge } from "@/components/shared/sample-badge";
import { EmptyState } from "@/components/shared/empty-state";
import { Badge } from "@/components/ui/badge";
import { listOffers } from "@/lib/repositories";
import { formatTownLabel } from "@/lib/format/town";

export const metadata = { title: "Local Offers" };

export default async function OffersPage() {
  const offers = await listOffers();

  return (
    <SectionShell
      title="Local Offers"
      description="Member promotions with expiry dates, redemption guidance, and sponsored placement options."
    >
      {offers.length === 0 ? (
        <EmptyState
          title="No offers right now"
          description="Member businesses can publish seasonal promotions here when they go live."
        />
      ) : (
        <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {offers.map((o) => (
            <li key={o.id}>
              <Link
                href={`/offers/${o.slug}`}
                className="flex h-full flex-col rounded-2xl border bg-card p-4 shadow-sm transition hover:shadow-md"
              >
                <div className="flex items-start justify-between gap-2">
                  <h2 className="font-heading text-lg font-semibold leading-snug">{o.title}</h2>
                  {o.isSample && <SampleBadge />}
                </div>
                <p className="mt-2 text-sm text-muted-foreground line-clamp-3">{o.description}</p>
                <div className="mt-auto flex flex-wrap gap-2 pt-4">
                  <Badge variant="secondary">{formatTownLabel(o.townSlug)}</Badge>
                  <span className="text-xs text-muted-foreground">
                    Expires{" "}
                    {new Date(o.expiresAt).toLocaleDateString("en-GB", {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    })}
                  </span>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </SectionShell>
  );
}