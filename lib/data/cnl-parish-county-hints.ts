import type { GeographyTier, SettlementType } from "./geography-types";

/**
 * Best-effort county/district from CNL parish board group (not GIS).
 * District may be `null` when uncertain — flagged in `national_landscape_status`.
 */
export function defaultAdminFromCnlGroup(group: number): {
  countySlug: string;
  districtSlug?: string;
  settlementType: SettlementType;
  geographyTier: GeographyTier;
} {
  switch (group) {
    case 1:
      return {
        countySlug: "warwickshire",
        districtSlug: "stratford-on-avon",
        settlementType: "village",
        geographyTier: "national_landscape",
      };
    case 2:
      return {
        countySlug: "oxfordshire",
        districtSlug: "west-oxfordshire",
        settlementType: "village",
        geographyTier: "national_landscape",
      };
    case 3:
      return {
        countySlug: "gloucestershire",
        districtSlug: "cotswold",
        settlementType: "village",
        geographyTier: "national_landscape",
      };
    case 4:
      return {
        countySlug: "gloucestershire",
        districtSlug: "cotswold",
        settlementType: "village",
        geographyTier: "national_landscape",
      };
    case 5:
      return {
        countySlug: "wiltshire",
        districtSlug: "wiltshire",
        settlementType: "village",
        geographyTier: "national_landscape",
      };
    case 6:
      return {
        countySlug: "bath-and-north-east-somerset",
        districtSlug: "bath-and-north-east-somerset",
        settlementType: "village",
        geographyTier: "national_landscape",
      };
    case 7:
      return {
        countySlug: "gloucestershire",
        districtSlug: "stroud",
        settlementType: "village",
        geographyTier: "national_landscape",
      };
    case 8:
      return {
        countySlug: "gloucestershire",
        districtSlug: "tewkesbury",
        settlementType: "village",
        geographyTier: "national_landscape",
      };
    default:
      return {
        countySlug: "gloucestershire",
        districtSlug: "cotswold",
        settlementType: "locality",
        geographyTier: "national_landscape",
      };
  }
}