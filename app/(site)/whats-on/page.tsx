import Link from "next/link";
import Image from "next/image";
import { SectionShell } from "@/components/layout/section-shell";
import { SampleBadge } from "@/components/shared/sample-badge";
import { EmptyState } from "@/components/shared/empty-state";
import { Badge } from "@/components/ui/badge";
import { listEvents } from "@/lib/repositories";
import { formatTownLabel } from "@/lib/format/town";

export const metadata = { title: "What's On" };

export default async function WhatsOnPage() {
  const events = await listEvents();

  return (
    <SectionShell
      title="What's On"
      description="Discover fairs, markets, gigs, and village events across the Cotswolds."
    >
      {events.length === 0 ? (
        <EmptyState
          title="No upcoming events"
          description="Approved events from residents and member businesses will be listed here."
        />
      ) : (
        <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {events.map((e) => (
            <li key={e.id}>
              <Link
                href={`/whats-on/${e.slug}`}
                className="flex h-full flex-col overflow-hidden rounded-2xl border bg-card shadow-sm transition hover:shadow-md"
              >
                {e.imageUrl && (
                  <div className="relative h-36 w-full bg-muted">
                    <Image
                      src={e.imageUrl}
                      alt={e.title ? `Event image for ${e.title}` : "Community event"}
                      fill
                      className="object-cover"
                      sizes="33vw"
                    />
                  </div>
                )}
                <div className="flex flex-1 flex-col gap-2 p-4">
                  <div className="flex items-start justify-between gap-2">
                    <h2 className="font-heading text-lg font-semibold leading-snug">{e.title}</h2>
                    {e.isSample && <SampleBadge />}
                  </div>
                  <p className="text-sm text-muted-foreground line-clamp-3">{e.description}</p>
                  <div className="mt-auto flex flex-wrap gap-2 pt-2">
                    <Badge variant="secondary">{formatTownLabel(e.townSlug)}</Badge>
                    <span className="text-xs text-muted-foreground">
                      {new Date(e.startsAt).toLocaleDateString("en-GB", {
                        weekday: "short",
                        day: "numeric",
                        month: "short",
                      })}
                    </span>
                  </div>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </SectionShell>
  );
}