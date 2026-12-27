import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { TownEmptyState } from "@/components/towns/empty-state";
import { TownSectionShell } from "@/components/towns/town-section-shell";
import { FALLBACK_TOWNS } from "@/lib/data/fallback-geo";
import { getTownBySlug } from "@/lib/data/catalog";

type Props = { params: Promise<{ townSlug: string }> };

export async function generateStaticParams() {
  return FALLBACK_TOWNS.map((t) => ({ townSlug: t.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { townSlug } = await params;
  const town = await getTownBySlug(townSlug);
  if (!town) return {};
  return {
    title: `News in ${town.name}`,
    description: `Local news and stories from ${town.name}.`,
    alternates: { canonical: `/cotswolds/${town.slug}/news` },
  };
}

export default async function TownNewsPage({ params }: Props) {
  const { townSlug } = await params;
  const town = await getTownBySlug(townSlug);
  if (!town) notFound();

  return (
    <TownSectionShell
      town={town}
      activeSuffix="/news"
      title={`News in ${town.name}`}
      description="Editorial publishing tools ship with the admin panel (Stage 4)."
    >
      <TownEmptyState
        title="No published articles"
        description="Local news will be written by contributors and administrators — nothing is fabricated as live journalism."
      />
    </TownSectionShell>
  );
}