import { HeroSearch } from "@/components/home/hero-search";
import {
  BusinessCtaSection,
  CommunitySection,
  EventsSection,
  FeaturedBusinessesSection,
  LatestNewsSection,
  OffersSection,
  PlacesSection,
} from "@/components/home/home-sections";
import { DemoBadge } from "@/components/shared/demo-badge";

export default function HomePage() {
  return (
    <div className="mx-auto max-w-7xl px-4 pb-16 pt-6 sm:px-6 lg:px-8">
      <div className="mb-4 flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
        <DemoBadge />
        <span>Homepage preview — demonstration cards are not real listings.</span>
      </div>
      <HeroSearch />
      <FeaturedBusinessesSection />
      <LatestNewsSection />
      <EventsSection />
      <OffersSection />
      <CommunitySection />
      <PlacesSection />
      <BusinessCtaSection />
    </div>
  );
}