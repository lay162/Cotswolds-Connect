import Link from "next/link";
import Image from "next/image";
import { SectionShell } from "@/components/layout/section-shell";
import { SampleBadge } from "@/components/shared/sample-badge";
import { EmptyState } from "@/components/shared/empty-state";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { listCategories, listPublishedBusinesses } from "@/lib/repositories";
import { formatTownLabel } from "@/lib/format/town";
import { isPubliclyVerified } from "@/lib/platform/business-ownership";
import { cotswoldsTowns } from "@/lib/navigation";

export const metadata = { title: "Business Directory" };

type Props = {
  searchParams: Promise<{ q?: string; town?: string; category?: string }>;
};

export default async function BusinessDirectoryPage({ searchParams }: Props) {
  const { q, town, category } = await searchParams;
  const [businesses, categories] = await Promise.all([
    listPublishedBusinesses({ q, townSlug: town, category }),
    listCategories(),
  ]);

  return (
    <SectionShell
      title="Business Directory"
      description="Search verified local members across trades, hospitality, retail, and professional services."
    >
      <form method="get" className="flex flex-col gap-3 rounded-2xl border bg-card p-4 sm:flex-row sm:items-end">
        <div className="flex-1 space-y-1">
          <label className="text-xs font-medium" htmlFor="q">
            Search
          </label>
          <Input id="q" name="q" defaultValue={q} placeholder="Name or keywords" />
        </div>
        <div className="space-y-1 sm:w-44">
          <label className="text-xs font-medium" htmlFor="town">
            Town
          </label>
          <select
            id="town"
            name="town"
            defaultValue={town ?? ""}
            className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
          >
            <option value="">All</option>
            {cotswoldsTowns.map((t) => (
              <option key={t.slug} value={t.slug}>
                {t.name}
              </option>
            ))}
          </select>
        </div>
        <div className="space-y-1 sm:w-48">
          <label className="text-xs font-medium" htmlFor="category">
            Category
          </label>
          <select
            id="category"
            name="category"
            defaultValue={category ?? ""}
            className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
          >
            <option value="">All</option>
            {categories.map((c) => (
              <option key={c.slug} value={c.slug}>
                {c.name}
              </option>
            ))}
          </select>
        </div>
        <Button type="submit">Filter</Button>
      </form>

      {businesses.length === 0 ? (
        <div className="mt-10">
          <EmptyState
            title="No businesses match"
            description="Try widening your search or browse all members."
            href="/business"
            actionLabel="Clear filters"
          />
        </div>
      ) : (
        <ul className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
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