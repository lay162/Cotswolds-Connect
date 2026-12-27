import { locationIdFromSlug } from "./location-id";
import { COTSWOLDS_SETTLEMENTS } from "./cotswolds-settlements";
import { getGisResultForSlug } from "./gis-verification";
import {
  resolveBoundaryConfidence,
  resolveNationalLandscapeStatus,
} from "./resolve-boundary";
import type {
  GeographyTier,
  BoundaryConfidence,
  NationalLandscapeStatus,
  SettlementType,
} from "./geography-types";

export type {
  BoundaryConfidence,
  GeographyTier,
  NationalLandscapeStatus,
  SettlementType,
} from "./geography-types";

export const COTSWOLDS_COUNTIES = [
  { slug: "gloucestershire", name: "Gloucestershire" },
  { slug: "oxfordshire", name: "Oxfordshire" },
  { slug: "warwickshire", name: "Warwickshire" },
  { slug: "worcestershire", name: "Worcestershire" },
  { slug: "wiltshire", name: "Wiltshire" },
  { slug: "south-gloucestershire", name: "South Gloucestershire" },
  {
    slug: "bath-and-north-east-somerset",
    name: "Bath and North East Somerset",
  },
] as const;

export const COTSWOLDS_DISTRICTS = [
  { slug: "cotswold", name: "Cotswold", countySlug: "gloucestershire" },
  { slug: "cheltenham", name: "Cheltenham", countySlug: "gloucestershire" },
  { slug: "tewkesbury", name: "Tewkesbury", countySlug: "gloucestershire" },
  { slug: "stroud", name: "Stroud", countySlug: "gloucestershire" },
  { slug: "forest-of-dean", name: "Forest of Dean", countySlug: "gloucestershire" },
  { slug: "gloucester", name: "Gloucester", countySlug: "gloucestershire" },
  { slug: "west-oxfordshire", name: "West Oxfordshire", countySlug: "oxfordshire" },
  { slug: "cherwell", name: "Cherwell", countySlug: "oxfordshire" },
  { slug: "stratford-on-avon", name: "Stratford-on-Avon", countySlug: "warwickshire" },
  { slug: "wychavon", name: "Wychavon", countySlug: "worcestershire" },
  { slug: "wiltshire", name: "Wiltshire", countySlug: "wiltshire" },
  {
    slug: "south-gloucestershire",
    name: "South Gloucestershire",
    countySlug: "south-gloucestershire",
  },
  {
    slug: "bath-and-north-east-somerset",
    name: "Bath and North East Somerset",
    countySlug: "bath-and-north-east-somerset",
  },
] as const;

export type LocationRecord = {
  id: string;
  slug: string;
  name: string;
  countySlug: string;
  districtSlug?: string;
  settlementType: SettlementType;
  geographyTier: GeographyTier;
  nationalLandscapeStatus: NationalLandscapeStatus;
  boundaryConfidence: BoundaryConfidence;
  adminNotes?: string;
  latitude?: number;
  longitude?: number;
  localArea?: string;
  countyName: string;
  districtName?: string;
  seoTitle: string;
  seoDescription: string;
};

/** Alias kept for existing components */
export type TownRecord = LocationRecord;

export const COTSWOLDS_LOCATIONS: LocationRecord[] = COTSWOLDS_SETTLEMENTS.map(
  (loc) => {
    const county = COTSWOLDS_COUNTIES.find((c) => c.slug === loc.countySlug);
    const district = loc.districtSlug
      ? COTSWOLDS_DISTRICTS.find((d) => d.slug === loc.districtSlug)
      : undefined;
    const tierLabel =
      loc.geographyTier === "national_landscape"
        ? "Cotswolds National Landscape"
        : loc.geographyTier === "wider_cotswolds"
          ? "wider Cotswolds"
          : "gateway";
    const gis = getGisResultForSlug(loc.slug);
    return {
      ...loc,
      nationalLandscapeStatus: resolveNationalLandscapeStatus(loc, gis),
      boundaryConfidence: resolveBoundaryConfidence(loc, gis),
      id: locationIdFromSlug(loc.slug),
      countyName: county?.name ?? loc.countySlug,
      districtName: district?.name,
      seoTitle: `${loc.name} — local businesses, events & community`,
      seoDescription: `Discover businesses, services, events and community in ${loc.name}, ${county?.name ?? "the Cotswolds"} (${tierLabel}).`,
    };
  },
);

export function getAllLocationSlugs(): string[] {
  return COTSWOLDS_LOCATIONS.map((l) => l.slug);
}