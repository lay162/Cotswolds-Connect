/**
 * Demonstration content only — not real businesses, people, or enquiries.
 * All UI using this data must show a visible Demo label.
 */

export const demoDisclaimer =
  "Demonstration preview content for design and layout. Not a real business, event, or customer.";

export const demoFeaturedBusinesses = [
  {
    id: "demo-biz-1",
    name: "Demo — Stone & Slate Builders",
    category: "Builders",
    town: "Bourton-on-the-Water",
    membership: "Growth Partner",
    blurb: "Illustrative listing for layout testing.",
  },
  {
    id: "demo-biz-2",
    name: "Demo — Honeybourne Kitchen",
    category: "Restaurants",
    town: "Stow-on-the-Wold",
    membership: "Local Business",
    blurb: "Sample restaurant card — no operating business implied.",
  },
  {
    id: "demo-biz-3",
    name: "Demo — Cotswold Green Gardens",
    category: "Landscaping",
    town: "Cirencester",
    membership: "Premium Partner",
    blurb: "Placeholder for featured directory placement.",
  },
] as const;

export const demoNews = [
  {
    id: "demo-news-1",
    title: "Demo headline: Parish council publishes village green plans",
    excerpt: "Editorial layout preview for local news — not a published article.",
    town: "Chipping Campden",
    published: "Stage 1 preview",
  },
  {
    id: "demo-news-2",
    title: "Demo headline: Seasonal markets return to market squares",
    excerpt: "Sample story card for homepage rail.",
    town: "Tetbury",
    published: "Stage 1 preview",
  },
] as const;

export const demoEvents = [
  {
    id: "demo-event-1",
    name: "Demo — Farmers' market morning",
    when: "Sample date · Stage 2 calendar",
    where: "Moreton-in-Marsh",
  },
  {
    id: "demo-event-2",
    name: "Demo — Village hall community quiz",
    when: "Sample date · Stage 2 calendar",
    where: "Bourton-on-the-Water",
  },
] as const;

export const demoOffers = [
  {
    id: "demo-offer-1",
    title: "Demo — 10% off first clean",
    business: "Illustrative cleaning service",
    expires: "Expiry shown in Stage 2",
  },
  {
    id: "demo-offer-2",
    title: "Demo — Complimentary coffee with brunch",
    business: "Illustrative café",
    expires: "Expiry shown in Stage 2",
  },
] as const;

export const demoCommunityPosts = [
  {
    id: "demo-post-1",
    author: "Demo resident",
    town: "Stow-on-the-Wold",
    snippet: "Sample community post for feed layout — moderation ships in Stage 3.",
  },
  {
    id: "demo-post-2",
    author: "Demo neighbour",
    town: "Cirencester",
    snippet: "Illustrative recommendation card, not a live discussion.",
  },
] as const;

export const demoPlaces = [
  {
    id: "demo-place-1",
    name: "Demo — Bibury Arlington Row viewpoint",
    type: "Featured place",
  },
  {
    id: "demo-place-2",
    name: "Demo — Cotswold Way section",
    type: "Walk",
  },
] as const;