import Link from "next/link";
import Image from "next/image";
import { SectionShell } from "@/components/layout/section-shell";
import { SampleBadge } from "@/components/shared/sample-badge";
import { EmptyState } from "@/components/shared/empty-state";
import { Badge } from "@/components/ui/badge";
import { listPublishedBusinesses } from "@/lib/repositories";
import { formatTownLabel } from "@/lib/format/town";
import { isPubliclyVerified } from "@/lib/platform/business-ownership";

export const metadata = { title: "Food & Drink" };

export default async function FoodDrinkPage() {
  const businesses = await listPublishedBusinesses({
    categorySlugs: ["food", "hospitality", "accommodation"],
  });

  return (
    <SectionShell
      title="Food & Drink"
      description="Pubs, restaurants, cafés, and places to stay from verified Cotswolds members."
    >
      {businesses.length === 0 ? (
        <EmptyState
          title="No listings yet"
          description="Hospitality and food businesses will appear here once approved in the directory."
          href="/business"
          actionLabel="Browse all businesses"
        />
      ) : (
        <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {businesses.map((b) => (
            <li key={b.id}>
              <Link
                href={`/business/${b.slug}`}
                className="flex h-full flex-col overflow-hidden rounded-2xl border bg-card shadow-sm transition hover:shadow-md"
              >
                {b.coverUrl && (
                  <div className="relative h-36 w-full bg-muted">
                    <Image
                      src={b.coverUrl}
                      alt={`Cover image for ${b.name}`}
                      fill
                      className="object-cover"
                      sizes="33vw"
                    />
                  </div>
                )}
                <div className="flex flex-1 flex-col gap-2 p-4">
                  <div className="flex items-start justify-between gap-2">
                    <h2 className="font-heading text-lg font-semibold leading-snug">{b.name}</h2>
                    {b.isSample && <SampleBadge />}
                  </div>
                  <p className="text-sm text-muted-foreground line-clamp-2">
                    {b.tagline || b.description}
                  </p>
                  <div className="mt-auto flex flex-wrap gap-2 pt-2">
                    <Badge variant="secondary">{formatTownLabel(b.primaryTownSlug)}</Badge>
                    {isPubliclyVerified(b) && <Badge>Verified</Badge>}
                  </div>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </SectionShell>
  );
}