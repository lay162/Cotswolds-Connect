import {
  COTSWOLDS_LOCATIONS,
  type LocationRecord,
} from "./cotswolds-locations";

export type { LocationRecord, TownRecord } from "./cotswolds-locations";
export { COTSWOLDS_LOCATIONS as FALLBACK_TOWNS };

export const CONSENT_VERSION = "resident-newsletter-2025-12-27-v1";

export type PlanRecord = {
  code: string;
  name: string;
  description: string;
  priceMonthlyPence: number | null;
  features: string[];
};

export const FALLBACK_PLANS: PlanRecord[] = [
  {
    code: "free",
    name: "Free",
    description: "Basic listing and contact details",
    priceMonthlyPence: null,
    features: ["Basic listing", "Contact details", "Limited profile"],
  },
  {
    code: "local",
    name: "Local Business",
    description: "Enhanced presence for growing local brands",
    priceMonthlyPence: null,
    features: ["Enhanced profile", "Website link", "Photos", "Offers"],
  },
  {
    code: "growth",
    name: "Growth Partner",
    description: "Featured visibility and enquiry access",
    priceMonthlyPence: null,
    features: [
      "Featured positioning",
      "Promotions",
      "Enquiry access",
      "Analytics (when live)",
    ],
  },
  {
    code: "premium",
    name: "Premium Partner",
    description: "Premium placement and priority enquiries",
    priceMonthlyPence: null,
    features: [
      "Premium placement",
      "Priority enquiries",
      "Reporting",
      "Enhanced promos",
    ],
  },
];

export const INTEREST_TOPICS = [
  { slug: "local-news", label: "Local news" },
  { slug: "events", label: "Events" },
  { slug: "offers", label: "Offers & deals" },
  { slug: "community", label: "Community" },
  { slug: "home-services", label: "Home services" },
] as const;

export const DIRECTORY_CATEGORIES = [
  { slug: "builders", name: "Builders" },
  { slug: "plumbers", name: "Plumbers" },
  { slug: "electricians", name: "Electricians" },
  { slug: "landscaping", name: "Landscaping" },
  { slug: "restaurants", name: "Restaurants" },
] as const;

export function getFallbackLocationBySlug(slug: string): LocationRecord | undefined {
  return COTSWOLDS_LOCATIONS.find((l) => l.slug === slug);
}