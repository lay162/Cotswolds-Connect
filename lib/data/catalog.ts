import { createClient } from "@/lib/supabase/server";
import {
  DIRECTORY_CATEGORIES,
  FALLBACK_PLANS,
  FALLBACK_TOWNS,
  INTEREST_TOPICS,
  type PlanRecord,
  type TownRecord,
} from "./fallback-geo";

export async function listTowns(): Promise<TownRecord[]> {
  const supabase = await createClient();
  if (!supabase) return FALLBACK_TOWNS;

  const { data: towns, error } = await supabase
    .from("towns")
    .select("id, slug, name, seo_title, seo_description")
    .eq("is_active", true)
    .order("name");

  if (error || !towns?.length) return FALLBACK_TOWNS;

  const { data: pilotRows } = await supabase
    .from("launch_area_towns")
    .select("town_id, launch_areas!inner(slug)")
    .eq("launch_areas.slug", "north-cotswolds");

  const pilotIds = new Set((pilotRows ?? []).map((r) => r.town_id as string));

  return towns.map((t) => ({
    id: t.id,
    slug: t.slug,
    name: t.name,
    seoTitle: t.seo_title ?? `${t.name} — Cotswolds Connect`,
    seoDescription:
      t.seo_description ??
      `Local businesses, events and services in ${t.name}.`,
    inPilot: pilotIds.has(t.id),
  }));
}

export async function getTownBySlug(slug: string): Promise<TownRecord | null> {
  const towns = await listTowns();
  return towns.find((t) => t.slug === slug) ?? null;
}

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