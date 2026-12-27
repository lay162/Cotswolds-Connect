export type SettlementType =
  | "city"
  | "town"
  | "village"
  | "hamlet"
  | "locality";

/**
 * Commercial / community coverage layer (not a legal boundary).
 * - national_landscape — marketed as core Cotswolds / NL area
 * - wider_cotswolds — tourism & business region outside strict NL marketing
 * - gateway — hub towns linked commercially to the Cotswolds
 */
export type GeographyTier =
  | "national_landscape"
  | "wider_cotswolds"
  | "gateway";

/**
 * Position relative to the designated Cotswolds National Landscape boundary.
 * Distinct from `geography_tier` (commercial coverage).
 */
export type NationalLandscapeStatus = "within" | "outside" | "adjacent" | "uncertain";

/**
 * How the boundary status was established.
 * `confirmed` only via Natural England GIS point-in-polygon (see `npm run geography:gis-verify`).
 */
export type BoundaryConfidence = "confirmed" | "likely" | "unverified";

export type SettlementSeed = {
  slug: string;
  name: string;
  countySlug: string;
  districtSlug?: string;
  settlementType: SettlementType;
  geographyTier: GeographyTier;
  localArea?: string;
  latitude?: number;
  longitude?: number;
  geographyTierNotes?: string;
  nationalLandscapeStatus?: NationalLandscapeStatus;
  boundaryConfidence?: BoundaryConfidence;
  adminNotes?: string;
};