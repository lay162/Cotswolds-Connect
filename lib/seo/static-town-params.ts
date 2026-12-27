import { COTSWOLDS_LOCATIONS } from "@/lib/data/cotswolds-locations";
import { shouldIndexLocationHub } from "@/lib/seo/location-pages";

/** Pre-render hub + section shells only for primary settlements (not every hamlet). */
export function indexableTownStaticParams() {
  return COTSWOLDS_LOCATIONS.filter(shouldIndexLocationHub).map((t) => ({
    townSlug: t.slug,
  }));
}