import { isCnlParishSlug } from "./cnl-parishes";
import type {
  BoundaryConfidence,
  NationalLandscapeStatus,
  SettlementSeed,
} from "./geography-types";
import type { GisBoundaryResult } from "./gis-verification";

/**
 * Coverage vs boundary: `geography_tier` is commercial/SEO (set in seed).
 * `national_landscape_status` + `boundary_confidence` describe the designated boundary only.
 */

export function resolveNationalLandscapeStatus(
  seed: SettlementSeed,
  gis?: GisBoundaryResult,
): NationalLandscapeStatus {
  if (seed.nationalLandscapeStatus) return seed.nationalLandscapeStatus;
  if (gis?.nationalLandscapeStatus) return gis.nationalLandscapeStatus;
  if (seed.geographyTier === "gateway") return "adjacent";
  if (seed.geographyTier === "wider_cotswolds") return "uncertain";
  if (isCnlParishSlug(seed.slug)) return "within";
  return "uncertain";
}

export function resolveBoundaryConfidence(
  seed: SettlementSeed,
  gis?: GisBoundaryResult,
): BoundaryConfidence {
  if (seed.boundaryConfidence) return seed.boundaryConfidence;
  if (gis?.boundaryConfidence) return gis.boundaryConfidence;
  if (isCnlParishSlug(seed.slug)) return "likely";
  return "unverified";
}

export function boundaryFieldLabels(
  status: NationalLandscapeStatus,
  confidence: BoundaryConfidence,
): string {
  return `${status} (${confidence})`;
}