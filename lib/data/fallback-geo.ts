/** Offline/dev mirror of SQL seed — not live business data. */

export type TownRecord = {
  id: string;
  slug: string;
  name: string;
  seoTitle: string;
  seoDescription: string;
  inPilot: boolean;
};

export const FALLBACK_TOWNS: TownRecord[] = [
  {
    id: "00000000-0000-4000-8000-000000000001",
    slug: "bourton-on-the-water",
    name: "Bourton-on-the-Water",
    seoTitle: "Bourton-on-the-Water local businesses & community",
    seoDescription:
      "Discover local businesses, events and services in Bourton-on-the-Water.",
    inPilot: true,
  },
  {
    id: "00000000-0000-4000-8000-000000000002",
    slug: "stow-on-the-wold",
    name: "Stow-on-the-Wold",
    seoTitle: "Stow-on-the-Wold local businesses & community",
    seoDescription:
      "Discover local businesses, events and services in Stow-on-the-Wold.",
    inPilot: true,
  },
  {
    id: "00000000-0000-4000-8000-000000000003",
    slug: "moreton-in-marsh",
    name: "Moreton-in-Marsh",
    seoTitle: "Moreton-in-Marsh local businesses & community",
    seoDescription:
      "Discover local businesses, events and services in Moreton-in-Marsh.",
    inPilot: true,
  },
  {
    id: "00000000-0000-4000-8000-000000000004",
    slug: "cirencester",
    name: "Cirencester",
    seoTitle: "Cirencester local businesses & community",
    seoDescription:
      "Discover local businesses, events and services in Cirencester.",
    inPilot: false,
  },
  {
    id: "00000000-0000-4000-8000-000000000005",
    slug: "chipping-campden",
    name: "Chipping Campden",
    seoTitle: "Chipping Campden local businesses & community",
    seoDescription:
      "Discover local businesses, events and services in Chipping Campden.",
    inPilot: false,
  },
];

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

export const CONSENT_VERSION = "resident-newsletter-2025-12-27-v1";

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