import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { ServiceRequestForm } from "@/components/services/request-form";
import { TownSectionShell } from "@/components/towns/town-section-shell";
import { getTownBySlug } from "@/lib/data/catalog";
import { listCategories } from "@/lib/repositories";
import { cotswoldsTowns } from "@/lib/navigation";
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
    robots: robotsForSection(true),
  };
}

export default async function TownServicesPage({ params }: Props) {
  const { townSlug } = await params;
  const town = await getTownBySlug(townSlug);
  if (!town) notFound();

  const categories = await listCategories();

  return (
    <TownSectionShell
      town={town}
      activeSuffix="/services"
      title={`Local services in ${town.name}`}
      description="Submit an enquiry and we will share it with eligible member businesses covering this settlement — with consent records and audit trails."
    >
      <ServiceRequestForm
        categories={categories.map((c) => ({ slug: c.slug, name: c.name }))}
        towns={[...cotswoldsTowns]}
        defaultTownSlug={town.slug}
      />
      <p className="mt-8 text-sm text-muted-foreground">
        <Link href="/services" className="text-primary hover:underline">
          Platform-wide services overview →
        </Link>
      </p>
    </TownSectionShell>
  );
}