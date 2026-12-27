import { getCnlParishBySlug, isCnlParishSlug } from "./cnl-parishes";
import type {
  GeographyTier,
  NationalLandscapeStatus,
  SettlementSeed,
} from "./geography-types";

export function resolveNationalLandscapeStatus(
  seed: SettlementSeed,
): NationalLandscapeStatus {
  if (seed.nationalLandscapeStatus) return seed.nationalLandscapeStatus;
  if (seed.geographyTier === "gateway") return "outside_cnl";
  if (isCnlParishSlug(seed.slug)) return "within_cnl_parish";
  if (seed.geographyTier === "wider_cotswolds") return "wider_region";
  if (
    seed.settlementType === "hamlet" ||
    seed.settlementType === "locality"
  ) {
    return "likely_within";
  }
  return "uncertain";
}

export function nationalLandscapeLabel(status: NationalLandscapeStatus): string {
  switch (status) {
    case "within_cnl_parish":
      return "Within CNL parish register (official list, not parcel GIS)";
    case "outside_cnl":
      return "Outside CNL parish register (gateway / hub)";
    case "wider_region":
      return "Wider Cotswolds (outside parish list, commercially relevant)";
    case "likely_within":
      return "Likely within National Landscape (settlement not a parish name)";
    case "uncertain":
      return "Uncertain — verify with CNL mapping before boundary claims";
  }
}

export function tierForParishName(
  slug: string,
  geographyTier: GeographyTier,
): GeographyTier {
  if (geographyTier === "gateway") return geographyTier;
  if (isCnlParishSlug(slug)) return "national_landscape";
  return geographyTier;
}

export function parishNotes(slug: string): string | undefined {
  const parish = getCnlParishBySlug(slug);
  if (!parish) return undefined;
  return `CNL parish group ${parish.group} (${parish.kind})`;
}