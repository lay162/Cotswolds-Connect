/**
 * Confirmed boundary checks only: Natural England polygon + settlement lat/lon.
 * Parish lists and tourism text must NOT set confirmed.
 */
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import booleanPointInPolygon from "@turf/boolean-point-in-polygon";
import { point } from "@turf/helpers";
import buffer from "@turf/buffer";
import type { Feature, FeatureCollection, MultiPolygon, Polygon } from "geojson";
import { COTSWOLDS_LOCATIONS } from "../lib/data/cotswolds-locations";
import type { GisVerificationMap } from "../lib/data/gis-verification";

const root = process.cwd();
const boundaryPath = join(root, "data/geography/cotswolds-nl-boundary.geojson");
const coordsPath = join(root, "data/geography/settlement-coordinates.json");
const outPath = join(root, "data/geography/gis-verification.json");

function loadBoundary(): Feature<Polygon | MultiPolygon> | null {
  if (!existsSync(boundaryPath)) return null;
  const raw = JSON.parse(readFileSync(boundaryPath, "utf8")) as
    | FeatureCollection
    | Feature;
  if ("features" in raw && raw.features?.length) {
    const f = raw.features.find(
      (x) =>
        x.properties &&
        String((x.properties as { NAME?: string }).NAME ?? "")
          .toLowerCase()
          .includes("cotswold"),
    );
    return (f ?? raw.features[0]) as Feature<Polygon | MultiPolygon>;
  }
  return raw as Feature<Polygon | MultiPolygon>;
}

type CoordRow = { latitude: number; longitude: number; source?: string };

if (!existsSync(boundaryPath)) {
  console.error(
    "Missing boundary file. Download Natural England GeoJSON (Cotswolds feature) to:",
    boundaryPath,
  );
  console.error("See docs/GIS_BOUNDARY.md");
  process.exit(1);
}

const boundary = loadBoundary();
if (!boundary) {
  console.error("Could not parse Cotswolds boundary from", boundaryPath);
  process.exit(1);
}

const coordsFile = existsSync(coordsPath)
  ? (JSON.parse(readFileSync(coordsPath, "utf8")) as Record<string, CoordRow>)
  : {};

const adjacentRing = buffer(boundary, 2, { units: "kilometers" });

const out: GisVerificationMap = {};
const now = new Date().toISOString();

for (const loc of COTSWOLDS_LOCATIONS) {
  const c =
    coordsFile[loc.slug] ??
    (loc.latitude != null && loc.longitude != null
      ? { latitude: loc.latitude, longitude: loc.longitude, source: "seed" }
      : undefined);
  if (!c) continue;

  const pt = point([c.longitude, c.latitude]);
  const inside = booleanPointInPolygon(pt, boundary);
  const near =
    !inside &&
    adjacentRing &&
    booleanPointInPolygon(pt, adjacentRing as Feature<Polygon | MultiPolygon>);

  out[loc.slug] = inside
    ? {
        nationalLandscapeStatus: "within",
        boundaryConfidence: "confirmed",
        source: `Natural England GIS + ${c.source ?? "coordinates"}`,
        verifiedAt: now,
      }
    : near
      ? {
          nationalLandscapeStatus: "adjacent",
          boundaryConfidence: "confirmed",
          source: `Natural England GIS (2km buffer) + ${c.source ?? "coordinates"}`,
          verifiedAt: now,
        }
      : {
          nationalLandscapeStatus: "outside",
          boundaryConfidence: "confirmed",
          source: `Natural England GIS + ${c.source ?? "coordinates"}`,
          verifiedAt: now,
        };
}

writeFileSync(outPath, JSON.stringify(out, null, 2));
console.log(
  `Wrote ${Object.keys(out).length} GIS-verified settlements to ${outPath}`,
);
if (Object.keys(out).length === 0) {
  console.warn(
    "No coordinates available. Add data/geography/settlement-coordinates.json",
  );
}