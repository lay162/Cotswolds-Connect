import { HeroSearch } from "@/components/home/hero-search";
import {
  BusinessCtaSection,
  CommunitySection,
  EventsSection,
  FeaturedBusinessesSection,
  JobsSection,
  LatestNewsSection,
  OffersSection,
  PlacesSection,
  PropertySection,
} from "@/components/home/home-sections";
import { NewsletterSection } from "@/components/home/newsletter-section";

export default function HomePage() {
  return (
    <div className="mx-auto max-w-7xl px-4 pb-16 pt-6 sm:px-6 lg:px-8">
      <HeroSearch />
      <FeaturedBusinessesSection />
      <LatestNewsSection />
      <EventsSection />
      <OffersSection />
      <CommunitySection />
      <PropertySection />
      <JobsSection />
      <PlacesSection />
      <BusinessCtaSection />
      <NewsletterSection />
    </div>
  );
}