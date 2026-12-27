import { createClient } from "@/lib/supabase/server";
import {
  COTSWOLDS_LOCATIONS,
  getAllLocationSlugs,
  type LocationRecord,
} from "./cotswolds-locations";
import {
  DIRECTORY_CATEGORIES,
  FALLBACK_PLANS,
  getFallbackLocationBySlug,
  INTEREST_TOPICS,
  type PlanRecord,
} from "./fallback-geo";

export async function listTowns(): Promise<LocationRecord[]> {
  const supabase = await createClient();
  if (!supabase) return [...COTSWOLDS_LOCATIONS];

  const { data: towns, error } = await supabase
    .from("towns")
    .select(
      "id, slug, name, seo_title, seo_description, settlement_type, geography_tier, national_landscape_status, boundary_confidence, local_area, admin_notes",
    )
    .eq("is_active", true)
    .order("name");

  if (error || !towns?.length) return [...COTSWOLDS_LOCATIONS];

  return towns.map((t) => {
    const fallback = getFallbackLocationBySlug(t.slug);
    return {
      id: t.id,
      slug: t.slug,
      name: t.name,
      countySlug: fallback?.countySlug ?? "",
      settlementType:
        (t.settlement_type as LocationRecord["settlementType"]) ??
        fallback?.settlementType ??
        "village",
      geographyTier:
        (t.geography_tier as LocationRecord["geographyTier"]) ??
        fallback?.geographyTier ??
        "national_landscape",
      nationalLandscapeStatus:
        (t.national_landscape_status as LocationRecord["nationalLandscapeStatus"]) ??
        fallback?.nationalLandscapeStatus ??
        "uncertain",
      boundaryConfidence:
        (t.boundary_confidence as LocationRecord["boundaryConfidence"]) ??
        fallback?.boundaryConfidence ??
        "unverified",
      adminNotes: t.admin_notes ?? fallback?.adminNotes,
      seoTitle: t.seo_title ?? fallback?.seoTitle ?? `${t.name} — Cotswolds Connect`,
      seoDescription:
        t.seo_description ??
        fallback?.seoDescription ??
        `Local businesses, events and services in ${t.name}.`,
      countyName: fallback?.countyName ?? "The Cotswolds",
      districtName: fallback?.districtName,
      localArea: t.local_area ?? fallback?.localArea,
    };
  });
}

export async function getTownBySlug(slug: string): Promise<LocationRecord | null> {
  const supabase = await createClient();
  if (!supabase) return getFallbackLocationBySlug(slug) ?? null;

  const { data: t } = await supabase
    .from("towns")
    .select(
      "id, slug, name, seo_title, seo_description, settlement_type, geography_tier, national_landscape_status, boundary_confidence, local_area, admin_notes",
    )
    .eq("slug", slug)
    .eq("is_active", true)
    .maybeSingle();

  if (!t) return getFallbackLocationBySlug(slug) ?? null;

  const fallback = getFallbackLocationBySlug(slug);
  return {
    id: t.id,
    slug: t.slug,
    name: t.name,
    countySlug: fallback?.countySlug ?? "",
    settlementType:
      (t.settlement_type as LocationRecord["settlementType"]) ??
      fallback?.settlementType ??
      "village",
    geographyTier:
      (t.geography_tier as LocationRecord["geographyTier"]) ??
      fallback?.geographyTier ??
      "national_landscape",
    nationalLandscapeStatus:
      (t.national_landscape_status as LocationRecord["nationalLandscapeStatus"]) ??
      fallback?.nationalLandscapeStatus ??
      "uncertain",
    boundaryConfidence:
      (t.boundary_confidence as LocationRecord["boundaryConfidence"]) ??
      fallback?.boundaryConfidence ??
      "unverified",
    adminNotes: t.admin_notes ?? fallback?.adminNotes,
    seoTitle: t.seo_title ?? fallback?.seoTitle ?? `${t.name} — Cotswolds Connect`,
    seoDescription:
      t.seo_description ??
      fallback?.seoDescription ??
      `Local businesses, events and services in ${t.name}.`,
    countyName: fallback?.countyName ?? "The Cotswolds",
    districtName: fallback?.districtName,
    localArea: t.local_area ?? fallback?.localArea,
  };
}

export { getAllLocationSlugs };

export async function listMembershipPlans(): Promise<PlanRecord[]> {
  const supabase = await createClient();
  if (!supabase) return FALLBACK_PLANS;

  const { data, error } = await supabase
    .from("membership_plans")
    .select(
      "code, name, description, price_monthly_pence, features, sort_order",
    )
    .eq("is_active", true)
    .order("sort_order");

  if (error || !data?.length) return FALLBACK_PLANS;

  return data.map((row) => ({
    code: row.code,
    name: row.name,
    description: row.description ?? "",
    priceMonthlyPence: row.price_monthly_pence,
    features: Array.isArray(row.features)
      ? (row.features as string[])
      : [],
  }));
}

export async function listInterestTopics() {
  const supabase = await createClient();
  if (!supabase) return [...INTEREST_TOPICS];

  const { data } = await supabase
    .from("interest_topics")
    .select("slug, label")
    .eq("is_active", true)
    .order("sort_order");

  return data?.length ? data : [...INTEREST_TOPICS];
}

export async function listCategories() {
  const supabase = await createClient();
  if (!supabase) return [...DIRECTORY_CATEGORIES];

  const { data } = await supabase
    .from("categories")
    .select("slug, name")
    .eq("is_active", true)
    .order("sort_order");

  return data?.length ? data : [...DIRECTORY_CATEGORIES];
}

export async function listApprovedBusinesses(townSlug?: string) {
  const supabase = await createClient();
  if (!supabase) return [];

  let query = supabase
    .from("businesses")
    .select("id, slug, name, description, primary_town_id, towns(slug, name)")
    .eq("status", "approved")
    .order("name");

  if (townSlug) {
    const town = await getTownBySlug(townSlug);
    if (town) query = query.eq("primary_town_id", town.id);
  }

  const { data, error } = await query;
  if (error) return [];
  return data ?? [];
}