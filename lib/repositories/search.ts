import { listTowns } from "@/lib/data/catalog";
import { scoreSearchMatch } from "@/lib/search/text-match";
import { isEventPubliclyActive, isOfferPubliclyActive } from "@/lib/search/public-active";
import { listCommunityPosts } from "@/lib/repositories/community";
import { listEvents } from "@/lib/repositories/events";
import { listNews } from "@/lib/repositories/news";
import { listJobs } from "@/lib/repositories/jobs";
import { listOffers } from "@/lib/repositories/offers";
import { listProperties } from "@/lib/repositories/properties";
import { listPublishedBusinesses } from "@/lib/repositories/businesses";
import { formatTownLabel } from "@/lib/format/town";

export type SearchContentKind =
  | "businesses"
  | "towns"
  | "jobs"
  | "offers"
  | "events"
  | "news"
  | "community"
  | "property";

export type SearchResultItem = {
  kind: SearchContentKind;
  id: string;
  title: string;
  description: string;
  href: string;
  townSlug?: string;
  score: number;
  sortDate: string;
};

export type GlobalSearchResult = {
  groups: Record<SearchContentKind, SearchResultItem[]>;
  total: number;
};

const KIND_LABELS: Record<SearchContentKind, string> = {
  businesses: "Businesses & services",
  towns: "Towns & villages",
  jobs: "Jobs",
  offers: "Offers & promotions",
  events: "Events",
  news: "News",
  community: "Community",
  property: "Property",
};

export function searchKindLabel(kind: SearchContentKind): string {
  return KIND_LABELS[kind];
}

const ALL_KINDS: SearchContentKind[] = [
  "businesses",
  "towns",
  "jobs",
  "offers",
  "events",
  "news",
  "community",
  "property",
];

function matchesTown(slug: string | undefined, townSlug?: string): boolean {
  return !townSlug || slug === townSlug;
}

function pushScored(
  out: SearchResultItem[],
  item: Omit<SearchResultItem, "score">,
  query: string,
  extraHaystack = "",
) {
  const score = query
    ? scoreSearchMatch(`${item.title} ${item.description} ${extraHaystack}`, query)
    : 1;
  if (score > 0) out.push({ ...item, score });
}

