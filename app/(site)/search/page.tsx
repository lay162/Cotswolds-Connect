import Link from "next/link";
import { SectionShell } from "@/components/layout/section-shell";
import { EmptyState } from "@/components/shared/empty-state";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  formatSearchResultMeta,
  globalSearch,
  searchKindLabel,
  type SearchContentKind,
} from "@/lib/repositories/search";
import { cotswoldsTowns } from "@/lib/navigation";
import { listCategories } from "@/lib/repositories";

export const metadata = { title: "Search" };

const KIND_OPTIONS: SearchContentKind[] = [
  "businesses",
  "towns",
  "jobs",
  "offers",
  "events",
  "news",
  "community",
  "property",
];

type Props = {
  searchParams: Promise<{
    q?: string;
    town?: string;
    category?: string;
    sort?: string;
    kinds?: string;
  }>;
};

export default async function SearchPage({ searchParams }: Props) {
  const { q, town, category, sort: sortRaw, kinds: kindsRaw } = await searchParams;
  const categories = await listCategories();
  const selectedKinds =
    kindsRaw && KIND_OPTIONS.includes(kindsRaw as SearchContentKind)
      ? [kindsRaw as SearchContentKind]
      : KIND_OPTIONS;
  const sort = sortRaw === "recent" ? "recent" : "relevance";
  const hasQuery = Boolean(q?.trim() || town || category || kindsRaw);
  const results = hasQuery
    ? await globalSearch({
        q,
        townSlug: town,
        category,
        sort,
        kinds: selectedKinds,
      })
    : null;

  return (
    <SectionShell
      title="Search Cotswolds Connect"
      description="Businesses, settlements, jobs, offers, events, news, community posts, and property across the Cotswolds."
    >
      <form method="get" className="space-y-4 rounded-2xl border bg-card p-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-end">
          <div className="flex-1 space-y-1">
            <label className="text-xs font-medium" htmlFor="q">
              Keywords
            </label>
            <Input id="q" name="q" defaultValue={q} placeholder="Businesses, services, topics…" />
          </div>
          <div className="space-y-1 sm:w-44">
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
          <div className="space-y-1 sm:w-44">
            <label className="text-xs font-medium" htmlFor="category">
              Business category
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
          <div className="space-y-1 sm:w-40">
            <label className="text-xs font-medium" htmlFor="sort">
              Sort
            </label>
            <select
              id="sort"
              name="sort"
              defaultValue={sort}
              className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
            >
              <option value="relevance">Relevance</option>
              <option value="recent">Most recent</option>
            </select>
          </div>
          <div className="space-y-1 sm:w-52">
            <label className="text-xs font-medium" htmlFor="kinds">
              Content type
            </label>
            <select
              id="kinds"
              name="kinds"
              defaultValue={kindsRaw ?? ""}
              className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
            >
              <option value="">All types</option>
              {KIND_OPTIONS.map((kind) => (
                <option key={kind} value={kind}>
                  {searchKindLabel(kind)}
                </option>
              ))}
            </select>
          </div>
          <Button type="submit" className="h-10">
            Search
          </Button>
        </div>
      </form>

      {!hasQuery && (
        <div className="mt-10">
          <EmptyState
            title="Start searching"
            description="Enter keywords and optional filters. Only approved, active public content is included."
          />
        </div>
      )}

      {hasQuery && results && results.total === 0 && (
        <div className="mt-10">
          <EmptyState
            title="No matches"
            description="Try different keywords, fuzzy spelling, or broaden your filters."
          />
        </div>
      )}

      {results && results.total > 0 && (
        <div className="mt-10 space-y-12">
          <p className="text-sm text-muted-foreground">{results.total} results</p>
          {KIND_OPTIONS.map((kind) => {
            const group = results.groups[kind];
            if (!group.length) return null;
            return (
              <ResultSection key={kind} title={searchKindLabel(kind)}>
                <ul className="space-y-3">
                  {group.map((item) => (
                    <li key={`${item.kind}-${item.id}`}>
                      <Link
                        href={item.href}
                        className="block rounded-xl border p-4 hover:bg-muted/40"
                      >
                        <p className="font-medium text-primary">{item.title}</p>
                        <p className="mt-1 text-sm text-muted-foreground line-clamp-2">
                          {item.description}
                        </p>
                        <p className="mt-2 text-xs text-muted-foreground">
                          {formatSearchResultMeta(item)}
                        </p>
                      </Link>
                    </li>
                  ))}
                </ul>
              </ResultSection>
            );
          })}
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