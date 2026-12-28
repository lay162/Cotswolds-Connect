import Link from "next/link";
import Image from "next/image";
import { SectionShell } from "@/components/layout/section-shell";
import { EmptyState } from "@/components/shared/empty-state";
import { Badge } from "@/components/ui/badge";
import { listProperties } from "@/lib/repositories";
import { formatTownLabel } from "@/lib/format/town";

export const metadata = { title: "Property" };

export default async function PropertyPage() {
  const properties = await listProperties();

  return (
    <SectionShell
      title="Property"
      description="Homes to rent and buy across Cotswolds towns and villages."
    >
      {properties.length === 0 ? (
        <EmptyState
          title="No listings yet"
          description="Approved property listings from local agents and landlords will be shown here."
        />
      ) : (
        <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {properties.map((p) => (
            <li key={p.id}>
              <Link
                href={`/property/${p.slug}`}
                className="flex h-full flex-col overflow-hidden rounded-2xl border bg-card shadow-sm transition hover:shadow-md"
              >
                {p.imageUrl && (
                  <div className="relative h-36 w-full bg-muted">
                    <Image
                      src={p.imageUrl}
                      alt={p.title ? `Property image for ${p.title}` : "Property listing"}
                      fill
                      className="object-cover"
                      sizes="33vw"
                    />
                  </div>
                )}
                <div className="flex flex-1 flex-col gap-2 p-4">
                  <h2 className="font-heading text-lg font-semibold leading-snug">{p.title}</h2>
                  <p className="text-sm font-medium">{p.priceLabel}</p>
                  <p className="text-sm text-muted-foreground line-clamp-2">{p.description}</p>
                  <div className="mt-auto flex flex-wrap gap-2 pt-2">
                    <Badge variant="secondary">{formatTownLabel(p.townSlug)}</Badge>
                    <Badge variant="outline">
                      {p.listingType === "rent" ? "To rent" : "For sale"}
                    </Badge>
                    <span className="text-xs text-muted-foreground">
                      {p.bedrooms} bed{p.bedrooms === 1 ? "" : "s"}
                    </span>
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