export async function globalSearch(opts: {
  q?: string;
  townSlug?: string;
  category?: string;
  sort?: "relevance" | "recent";
  kinds?: SearchContentKind[];
}): Promise<GlobalSearchResult> {
  const q = opts.q?.trim() ?? "";
  const townSlug = opts.townSlug?.trim() || undefined;
  const sort = opts.sort ?? "relevance";
  const kinds = new Set(opts.kinds?.length ? opts.kinds : ALL_KINDS);

  const [businesses, news, events, community, towns, jobs, offers, properties] =
    await Promise.all([
      kinds.has("businesses")
        ? listPublishedBusinesses({ q: q || undefined, townSlug, category: opts.category })
        : [],
      kinds.has("news") ? listNews(80) : [],
      kinds.has("events") ? listEvents(80) : [],
      kinds.has("community") ? listCommunityPosts(80) : [],
      kinds.has("towns") ? listTowns() : [],
      kinds.has("jobs") ? listJobs(80) : [],
      kinds.has("offers") ? listOffers(80) : [],
      kinds.has("property") ? listProperties(80) : [],
    ]);

  const items: SearchResultItem[] = [];

  if (kinds.has("businesses")) {
    for (const b of businesses) {
      if (!matchesTown(b.primaryTownSlug, townSlug) && !b.serviceTownSlugs.includes(townSlug ?? "")) {
        if (townSlug) continue;
      }
      if (opts.category && !b.categorySlugs.includes(opts.category)) continue;
      pushScored(
        items,
        {
          kind: "businesses",
          id: b.id,
          title: b.name,
          description: b.tagline || b.description.slice(0, 160),
          href: `/business/${b.slug}`,
          townSlug: b.primaryTownSlug,
          sortDate: b.createdAt,
        },
        q,
        `${b.description} ${b.categorySlugs.join(" ")}`,
      );
    }
  }

  if (kinds.has("towns")) {
    for (const t of towns) {
      if (!matchesTown(t.slug, townSlug)) continue;
      pushScored(
        items,
        {
          kind: "towns",
          id: t.slug,
          title: t.name,
          description: t.localArea ?? t.settlementType ?? "Cotswolds settlement",
          href: `/cotswolds/${t.slug}`,
          townSlug: t.slug,
          sortDate: t.slug,
        },
        q,
        `${t.seoTitle ?? ""} ${t.countyName ?? ""}`,
      );
    }
  }

  if (kinds.has("jobs")) {
    for (const j of jobs) {
      if (!matchesTown(j.townSlug, townSlug)) continue;
      pushScored(
        items,
        {
          kind: "jobs",
          id: j.id,
          title: j.title,
          description: `${j.employer} · ${j.employmentType}${j.salaryHint ? ` · ${j.salaryHint}` : ""}`,
          href: `/jobs/${j.slug}`,
          townSlug: j.townSlug,
          sortDate: j.updatedAt,
        },
        q,
        j.description,
      );
    }
  }

  if (kinds.has("offers")) {
    for (const o of offers) {
      if (!isOfferPubliclyActive(o)) continue;
      if (!matchesTown(o.townSlug, townSlug)) continue;
      pushScored(
        items,
        {
          kind: "offers",
          id: o.id,
          title: o.title,
          description: o.description.slice(0, 160),
          href: `/offers/${o.slug}`,
          townSlug: o.townSlug,
          sortDate: o.updatedAt,
        },
        q,
        o.redemptionHint,
      );
    }
  }

  if (kinds.has("events")) {
    for (const e of events) {
      if (!isEventPubliclyActive(e)) continue;
      if (!matchesTown(e.townSlug, townSlug)) continue;
      pushScored(
        items,
        {
          kind: "events",
          id: e.id,
          title: e.title,
          description: e.description.slice(0, 160),
          href: `/whats-on/${e.slug}`,
          townSlug: e.townSlug,
          sortDate: e.startsAt,
        },
        q,
        `${e.venue ?? ""}`,
      );
    }
  }

  if (kinds.has("news")) {
    for (const n of news) {
      if (!matchesTown(n.townSlug, townSlug)) continue;
      pushScored(
        items,
        {
          kind: "news",
          id: n.id,
          title: n.title,
          description: n.excerpt || n.body.slice(0, 160),
          href: `/news/${n.slug}`,
          townSlug: n.townSlug,
          sortDate: n.publishedAt,
        },
        q,
        n.body,
      );
    }
  }

  if (kinds.has("community")) {
    for (const p of community) {
      if (!matchesTown(p.townSlug, townSlug)) continue;
      pushScored(
        items,
        {
          kind: "community",
          id: p.id,
          title: p.title,
          description: p.body.slice(0, 160),
          href: `/community/${p.id}`,
          townSlug: p.townSlug,
          sortDate: p.createdAt,
        },
        q,
        p.category,
      );
    }
  }

  if (kinds.has("property")) {
    for (const p of properties) {
      if (!matchesTown(p.townSlug, townSlug)) continue;
      pushScored(
        items,
        {
          kind: "property",
          id: p.id,
          title: p.title,
          description: `${p.listingType === "rent" ? "To rent" : "For sale"} · ${p.priceLabel} · ${p.bedrooms} bed — ${p.description.slice(0, 100)}`,
          href: `/property/${p.slug}`,
          townSlug: p.townSlug,
          sortDate: p.slug,
        },
        q,
        p.description,
      );
    }
  }

  const compare =
    sort === "recent"
      ? (a: SearchResultItem, b: SearchResultItem) => b.sortDate.localeCompare(a.sortDate)
      : (a: SearchResultItem, b: SearchResultItem) =>
          b.score - a.score || b.sortDate.localeCompare(a.sortDate);

  items.sort(compare);

  const groups = {} as Record<SearchContentKind, SearchResultItem[]>;
  for (const kind of ALL_KINDS) groups[kind] = [];
  for (const item of items) {
    if (groups[item.kind].length < 12) groups[item.kind].push(item);
  }

  return {
    groups,
    total: items.length,
  };
}

export function formatSearchResultMeta(item: SearchResultItem): string {
  const town = item.townSlug ? formatTownLabel(item.townSlug) : "";
  return town ? `${searchKindLabel(item.kind)} · ${town}` : searchKindLabel(item.kind);
}