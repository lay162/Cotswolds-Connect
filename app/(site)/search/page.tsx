import Link from "next/link";
import { SectionShell } from "@/components/layout/section-shell";
import { EmptyState } from "@/components/shared/empty-state";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { globalSearch } from "@/lib/repositories/search";
import { formatTownLabel } from "@/lib/format/town";
import { cotswoldsTowns } from "@/lib/navigation";
import { listCategories } from "@/lib/repositories";

export const metadata = { title: "Search" };

type Props = {
  searchParams: Promise<{ q?: string; town?: string; category?: string }>;
};

export default async function SearchPage({ searchParams }: Props) {
  const { q, town, category } = await searchParams;
  const categories = await listCategories();
  const hasQuery = Boolean(q?.trim() || town || category);
  const results = hasQuery
    ? await globalSearch({ q, townSlug: town, category })
    : null;

  const total =
    results &&
    results.businesses.length +
      results.news.length +
      results.events.length +
      results.community.length +
      results.towns.length;

  return (
    <SectionShell
      title="Search Cotswolds Connect"
      description="Businesses, news, events, community discussions, and settlements across the full Cotswolds network."
    >
      <form method="get" className="flex flex-col gap-3 rounded-2xl border bg-card p-4 lg:flex-row lg:items-end">
        <div className="flex-1 space-y-1">
          <label className="text-xs font-medium" htmlFor="q">
            Keywords
          </label>
          <Input id="q" name="q" defaultValue={q} placeholder="Businesses, services, topics…" />
        </div>
        <div className="space-y-1 sm:w-48">
          <label className="text-xs font-medium" htmlFor="town">
            Settlement
          </label>
          <select
            id="town"
            name="town"
            defaultValue={town ?? ""}
            className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
          >
            <option value="">All Cotswolds</option>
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
            <option value="">Any</option>
            {categories.map((c) => (
              <option key={c.slug} value={c.slug}>
                {c.name}
              </option>
            ))}
          </select>
        </div>
        <Button type="submit" className="h-10">
          Search
        </Button>
      </form>

      {!hasQuery && (
        <div className="mt-10">
          <EmptyState
            title="Start searching"
            description="Enter keywords and optional filters to search across the platform."
          />
        </div>
      )}

      {hasQuery && results && (total ?? 0) === 0 && (
        <div className="mt-10">
          <EmptyState
            title="No matches"
            description="Try different keywords or broaden your settlement filter."
          />
        </div>
      )}

      {results && (total ?? 0) > 0 && (
        <div className="mt-10 space-y-12">
          {results.towns.length > 0 && (
            <ResultSection title="Settlements">
              <ul className="grid gap-3 sm:grid-cols-2">
                {results.towns.map((t) => (
                  <li key={t.slug}>
                    <Link
                      href={`/cotswolds/${t.slug}`}
                      className="block rounded-xl border p-4 hover:bg-muted/40"
                    >
                      <p className="font-medium">{t.name}</p>
                      <p className="text-xs text-muted-foreground">{t.settlementType}</p>
                    </Link>
                  </li>
                ))}
              </ul>
            </ResultSection>
          )}
          {results.businesses.length > 0 && (
            <ResultSection title="Businesses">
              <ul className="space-y-2">
                {results.businesses.map((b) => (
                  <li key={b.id}>
                    <Link href={`/business/${b.slug}`} className="text-primary hover:underline">
                      {b.name}
                    </Link>
                    <span className="text-sm text-muted-foreground">
                      {" "}
                      — {formatTownLabel(b.primaryTownSlug)}
                    </span>
                  </li>
                ))}
              </ul>
            </ResultSection>
          )}
          {results.events.length > 0 && (
            <ResultSection title="Events">
              <ul className="space-y-2">
                {results.events.map((e) => (
                  <li key={e.id}>
                    <Link href={`/whats-on/${e.slug}`} className="text-primary hover:underline">
                      {e.title}
                    </Link>
                    <span className="text-sm text-muted-foreground">
                      {" "}
                      — {formatTownLabel(e.townSlug)}
                    </span>
                  </li>
                ))}
              </ul>
            </ResultSection>
          )}
          {results.news.length > 0 && (
            <ResultSection title="News">
              <ul className="space-y-2">
                {results.news.map((n) => (
                  <li key={n.id}>
                    <Link href={`/news/${n.slug}`} className="text-primary hover:underline">
                      {n.title}
                    </Link>
                  </li>
                ))}
              </ul>
            </ResultSection>
          )}
          {results.community.length > 0 && (
            <ResultSection title="Community">
              <ul className="space-y-2">
                {results.community.map((p) => (
                  <li key={p.id}>
                    <Link href={`/community/${p.id}`} className="text-primary hover:underline">
                      {p.title}
                    </Link>
                  </li>
                ))}
              </ul>
            </ResultSection>
          )}
        </div>
      )}
    </SectionShell>
  );
}

function ResultSection({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section>
      <h2 className="font-heading text-lg font-semibold">{title}</h2>
      <div className="mt-4">{children}</div>
    </section>
  );
}