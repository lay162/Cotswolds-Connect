import { listTowns } from "@/lib/data/catalog";
import { listCommunityPosts } from "@/lib/repositories/community";
import { listEvents } from "@/lib/repositories/events";
import { listNews } from "@/lib/repositories/news";
import { listPublishedBusinesses } from "@/lib/repositories/businesses";

export type GlobalSearchResult = {
  businesses: Awaited<ReturnType<typeof listPublishedBusinesses>>;
  news: Awaited<ReturnType<typeof listNews>>;
  events: Awaited<ReturnType<typeof listEvents>>;
  community: Awaited<ReturnType<typeof listCommunityPosts>>;
  towns: Awaited<ReturnType<typeof listTowns>>;
};

export async function globalSearch(opts: {
  q?: string;
  townSlug?: string;
  category?: string;
}): Promise<GlobalSearchResult> {
  const q = opts.q?.trim();
  const townSlug = opts.townSlug?.trim() || undefined;

  const [businesses, news, events, community, towns] = await Promise.all([
    listPublishedBusinesses({
      q,
      townSlug,
      category: opts.category,
    }),
    listNews(50),
    listEvents(50),
    listCommunityPosts(50),
    listTowns(),
  ]);

  const needle = q?.toLowerCase();
  const matchesTown = (slug?: string) => !townSlug || slug === townSlug;
  const matchesText = (text: string) =>
    !needle || text.toLowerCase().includes(needle);

  const filteredNews = news.filter(
    (n) =>
      matchesTown(n.townSlug) &&
      (!needle ||
        matchesText(n.title) ||
        matchesText(n.excerpt) ||
        matchesText(n.body)),
  );
  const filteredEvents = events.filter(
    (e) =>
      matchesTown(e.townSlug) &&
      (!needle ||
        matchesText(e.title) ||
        matchesText(e.description) ||
        matchesText(e.venue)),
  );
  const filteredCommunity = community.filter(
    (p) =>
      matchesTown(p.townSlug) &&
      (!needle || matchesText(p.title) || matchesText(p.body)),
  );
  const filteredTowns = towns.filter(
    (t) =>
      matchesTown(t.slug) &&
      (!needle ||
        matchesText(t.name) ||
        matchesText(t.localArea ?? "") ||
        matchesText(t.seoTitle)),
  );

  return {
    businesses,
    news: filteredNews.slice(0, 12),
    events: filteredEvents.slice(0, 12),
    community: filteredCommunity.slice(0, 12),
    towns: filteredTowns.slice(0, 12),
  };
}