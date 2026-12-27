export type SettlementType =
  | "city"
  | "town"
  | "village"
  | "hamlet"
  | "locality";

/**
 * national_landscape — Cotswolds National Landscape (formerly AONB), indicative.
 * wider_cotswolds — Commercial/tourism/community Cotswolds outside the official boundary.
 * gateway — Surrounding hub towns commercially linked to the Cotswolds (e.g. Stratford, Bath).
 */
export type GeographyTier =
  | "national_landscape"
  | "wider_cotswolds"
  | "gateway";

export type NationalLandscapeStatus =
  | "within_cnl_parish"
  | "outside_cnl"
  | "wider_region"
  | "likely_within"
  | "uncertain";

export type SettlementSeed = {
  slug: string;
  name: string;
  countySlug: string;
  districtSlug?: string;
  settlementType: SettlementType;
  geographyTier: GeographyTier;
  localArea?: string;
  /** Official CNL parish register, GIS, wider region, or uncertain */
  nationalLandscapeStatus?: NationalLandscapeStatus;
  adminNotes?: string;
};