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
    title: `Events in ${town.name}`,
    description: `What's on in ${town.name} — markets, festivals, and community events.`,
    alternates: { canonical: `/cotswolds/${town.slug}/events` },
  };
}

export default async function TownEventsPage({ params }: Props) {
  const { townSlug } = await params;
  const town = await getTownBySlug(townSlug);
  if (!town) notFound();

  return (
    <TownSectionShell
      town={town}
      activeSuffix="/events"
      title={`Events in ${town.name}`}
      description="Event submissions and calendars arrive in Stage 3."
    >
      <TownEmptyState
        title="Events coming soon"
        description="There are no published events for this town yet. Organisers will submit events for moderation before anything appears here."
      />
    </TownSectionShell>
  );
}