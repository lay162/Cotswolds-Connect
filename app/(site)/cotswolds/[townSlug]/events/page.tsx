import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { TownEmptyState } from "@/components/towns/empty-state";
import { TownSectionShell } from "@/components/towns/town-section-shell";
import { getTownBySlug } from "@/lib/data/catalog";
import { listEvents } from "@/lib/repositories/events";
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
  const events = await listEvents();
  const hasContent = events.some((e) => e.townSlug === townSlug);
  return {
    title: `Events in ${town.name}`,
    description: `What's on in ${town.name} — markets, festivals, and community events.`,
    alternates: { canonical: `/cotswolds/${town.slug}/events` },
    robots: robotsForSection(hasContent),
  };
}

export default async function TownEventsPage({ params }: Props) {
  const { townSlug } = await params;
  const town = await getTownBySlug(townSlug);
  if (!town) notFound();

  const events = (await listEvents()).filter((e) => e.townSlug === townSlug);

  return (
    <TownSectionShell
      town={town}
      activeSuffix="/events"
      title={`Events in ${town.name}`}
      description="Approved events from members and the community."
    >
      {events.length === 0 ? (
        <TownEmptyState
          title="No events yet"
          description="When events are approved for this town, they will appear here. Browse all events on What's On."
          actionHref="/whats-on"
          actionLabel="What's on"
        />
      ) : (
        <ul className="space-y-4">
          {events.map((e) => (
            <li key={e.id} className="rounded-xl border bg-card p-4">
              <Link
                href={`/whats-on/${e.slug}`}
                className="font-heading font-semibold text-primary hover:underline"
              >
                {e.title}
              </Link>
              <p className="mt-1 text-sm text-muted-foreground">
                {new Date(e.startsAt).toLocaleString("en-GB")}
                {e.venue ? ` · ${e.venue}` : ""}
              </p>
              <p className="mt-2 line-clamp-2 text-sm">{e.description}</p>
            </li>
          ))}
        </ul>
      )}
    </TownSectionShell>
  );
}