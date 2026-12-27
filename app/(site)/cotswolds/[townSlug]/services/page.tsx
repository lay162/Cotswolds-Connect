import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { LinkButton } from "@/components/ui/link-button";
import { TownEmptyState } from "@/components/towns/empty-state";
import { TownSectionShell } from "@/components/towns/town-section-shell";
import { getTownBySlug } from "@/lib/data/catalog";
import { indexableTownStaticParams } from "@/lib/seo/static-town-params";
import { robotsForSection } from "@/lib/seo/location-pages";

type Props = { params: Promise<{ townSlug: string }> };

export async function generateStaticParams() {
  return indexableTownStaticParams();
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { townSlug } = await params;
  const town = await getTownBySlug(townSlug);
  if (!town) return {};
  return {
    title: `Local services in ${town.name}`,
    description: `Request building, plumbing, cleaning, and maintenance quotes in ${town.name}.`,
    alternates: { canonical: `/cotswolds/${town.slug}/services` },
    robots: robotsForSection(false),
  };
}

export default async function TownServicesPage({ params }: Props) {
  const { townSlug } = await params;
  const town = await getTownBySlug(townSlug);
  if (!town) notFound();

  return (
    <TownSectionShell
      town={town}
      activeSuffix="/services"
      title={`Local services in ${town.name}`}
      description="Service requests will match verified businesses by category and coverage — with consent records and no synthetic leads."
    >
      <TownEmptyState
        title="Enquiry workflow — Stage 3"
        description="Residents will request quotes here once the lead system is live. Until then, browse recruitment for businesses covering this town."
      />
      <LinkButton href="/services" className="mt-6" variant="outline">
        Platform services overview
      </LinkButton>
    </TownSectionShell>
  );
}