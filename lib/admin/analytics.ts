import { adminCountyScope } from "@/lib/admin/regions";
import { businessCounty, filterByCountyScope, filterByTownScope } from "@/lib/admin/access";
import { getFoundingStats } from "@/lib/repositories/membership";
import { readLocalStore } from "@/lib/platform/local/store";
import type { PlatformUser } from "@/lib/platform/local/types";
import { countySlugForTown } from "@/lib/admin/regions";
import { FOUNDING_PROGRAMME_MAX_SLOTS } from "@/lib/founding/constants";
import { foundingWindowBounds } from "@/lib/founding/programme";

export type AnalyticsRange = { from?: string; to?: string };

export type PlatformAnalytics = {
  residents: number;
  businessOwners: number;
  businesses: number;
  verifiedBadges: { business: number; owner: number; insurance: number };
  founding: Awaited<ReturnType<typeof getFoundingStats>>;
  enquiries: { total: number; inRange: number };
  jobs: { published: number; active: number };
  eventsPublished: number;
  offersPublished: number;
  communityPosts: number;
  reviews: { submitted: number; published: number };
  registrationsByMonth: { month: string; count: number }[];
  topSettlements: { townSlug: string; enquiries: number; businesses: number }[];
};

function inRange(iso: string, range: AnalyticsRange): boolean {
  if (range.from && iso < range.from) return false;
  if (range.to && iso > range.to) return false;
  return true;
}

export async function computePlatformAnalytics(
  user: Pick<PlatformUser, "role" | "adminRegionSlugs">,
  range: AnalyticsRange = {},
): Promise<PlatformAnalytics> {
  const store = readLocalStore();
  const scope = adminCountyScope(user);

  const businesses = filterByCountyScope(
    user,
    store.businesses.filter((b) => b.status === "approved"),
    businessCounty,
  );

  const businessIds = new Set(businesses.map((b) => b.id));

  const residents = store.users.filter((u) => u.role === "resident").length;
  const businessOwners = store.users.filter(
    (u) => u.role === "business_owner" && u.businessId && businessIds.has(u.businessId),
  ).length;

  const leads = filterByTownScope(user, store.leads, (l) => l.townSlug);
  const jobs = filterByTownScope(
    user,
    store.jobs.filter((j) => j.status === "approved"),
    (j) => j.townSlug,
  );
  const now = Date.now();
  const activeJobs = jobs.filter((j) => new Date(j.closesAt).getTime() >= now);

  const events = filterByTownScope(
    user,
    store.events.filter((e) => e.status === "approved"),
    (e) => e.townSlug,
  );
  const offers = filterByTownScope(
    user,
    store.offers.filter((o) => o.status === "approved"),
    (o) => o.townSlug,
  );
  const posts = filterByTownScope(
    user,
    store.communityPosts.filter((p) => p.status === "approved"),
    (p) => p.townSlug,
  );
  const reviews = store.reviews.filter((r) => businessIds.has(r.businessId));
  const publishedReviews = reviews.filter((r) => r.status === "published");

  const registrationsByMonth = new Map<string, number>();
  for (const u of store.users) {
    if (scope !== null && u.role === "resident" && u.homeTownSlug) {
      const county = countySlugForTown(u.homeTownSlug);
      if (!county || !scope.has(county)) continue;
    }
    if (!inRange(u.createdAt, range)) continue;
    const month = u.createdAt.slice(0, 7);
    registrationsByMonth.set(month, (registrationsByMonth.get(month) ?? 0) + 1);
  }

  const settlementCounts = new Map<string, { enquiries: number; businesses: number }>();
  for (const l of leads) {
    const row = settlementCounts.get(l.townSlug) ?? { enquiries: 0, businesses: 0 };
    row.enquiries += 1;
    settlementCounts.set(l.townSlug, row);
  }
  for (const b of businesses) {
    const row = settlementCounts.get(b.primaryTownSlug) ?? { enquiries: 0, businesses: 0 };
    row.businesses += 1;
    settlementCounts.set(b.primaryTownSlug, row);
  }

  const foundingNational = await getFoundingStats();
  const founding =
    scope === null
      ? foundingNational
      : (() => {
          const bounds = foundingWindowBounds(store);
          return {
            slotsUsed: businesses.filter((b) => b.foundingMember).length,
            slotsMax: FOUNDING_PROGRAMME_MAX_SLOTS,
            windowStartsAt: bounds.startsAt,
            windowEndsAt: bounds.endsAt,
            recruitmentOpen: false,
          };
        })();

  return {
    residents: scope === null ? residents : store.users.filter((u) => {
      if (u.role !== "resident" || !u.homeTownSlug) return false;
      const county = countySlugForTown(u.homeTownSlug);
      return county ? scope.has(county) : false;
    }).length,
    businessOwners,
    businesses: businesses.length,
    verifiedBadges: {
      business: businesses.filter((b) => b.badgeVerifiedBusiness).length,
      owner: businesses.filter((b) => b.badgeVerifiedOwner).length,
      insurance: businesses.filter((b) => b.badgeInsuranceVerified).length,
    },
    founding,
    enquiries: {
      total: leads.length,
      inRange: leads.filter((l) => inRange(l.createdAt, range)).length,
    },
    jobs: { published: jobs.length, active: activeJobs.length },
    eventsPublished: events.length,
    offersPublished: offers.length,
    communityPosts: posts.length,
    reviews: { submitted: reviews.length, published: publishedReviews.length },
    registrationsByMonth: [...registrationsByMonth.entries()]
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([month, count]) => ({ month, count })),
    topSettlements: [...settlementCounts.entries()]
      .sort((a, b) => b[1].enquiries + b[1].businesses - (a[1].enquiries + a[1].businesses))
      .slice(0, 12)
      .map(([townSlug, v]) => ({ townSlug, ...v })),
  };
}