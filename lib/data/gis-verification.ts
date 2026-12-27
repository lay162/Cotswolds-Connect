import gisVerificationJson from "../../data/geography/gis-verification.json";
import type {
  BoundaryConfidence,
  NationalLandscapeStatus,
} from "./geography-types";

/** Output of `npm run geography:gis-verify` (Natural England polygon + settlement lat/lon). */
export type GisBoundaryResult = {
  nationalLandscapeStatus: NationalLandscapeStatus;
  boundaryConfidence: BoundaryConfidence;
  source: string;
  verifiedAt?: string;
};

export type GisVerificationMap = Record<string, GisBoundaryResult>;

export function loadGisVerification(): GisVerificationMap {
  return gisVerificationJson as GisVerificationMap;
}

export function getGisResultForSlug(slug: string): GisBoundaryResult | undefined {
  return loadGisVerification()[slug];
}