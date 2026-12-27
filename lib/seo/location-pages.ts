import type { LocationRecord } from "@/lib/data/cotswolds-locations";

/**
 * Hub pages (town landing) — index primary settlements; hamlets/localities on demand with noindex until promoted.
 */
export function shouldIndexLocationHub(town: LocationRecord): boolean {
  if (town.geographyTier === "gateway") return true;
  if (town.settlementType === "city" || town.settlementType === "town") {
    return true;
  }
  if (
    town.geographyTier === "national_landscape" &&
    town.settlementType === "village"
  ) {
    return true;
  }
  return false;
}

/** Section pages (businesses, events, etc.) — index only when there is real content. */
export function shouldIndexLocationSection(hasPublishedContent: boolean): boolean {
  return hasPublishedContent;
}

export function robotsForHub(town: LocationRecord): MetadataRobots {
  return shouldIndexLocationHub(town)
    ? { index: true, follow: true }
    : { index: false, follow: true };
}

export function robotsForSection(hasContent: boolean): MetadataRobots {
  return shouldIndexLocationSection(hasContent)
    ? { index: true, follow: true }
    : { index: false, follow: true };
}

type MetadataRobots = { index: boolean; follow: boolean };