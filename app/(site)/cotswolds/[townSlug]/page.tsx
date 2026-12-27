import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { LinkButton } from "@/components/ui/link-button";
import { TownSectionShell } from "@/components/towns/town-section-shell";
import { getTownBySlug } from "@/lib/data/catalog";
import { indexableTownStaticParams } from "@/lib/seo/static-town-params";
import { robotsForHub } from "@/lib/seo/location-pages";

export async function generateStaticParams() {
  return indexableTownStaticParams();
}

type Props = { params: Promise<{ townSlug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { townSlug } = await params;
  const town = await getTownBySlug(townSlug);
  if (!town) return {};
  return {
    title: town.seoTitle,
    description: town.seoDescription,
    alternates: { canonical: `/cotswolds/${town.slug}` },
    robots: robotsForHub(town),
  };
}

export default async function TownHubPage({ params }: Props) {
  const { townSlug } = await params;
  const town = await getTownBySlug(townSlug);
  if (!town) notFound();

  return (
    <TownSectionShell
      town={town}
      activeSuffix=""
      title={town.name}
      description={town.seoDescription}
    >
      <div className="grid gap-4 md:grid-cols-2">
        <TownCard
          title="Local businesses"
          body="Approved directory listings for this town — no fabricated businesses."
          href={`/cotswolds/${townSlug}/businesses`}
        />
        <TownCard
          title="Events"
          body="Markets, festivals, and village happenings."
          href={`/cotswolds/${townSlug}/events`}
        />
        <TownCard
          title="News"
          body="Stories and updates relevant to this community."
          href={`/cotswolds/${townSlug}/news`}
        />
        <TownCard
          title="Services"
          body="Request quotes from businesses serving this area."
          href={`/cotswolds/${townSlug}/services`}
        />
        <div className="md:col-span-2 rounded-2xl bg-primary/5 border border-primary/20 p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <p className="font-medium">Part of the Cotswolds marketplace</p>
            <p className="text-sm text-muted-foreground mt-1">
              Residents and businesses across the region can register from day one.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <LinkButton href="/join" size="sm">
              Join community
            </LinkButton>
            <LinkButton href="/for-businesses/recruit" size="sm" variant="outline">
              List your business
            </LinkButton>
          </div>
        </div>
      </div>
    </TownSectionShell>
  );
}

function TownCard({
  title,
  body,
  href,
}: {
  title: string;
  body: string;
  href: string;
}) {
  return (
    <div className="rounded-2xl border p-5 bg-card">
      <h2 className="font-heading text-lg font-semibold">{title}</h2>
      <p className="mt-2 text-sm text-muted-foreground">{body}</p>
      <LinkButton href={href} variant="link" className="mt-3 px-0">
        Explore →
      </LinkButton>
    </div>
  );
}