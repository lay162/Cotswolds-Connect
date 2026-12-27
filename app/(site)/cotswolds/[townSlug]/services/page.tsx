import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { LinkButton } from "@/components/ui/link-button";
import { TownEmptyState } from "@/components/towns/empty-state";
import { TownSectionShell } from "@/components/towns/town-section-shell";
import { getAllLocationSlugs } from "@/lib/data/cotswolds-locations";
import { getTownBySlug } from "@/lib/data/catalog";

type Props = { params: Promise<{ townSlug: string }> };

export async function generateStaticParams() {
  return getAllLocationSlugs().map((townSlug) => ({ townSlug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { townSlug } = await params;
  const town = await getTownBySlug(townSlug);
  if (!town) return {};
  return {
    title: `Local services in ${town.name}`,
    description: `Request building, plumbing, cleaning, and maintenance quotes in ${town.name}.`,
    alternates: { canonical: `/cotswolds/${town.slug}/services` },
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