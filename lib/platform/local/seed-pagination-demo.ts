import { SEED_IMAGES } from "@/lib/data/seed-media";
import type { PlatformBusiness } from "./types";

const IMG = SEED_IMAGES;

const GLOS_TOWNS = [
  "cirencester",
  "tetbury",
  "northleach",
  "lechlade",
  "painswick",
  "winchcombe",
  "minsterworth",
  "fairford",
  "coleford",
  "dursley",
] as const;

const OXON_TOWNS = ["witney", "woodstock", "chipping-norton"] as const;

/**
 * Extra sample-only businesses so admin hub pagination (>8 per page) can be
 * browser-tested. Does not modify core demo businesses or founding programme rows.
 */
export function paginationDemoBusinesses(createdAt: string): PlatformBusiness[] {
  const glos: PlatformBusiness[] = GLOS_TOWNS.map((town, i) => {
    const n = String(i + 1).padStart(2, "0");
    return {
      id: `biz-page-demo-glos-${n}`,
      slug: `pagination-demo-glos-${n}`,
      name: `[Pagination demo ${n}] Gloucestershire sample`,
      tagline: "Admin hub pagination test record — sample only",
      description:
        "Isolated development fixture for C3 browser verification. Not a real business.",
      categorySlugs: ["other"],
      primaryTownSlug: town,
      serviceTownSlugs: [town],
      countySlug: "gloucestershire",
      coverUrl: IMG.cottage,
      galleryUrls: [],
      membershipCode: "free",
      verified: false,
      verificationStatus: "unverified",
      featured: false,
      status: "approved",
      isSample: true,
      email: `page-demo-glos-${n}@demo.cotswoldsconnect.local`,
      createdAt,
    };
  });

  const oxon: PlatformBusiness[] = OXON_TOWNS.map((town, i) => {
    const n = String(i + 1).padStart(2, "0");
    return {
      id: `biz-page-demo-oxon-${n}`,
      slug: `pagination-demo-oxon-${n}`,
      name: `[Pagination demo ${n}] Oxfordshire sample`,
      tagline: "Regional scope test — must not appear for Gloucestershire admin",
      description: "Sample-only Oxfordshire pagination fixture.",
      categorySlugs: ["other"],
      primaryTownSlug: town,
      serviceTownSlugs: [town],
      countySlug: "oxfordshire",
      coverUrl: IMG.market,
      galleryUrls: [],
      membershipCode: "free",
      verified: false,
      verificationStatus: "unverified",
      featured: false,
      status: "approved",
      isSample: true,
      email: `page-demo-oxon-${n}@demo.cotswoldsconnect.local`,
      createdAt,
    };
  });

  return [...glos, ...oxon];
}

export const PAGINATION_DEMO_GLOS_COUNT = GLOS_TOWNS.length;
export const PAGINATION_DEMO_OXON_COUNT = OXON_TOWNS.length;